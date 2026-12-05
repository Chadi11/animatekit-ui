import { useState, useEffect, useRef } from "react";
import PushDownDrawerNavigation, {
  DEFAULT_PUSHDOWN_COL1,
  DEFAULT_PUSHDOWN_COL2,
  PushDownLinkItem,
} from "@/components/animations/PushDownDrawerNavigation";
import heroDarkIndustrialImg from "@/assets/images/hero_push_drawer_dark_1796489807659.jpg";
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

const generatePushDownCode = (opts: {
  exportScope: "navbar" | "full";
  brandName: string;
  logoUrl: string;
  heroImageUrl: string;
  heroTitle: string;
  heroDescription: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  menuLabel: string;
  accentColor: string;
  drawerBgColor: string;
  inkColor: string;
  utilityCtaLabel: string;
  columnOneLinks: PushDownLinkItem[];
  columnTwoLinks: PushDownLinkItem[];
}) => {
  const includeHeroDefault = opts.exportScope === "full";
  const serializeCol = (arr: PushDownLinkItem[]) =>
    arr.map((l) => `  { label: ${JSON.stringify(l.label)}, href: ${JSON.stringify(l.href)} }`).join(",\n");

  return `import { useState, useRef, useEffect, useCallback } from "react";

export interface PushDownLinkItem {
  label: string;
  href: string;
}

export interface PushDownDrawerNavigationProps {
  brandName?: string;
  logoUrl?: string;
${includeHeroDefault ? `  heroImageUrl?: string;\n  heroTitle?: string;\n  heroDescription?: string;\n  primaryCtaLabel?: string;\n  secondaryCtaLabel?: string;\n` : ""}  menuLabel?: string;
  accentColor?: string;
  drawerBgColor?: string;
  inkColor?: string;
  columnOneLinks?: PushDownLinkItem[];
  columnTwoLinks?: PushDownLinkItem[];
  utilityCtaLabel?: string;
  includeHero?: boolean;
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

const DEFAULT_COL1: PushDownLinkItem[] = [
${serializeCol(opts.columnOneLinks)}
];

const DEFAULT_COL2: PushDownLinkItem[] = [
${serializeCol(opts.columnTwoLinks)}
];

const BoxedBrandMark = ({ brandName, color }: { brandName: string; color: string }) => (
  <span style={{ borderColor: "rgba(255,255,255,0.28)", color }} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] border bg-black/35 backdrop-blur-sm text-[11px] font-semibold tracking-[0.06em] uppercase whitespace-nowrap">
    <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="12" height="12" rx="1.5" stroke={color} strokeWidth="1.5" />
      <rect x="5" y="5" width="6" height="6" rx="0.8" fill={color} />
    </svg>
    <span>{brandName}</span>
  </span>
);

export const PushDownDrawerNavigation = ({
  brandName = ${JSON.stringify(opts.brandName)},
  logoUrl = ${serializeAssetRef(opts.logoUrl, "/images/studio-logo.png")},
${includeHeroDefault ? `  heroImageUrl = ${serializeAssetRef(opts.heroImageUrl, "/images/hero-industrial-dark.jpg")},\n  heroTitle = ${JSON.stringify(opts.heroTitle)},\n  heroDescription = ${JSON.stringify(opts.heroDescription)},\n  primaryCtaLabel = ${JSON.stringify(opts.primaryCtaLabel)},\n  secondaryCtaLabel = ${JSON.stringify(opts.secondaryCtaLabel)},\n` : ""}  menuLabel = ${JSON.stringify(opts.menuLabel)},
  accentColor = ${JSON.stringify(opts.accentColor)},
  drawerBgColor = ${JSON.stringify(opts.drawerBgColor)},
  inkColor = ${JSON.stringify(opts.inkColor)},
  columnOneLinks = DEFAULT_COL1,
  columnTwoLinks = DEFAULT_COL2,
  utilityCtaLabel = ${JSON.stringify(opts.utilityCtaLabel)},
  includeHero = ${includeHeroDefault},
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
      if (e.key === "Escape") { setDrawerOpen(false); setPinned(false); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => () => { if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current); }, []);

  const isMobile = forceMobile || containerWidth < 768;
  const drawerPushDistance = isMobile ? 276 : 240;

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) { window.clearTimeout(closeTimerRef.current); closeTimerRef.current = null; }
  }, []);
  const openDrawer = useCallback(() => { clearCloseTimer(); setDrawerOpen(true); }, [clearCloseTimer]);
  const scheduleClose = useCallback(() => {
    if (pinned || lastPointerTypeRef.current === "touch") return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => setDrawerOpen(false), 180);
  }, [clearCloseTimer, pinned]);

  const drawerTransition = reducedMotion
    ? "opacity 160ms ease"
    : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease";

  const renderAnimatedLink = (item: PushDownLinkItem, linkKey: string, idx: number) => {
    const isHovered = hoveredKey === linkKey;
    const delay = drawerOpen ? 90 + idx * 45 : Math.max(0, (6 - idx) * 20);
    return (
      <button
        key={linkKey}
        type="button"
        onMouseEnter={() => setHoveredKey(linkKey)}
        onMouseLeave={() => setHoveredKey((p) => (p === linkKey ? null : p))}
        onClick={() => onNavigate?.(item.label, item.href)}
        style={{
          color: inkColor,
          opacity: drawerOpen ? 1 : 0,
          transform: drawerOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 12px, 0)",
          transition: reducedMotion ? "opacity 140ms ease" : \`transform 420ms cubic-bezier(0.22, 1, 0.36, 1) \${delay}ms, opacity 300ms ease \${delay}ms\`,
        }}
        className="relative flex items-center text-left min-h-[34px] py-1 pr-2 group"
      >
        <span
          aria-hidden="true"
          style={{
            backgroundColor: accentColor,
            opacity: isHovered ? 1 : 0,
            transform: isHovered ? "translateY(-50%) scale(1)" : "translateY(-50%) scale(0.15)",
            transition: reducedMotion ? "opacity 120ms ease" : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease",
          }}
          className="absolute left-0 top-1/2 origin-left w-[18px] h-[18px] rounded-[4px] flex items-center justify-center pointer-events-none"
        >
          <span className="w-1.5 h-1.5 rounded-[1px] bg-white/95" />
        </span>
        <span
          style={{
            transform: isHovered ? "translate3d(26px, 0, 0)" : "translate3d(0, 0, 0)",
            transition: reducedMotion ? "none" : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className={\`\${isMobile ? "text-[14.5px]" : "text-[16px] lg:text-[17px]"} font-semibold tracking-[-0.015em] whitespace-nowrap\`}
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
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif", backgroundColor: drawerBgColor }}
      className={\`relative w-full overflow-hidden rounded-2xl \${includeHero ? (isMobile ? "min-h-[640px]" : "min-h-[600px] md:min-h-[640px]") : (isMobile ? "min-h-[340px]" : "min-h-[300px]")} \${className}\`}
    >
      <header onMouseEnter={() => { if (drawerOpen) clearCloseTimer(); }} className="absolute top-0 inset-x-0 z-40 px-4 sm:px-8 pt-4 sm:pt-6 flex items-center justify-between pointer-events-none">
        <button type="button" onClick={() => onNavigate?.(brandName, "#home")} className="pointer-events-auto" aria-label={brandName}>
          {logoUrl ? <img src={logoUrl} alt={\`\${brandName} logo\`} referrerPolicy="no-referrer" className="h-7 w-auto object-contain rounded" /> : <BoxedBrandMark brandName={brandName} color={inkColor} />}
        </button>
        <div className="pointer-events-auto flex items-center gap-2.5">
          <span style={{ color: inkColor }} className="text-[11.5px] font-medium tracking-[0.04em] opacity-85">{menuLabel}</span>
          <button
            type="button"
            onPointerDown={(e) => { lastPointerTypeRef.current = e.pointerType || "mouse"; }}
            onMouseEnter={() => { if (lastPointerTypeRef.current !== "touch") openDrawer(); }}
            onClick={() => {
              if (lastPointerTypeRef.current === "touch") { setDrawerOpen((p) => !p); setPinned((p) => !p); }
              else { setDrawerOpen((p) => { const next = !p; setPinned(next); return next; }); }
            }}
            aria-expanded={drawerOpen}
            style={{ backgroundColor: drawerOpen ? accentColor : "rgba(255,255,255,0.12)", borderColor: drawerOpen ? accentColor : "rgba(255,255,255,0.42)" }}
            className="w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 hover:scale-105"
          >
            <svg viewBox="0 0 14 14" fill="none" stroke={drawerOpen ? "#FFFFFF" : inkColor} strokeWidth="1.8" strokeLinecap="round" className={\`w-3.5 h-3.5 transition-transform duration-300 \${drawerOpen ? "rotate-45" : "rotate-0"}\`} aria-hidden="true">
              <path d="M7 2.2V11.8M2.2 7H11.8" />
            </svg>
          </button>
        </div>
      </header>

      <div onMouseEnter={clearCloseTimer} style={{ height: \`\${drawerPushDistance}px\`, backgroundColor: drawerBgColor }} className={\`absolute top-0 inset-x-0 z-10 px-5 sm:px-8 pt-[72px] sm:pt-[86px] pb-6 flex flex-col justify-center \${drawerOpen ? "pointer-events-auto" : "pointer-events-none"}\`}>
        <div className={\`w-full max-w-[1040px] \${isMobile ? "grid grid-cols-2 gap-x-5 gap-y-4 items-start" : "grid grid-cols-[1fr_1fr_1fr] gap-8 items-start"}\`}>
          <nav className="flex flex-col items-start">{columnOneLinks.map((item, idx) => renderAnimatedLink(item, \`c1-\${idx}\`, idx))}</nav>
          <nav className="flex flex-col items-start">{columnTwoLinks.map((item, idx) => renderAnimatedLink(item, \`c2-\${idx}\`, columnOneLinks.length + idx))}</nav>
          <div style={{ color: inkColor, opacity: drawerOpen ? 1 : 0, transform: drawerOpen ? "translate3d(0,0,0)" : "translate3d(0,12px,0)", transition: drawerTransition }} className={isMobile ? "col-span-2 flex items-center justify-between flex-wrap gap-3 pt-2 border-t border-white/10" : "flex flex-col items-start gap-2"}>
            <button type="button" onClick={() => onNavigate?.(utilityCtaLabel, "#careers")} className="text-[15px] sm:text-[16px] font-semibold text-left">{utilityCtaLabel}</button>
            <div className="flex items-center gap-2.5 text-sm font-semibold">
              {(["En", "Es"] as const).map((lang) => (
                <button key={lang} type="button" onClick={() => setLanguage(lang)} style={{ color: language === lang ? accentColor : inkColor }} className={language === lang ? "opacity-100" : "opacity-75 hover:opacity-100"}>{lang}</button>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-0.5">
              {[{ label: "LinkedIn", mark: "in" }, { label: "Instagram", mark: "ig" }, { label: "Facebook", mark: "f" }].map((s) => (
                <button key={s.label} type="button" aria-label={s.label} onClick={() => onNavigate?.(s.label, \`#\${s.label.toLowerCase()}\`)} className="w-6 h-6 rounded-[4px] bg-[#F5F5F7] text-[#0C0C0E] text-[10px] font-bold flex items-center justify-center">{s.mark}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div onClick={() => { if (drawerOpen) { setDrawerOpen(false); setPinned(false); } }} style={{ transform: drawerOpen ? \`translate3d(0, \${drawerPushDistance}px, 0)\` : "translate3d(0,0,0)", transition: drawerTransition }} className="relative z-20 w-full min-h-[600px] md:min-h-[640px] flex flex-col justify-between overflow-hidden bg-[#111216]">
        ${includeHeroDefault ? `<img src={heroImageUrl} alt={\`\${brandName} hero photography\`} referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent via-black/30 to-black/75 pointer-events-none" />
        <div className="relative z-10 flex-1 flex flex-col items-start justify-center px-5 sm:px-10 pt-20 pb-12">
          <div className="max-w-[660px]">
            <h1 style={{ color: inkColor }} className="text-[42px] sm:text-[54px] lg:text-[60px] leading-[1.04] font-semibold tracking-[-0.03em] [text-wrap:balance]">{heroTitle}</h1>
            <p style={{ color: inkColor }} className="mt-4 opacity-80 text-[15.5px] sm:text-[17px] max-w-[540px] leading-[1.55]">{heroDescription}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button type="button" onClick={(e) => { e.stopPropagation(); onNavigate?.(primaryCtaLabel, "#services"); }} style={{ backgroundColor: accentColor }} className="min-h-[44px] px-6 py-2.5 rounded-full text-white text-sm font-semibold">{primaryCtaLabel}</button>
              <button type="button" onClick={(e) => { e.stopPropagation(); onNavigate?.(secondaryCtaLabel, "#contact"); }} style={{ color: inkColor, borderColor: "rgba(245, 245, 247, 0.34)" }} className="min-h-[44px] px-6 py-2.5 rounded-full border bg-black/30 text-sm font-medium">{secondaryCtaLabel}</button>
            </div>
          </div>
        </div>` : `<div className="flex-1 flex items-center justify-center p-12 text-[#F5F5F7]/75 text-sm">Website slides smoothly downward to reveal the top drawer.</div>`}
      </div>
    </section>
  );
};
`;
};

const propsData = [
  { name: "brandName", type: "string", default: '"Kanso Infra"', description: "Boxed badge wordmark pinned cleanly in the top-left corner." },
  { name: "logoUrl", type: "string", default: '""', description: "Optional custom company logo replacing the boxed corner badge." },
  { name: "heroImageUrl", type: "string", default: "Dark Engineering Hero", description: "Moody full-bleed background photograph inside the push-down website." },
  { name: "accentColor", type: "string", default: '"#FF5B1F"', description: "Vibrant orange color used for active Menu circle, expanding link squares, and active language." },
  { name: "drawerBgColor", type: "string", default: '"#0C0C0E"', description: "Matte black drawer background revealed underneath when the page slides down." },
  { name: "columnOneLinks", type: "PushDownLinkItem[]", default: "Our Services / Technology / Safety", description: "First column links with expanding orange square hover interaction." },
  { name: "columnTwoLinks", type: "PushDownLinkItem[]", default: "About us / Blog / Contact", description: "Second column links with expanding orange square hover interaction." },
  { name: "utilityCtaLabel", type: "string", default: '"Join the Team"', description: "Third column headline action above the En/Es switcher and social badges." },
  { name: "includeHero", type: "boolean", default: "true", description: "Synced toggle between Navbar Only and complete Hero + Navbar output." },
];

const PushDownDrawerNavigationPage = () => {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [codeExportScope, setCodeExportScope] = useState<"navbar" | "full">("full");
  const [key, setKey] = useState(0);

  const [brandName, setBrandName] = useState("Kanso Infra");
  const [logoUrl, setLogoUrl] = useState("");
  const [heroImageUrl, setHeroImageUrl] = useState(heroDarkIndustrialImg);
  const [heroTitle, setHeroTitle] = useState("Your trusted partner in modern engineering");
  const [heroDescription, setHeroDescription] = useState(
    "Precision underground excavation, structural fabrication, and industrial safety systems engineered for demanding environments."
  );
  const [primaryCtaLabel, setPrimaryCtaLabel] = useState("Our services");
  const [secondaryCtaLabel, setSecondaryCtaLabel] = useState("Contact team");
  const [menuLabel, setMenuLabel] = useState("Menu");
  const [accentColor, setAccentColor] = useState("#FF5B1F");
  const [drawerBgColor, setDrawerBgColor] = useState("#0C0C0E");
  const [inkColor, setInkColor] = useState("#F5F5F7");
  const [utilityCtaLabel, setUtilityCtaLabel] = useState("Join the Team");
  const [columnOneLinks, setColumnOneLinks] = useState<PushDownLinkItem[]>(DEFAULT_PUSHDOWN_COL1);
  const [columnTwoLinks, setColumnTwoLinks] = useState<PushDownLinkItem[]>(DEFAULT_PUSHDOWN_COL2);

  const logoUploadRef = useRef<HTMLInputElement | null>(null);
  const heroUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Push-Down Drawer Navigation — React & Tailwind CSS Top Reveal | AnimateKit";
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
    setBrandName("Kanso Infra");
    setLogoUrl("");
    setHeroImageUrl(heroDarkIndustrialImg);
    setHeroTitle("Your trusted partner in modern engineering");
    setHeroDescription(
      "Precision underground excavation, structural fabrication, and industrial safety systems engineered for demanding environments."
    );
    setPrimaryCtaLabel("Our services");
    setSecondaryCtaLabel("Contact team");
    setMenuLabel("Menu");
    setAccentColor("#FF5B1F");
    setDrawerBgColor("#0C0C0E");
    setInkColor("#F5F5F7");
    setUtilityCtaLabel("Join the Team");
    setColumnOneLinks(DEFAULT_PUSHDOWN_COL1);
    setColumnTwoLinks(DEFAULT_PUSHDOWN_COL2);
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
          <h1 className="text-2xl font-bold text-foreground">Push-Down Drawer</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Top-anchored menu bar where opening slides the entire website smoothly downward to expose three staggered link columns underneath—with an expanding orange square motif nudging hovered links cleanly to the right.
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#0C0C0E]">
                <PushDownDrawerNavigation
                  key={`${key}-mobile`}
                  brandName={brandName}
                  logoUrl={logoUrl}
                  heroImageUrl={heroImageUrl}
                  heroTitle={heroTitle}
                  heroDescription={heroDescription}
                  primaryCtaLabel={primaryCtaLabel}
                  secondaryCtaLabel={secondaryCtaLabel}
                  menuLabel={menuLabel}
                  accentColor={accentColor}
                  drawerBgColor={drawerBgColor}
                  inkColor={inkColor}
                  utilityCtaLabel={utilityCtaLabel}
                  columnOneLinks={columnOneLinks}
                  columnTwoLinks={columnTwoLinks}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <PushDownDrawerNavigation
                key={`${key}-desktop`}
                brandName={brandName}
                logoUrl={logoUrl}
                heroImageUrl={heroImageUrl}
                heroTitle={heroTitle}
                heroDescription={heroDescription}
                primaryCtaLabel={primaryCtaLabel}
                secondaryCtaLabel={secondaryCtaLabel}
                menuLabel={menuLabel}
                accentColor={accentColor}
                drawerBgColor={drawerBgColor}
                inkColor={inkColor}
                utilityCtaLabel={utilityCtaLabel}
                columnOneLinks={columnOneLinks}
                columnTwoLinks={columnTwoLinks}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generatePushDownCode({
              exportScope: codeExportScope,
              brandName,
              logoUrl,
              heroImageUrl,
              heroTitle,
              heroDescription,
              primaryCtaLabel,
              secondaryCtaLabel,
              menuLabel,
              accentColor,
              drawerBgColor,
              inkColor,
              utilityCtaLabel,
              columnOneLinks,
              columnTwoLinks,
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
            <h3 className="text-sm font-semibold text-white">Website Push-Down Slide</h3>
            <p className="text-xs text-[#B5B5BD] leading-relaxed">
              Activating the Menu circle translates the entire hero surface downward cleanly on a cubic-bezier ease while turning the trigger circle orange.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <h3 className="text-sm font-semibold text-white">Expanding Orange Square Hover</h3>
            <p className="text-xs text-[#B5B5BD] leading-relaxed">
              Hovering any navigation link smoothly scales up a rounded orange square beside the first letter while gliding the link label horizontally to create space.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <h3 className="text-sm font-semibold text-white">3-Column + Utility Architecture</h3>
            <p className="text-xs text-[#B5B5BD] leading-relaxed">
              Staggers primary links, studio pages, and a third utility column with careers action, live En/Es switcher, and social links.
            </p>
          </div>
        </div>
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-8">
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Customize Push-Down Drawer</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Edit logo, hero media, accent orange square tint, link columns, and export scope.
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
                <Label className="text-xs text-zinc-300">Brand Name</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Utility Column CTA</Label>
                <Input value={utilityCtaLabel} onChange={(e) => setUtilityCtaLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Primary CTA</Label>
                <Input value={primaryCtaLabel} onChange={(e) => setPrimaryCtaLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Secondary CTA</Label>
                <Input value={secondaryCtaLabel} onChange={(e) => setSecondaryCtaLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5 lg:col-span-2">
                <Label className="text-xs text-zinc-300">Hero Title</Label>
                <Input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5 lg:col-span-2">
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
                <Label className="text-xs font-medium text-white">Hero Background Photo</Label>
                <div className="flex items-center gap-2">
                  <Input value={heroImageUrl.startsWith("data:") ? "" : heroImageUrl} onChange={(e) => setHeroImageUrl(e.target.value)} placeholder="Paste hero image URL or upload..." className="h-8 text-xs" />
                  <input ref={heroUploadRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0], setHeroImageUrl)} />
                  <Button type="button" variant="outline" size="sm" onClick={() => heroUploadRef.current?.click()} className="h-8 text-xs gap-1.5 shrink-0">
                    <Upload className="h-3.5 w-3.5" /> Upload
                  </Button>
                  {heroImageUrl !== heroDarkIndustrialImg && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => setHeroImageUrl(heroDarkIndustrialImg)} className="h-8 w-8 shrink-0" aria-label="Reset hero image">
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-border pt-5">
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Accent Orange (Square & Circle)</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Drawer Surface</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={drawerBgColor} onChange={(e) => setDrawerBgColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={drawerBgColor} onChange={(e) => setDrawerBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Text Ink</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2.5">
                <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-300">Column 1 Links</h4>
                <div className="grid grid-cols-3 gap-2">
                  {columnOneLinks.map((l, idx) => (
                    <Input
                      key={l.href}
                      value={l.label}
                      onChange={(e) =>
                        setColumnOneLinks((prev) => prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)))
                      }
                      className="h-8 text-xs"
                    />
                  ))}
                </div>
              </div>
              <div className="space-y-2.5">
                <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-300">Column 2 Links</h4>
                <div className="grid grid-cols-3 gap-2">
                  {columnTwoLinks.map((l, idx) => (
                    <Input
                      key={l.href}
                      value={l.label}
                      onChange={(e) =>
                        setColumnTwoLinks((prev) => prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)))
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
          className="fixed inset-0 z-50 bg-[#0C0C0E] flex flex-col overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen push-down drawer preview"
        >
          <div className="fixed bottom-4 right-4 z-50">
            <Button variant="secondary" size="sm" onClick={() => setIsFullscreen(false)} className="bg-white/95 hover:bg-white text-neutral-900 border border-black/10 shadow-lg gap-1.5 text-xs">
              <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
            </Button>
          </div>
          <div className={viewportMode === "mobile" ? "flex-1 flex items-center justify-center min-h-screen w-full p-4 sm:p-6" : "flex-1 flex items-stretch justify-center min-h-screen w-full"}>
            <PushDownDrawerNavigation
              brandName={brandName}
              logoUrl={logoUrl}
              heroImageUrl={heroImageUrl}
              heroTitle={heroTitle}
              heroDescription={heroDescription}
              primaryCtaLabel={primaryCtaLabel}
              secondaryCtaLabel={secondaryCtaLabel}
              menuLabel={menuLabel}
              accentColor={accentColor}
              drawerBgColor={drawerBgColor}
              inkColor={inkColor}
              utilityCtaLabel={utilityCtaLabel}
              columnOneLinks={columnOneLinks}
              columnTwoLinks={columnTwoLinks}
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

export default PushDownDrawerNavigationPage;
