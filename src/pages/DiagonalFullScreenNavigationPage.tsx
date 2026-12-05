import { useState, useEffect, useRef } from "react";
import DiagonalFullScreenNavigation, {
  DEFAULT_DIAGONAL_LINKS,
  DEFAULT_DIAGONAL_CONTACT,
  DiagonalMenuLinkItem,
  DiagonalContactDetails,
} from "@/components/animations/DiagonalFullScreenNavigation";
import { DEFAULT_ARCHITECTURAL_HERO } from "@/components/animations/MorphingNavigation";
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

const generateDiagonalNavCode = (opts: {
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
  inkColor: string;
  menuSurfaceColor: string;
  staggerDelayMs: number;
  contactDetails: DiagonalContactDetails;
  links: DiagonalMenuLinkItem[];
}) => {
  const includeHeroDefault = opts.exportScope === "full";
  const serializedLinks = opts.links
    .map((l, idx) => {
      if (l.isContact || l.id === "contact") {
        return `  {
    id: ${JSON.stringify(l.id)},
    label: ${JSON.stringify(l.label)},
    subtitle: ${JSON.stringify(l.subtitle)},
    href: ${JSON.stringify(l.href)},
    isContact: true,
  }`;
      }
      return `  {
    id: ${JSON.stringify(l.id)},
    label: ${JSON.stringify(l.label)},
    subtitle: ${JSON.stringify(l.subtitle)},
    href: ${JSON.stringify(l.href)},
    image: ${serializeAssetRef(l.image || "", `/images/diagonal-card-${idx + 1}.jpg`)},
    imageAlt: ${JSON.stringify(l.imageAlt || l.label)},
    caption: ${JSON.stringify(l.caption || "")},
  }`;
    })
    .join(",\n");

  return `import { useState, useRef, useEffect, useCallback } from "react";

export interface DiagonalMenuLinkItem {
  id: string;
  label: string;
  subtitle: string;
  href: string;
  image?: string;
  imageAlt?: string;
  caption?: string;
  isContact?: boolean;
}

export interface DiagonalContactDetails {
  phone: string;
  instagram: string;
  linkedin: string;
  email: string;
}

export interface DiagonalFullScreenNavigationProps {
  brandName?: string;
  logoUrl?: string;
${includeHeroDefault ? `  heroImageUrl?: string;\n  heroTitle?: string;\n  heroDescription?: string;\n  primaryCtaLabel?: string;\n  secondaryCtaLabel?: string;\n` : ""}  menuLabel?: string;
  closeLabel?: string;
  inkColor?: string;
  menuSurfaceColor?: string;
  staggerDelayMs?: number;
  contactDetails?: DiagonalContactDetails;
  links?: DiagonalMenuLinkItem[];
  includeHero?: boolean;
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

const DEFAULT_CONTACT: DiagonalContactDetails = ${JSON.stringify(opts.contactDetails, null, 2)};

const DEFAULT_LINKS: DiagonalMenuLinkItem[] = [
${serializedLinks}
];

const CornerLogoGlyph = ({ color }: { color: string }) => (
  <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 shrink-0" aria-hidden="true">
    <rect x="4" y="6" width="28" height="24" rx="2.5" stroke={color} strokeWidth="1.9" />
    <path d="M12.5 30V16.5C12.5 13.4 14.9 11 18 11C21.1 11 23.5 13.4 23.5 16.5V30" stroke={color} strokeWidth="1.9" />
    <line x1="4" y1="30" x2="32" y2="30" stroke={color} strokeWidth="1.9" />
  </svg>
);

export const DiagonalFullScreenNavigation = ({
  brandName = ${JSON.stringify(opts.brandName)},
  logoUrl = ${serializeAssetRef(opts.logoUrl, "/images/studio-logo.png")},
${includeHeroDefault ? `  heroImageUrl = ${serializeAssetRef(opts.heroImageUrl, "/images/hero-open-sky-arch.jpg")},\n  heroTitle = ${JSON.stringify(opts.heroTitle)},\n  heroDescription = ${JSON.stringify(opts.heroDescription)},\n  primaryCtaLabel = ${JSON.stringify(opts.primaryCtaLabel)},\n  secondaryCtaLabel = ${JSON.stringify(opts.secondaryCtaLabel)},\n` : ""}  menuLabel = ${JSON.stringify(opts.menuLabel)},
  closeLabel = ${JSON.stringify(opts.closeLabel)},
  inkColor = ${JSON.stringify(opts.inkColor)},
  menuSurfaceColor = ${JSON.stringify(opts.menuSurfaceColor)},
  staggerDelayMs = ${opts.staggerDelayMs},
  contactDetails = DEFAULT_CONTACT,
  links = DEFAULT_LINKS,
  includeHero = ${includeHeroDefault},
  forceMobile = false,
  onNavigate,
  className = "",
}: DiagonalFullScreenNavigationProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const [containerWidth, setContainerWidth] = useState(1200);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [contactRevealSeed, setContactRevealSeed] = useState(0);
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
      if (e.key === "Escape") { setMenuOpen(false); setPinned(false); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => () => { if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current); }, []);

  const isMobile = forceMobile || containerWidth < 768;
  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) { window.clearTimeout(closeTimerRef.current); closeTimerRef.current = null; }
  }, []);
  const openMenu = useCallback(() => { clearCloseTimer(); setMenuOpen(true); }, [clearCloseTimer]);
  const scheduleClose = useCallback(() => {
    if (pinned || lastPointerTypeRef.current === "touch") return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => setMenuOpen(false), 180);
  }, [clearCloseTimer, pinned]);

  const activeLink = links[activeIndex] ?? links[0];
  const isContactHovered = Boolean(activeLink?.isContact || activeLink?.id === "contact");
  const photoLinks = links.filter((l) => !l.isContact && l.image);

  const selectMenuIndex = (idx: number) => {
    if (idx !== activeIndex) {
      setActiveIndex(idx);
      if (links[idx]?.isContact || links[idx]?.id === "contact") {
        setContactRevealSeed((s) => s + 1);
      }
    }
  };

  const heroDiagonalTransform = menuOpen ? "translate3d(105%, 105%, 0) scale(0.84)" : "translate3d(0, 0, 0) scale(1)";
  const menuDiagonalTransform = menuOpen ? "translate3d(0, 0, 0) scale(1)" : "translate3d(-14%, -12%, 0) scale(0.95)";
  const diagonalTransition = reducedMotion
    ? "opacity 160ms ease"
    : "transform 580ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease";
  const logoMorphTransition = reducedMotion
    ? "opacity 140ms ease"
    : "opacity 360ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1)";

  const contactItems = [
    { label: "Phone", value: contactDetails.phone, href: \`tel:\${contactDetails.phone.replace(/[^+\\d]/g, "")}\` },
    { label: "Instagram", value: contactDetails.instagram, href: "#instagram" },
    { label: "LinkedIn", value: contactDetails.linkedin, href: "#linkedin" },
    { label: "Email", value: contactDetails.email, href: \`mailto:\${contactDetails.email}\` },
  ];

  return (
    <section
      ref={containerRef}
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif", backgroundColor: menuSurfaceColor }}
      onMouseLeave={scheduleClose}
      className={\`relative w-full overflow-hidden rounded-2xl \${includeHero ? (isMobile ? "min-h-[640px]" : "min-h-[600px] md:min-h-[640px]") : (isMobile ? "min-h-[540px]" : "min-h-[520px]")} \${className}\`}
    >
      <style>{\`@keyframes diagContactItemIn { 0% { opacity: 0; transform: translate3d(0, 14px, 0); } 100% { opacity: 1; transform: translate3d(0, 0, 0); } }\`}</style>
      <header className="absolute top-0 inset-x-0 z-40 px-5 sm:px-8 pt-5 sm:pt-7 flex items-center justify-between pointer-events-none">
        <button type="button" onClick={() => onNavigate?.(brandName, "#home")} onMouseEnter={() => { if (menuOpen) clearCloseTimer(); }} className="pointer-events-auto relative h-10 min-w-[140px] flex items-center text-left" aria-label={brandName}>
          <span style={{ opacity: menuOpen ? 0 : 1, transform: menuOpen ? "translate3d(0, -10px, 0) scale(0.84)" : "translate3d(0, 0, 0) scale(1)", transition: logoMorphTransition }} className="absolute left-0 flex items-center">
            {logoUrl ? <img src={logoUrl} alt={\`\${brandName} logo mark\`} referrerPolicy="no-referrer" className="w-8 h-8 object-contain rounded" /> : <CornerLogoGlyph color={inkColor} />}
          </span>
          <span style={{ color: inkColor, opacity: menuOpen ? 1 : 0, transform: menuOpen ? "translate3d(0, 0, 0) scale(1)" : "translate3d(0, 10px, 0) scale(0.92)", transition: logoMorphTransition }} className="text-[18px] sm:text-[21px] font-semibold tracking-[-0.03em] whitespace-nowrap">
            {brandName}
          </span>
        </button>

        <button
          type="button"
          onPointerDown={(e) => { lastPointerTypeRef.current = e.pointerType || "mouse"; }}
          onMouseEnter={() => { if (lastPointerTypeRef.current !== "touch") openMenu(); }}
          onClick={() => {
            if (lastPointerTypeRef.current === "touch") { setMenuOpen((prev) => !prev); setPinned((prev) => !prev); }
            else { setMenuOpen((prev) => { const next = !prev; setPinned(next); return next; }); }
          }}
          aria-expanded={menuOpen}
          style={{ color: inkColor }}
          className="pointer-events-auto min-h-[44px] px-3 py-1.5 flex items-center text-[13px] font-medium uppercase tracking-[0.16em] whitespace-nowrap shrink-0"
        >
          {menuOpen ? closeLabel : menuLabel}
        </button>
      </header>

      <div onMouseEnter={clearCloseTimer} style={{ opacity: menuOpen ? 1 : 0, transform: menuDiagonalTransform, transition: diagonalTransition }} className={\`absolute inset-0 z-20 pt-24 sm:pt-28 px-5 sm:px-10 pb-10 flex flex-col justify-center \${menuOpen ? "pointer-events-auto" : "pointer-events-none"}\`}>
        <div className={\`w-full max-w-[1060px] mx-auto grid \${isMobile ? "grid-cols-1 content-start gap-6" : "grid-cols-[minmax(240px,340px)_1fr] items-center gap-12 lg:gap-16"}\`}>
          <nav aria-label="Diagonal full-screen links" className="flex flex-col items-start gap-2">
            {links.map((item, idx) => {
              const isActive = idx === activeIndex;
              const delay = menuOpen ? 70 + idx * staggerDelayMs : Math.max(0, (links.length - 1 - idx) * Math.round(staggerDelayMs * 0.45));
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => selectMenuIndex(idx)}
                  onFocus={() => selectMenuIndex(idx)}
                  onClick={() => { selectMenuIndex(idx); onNavigate?.(item.label, item.href); }}
                  style={{
                    color: inkColor,
                    opacity: menuOpen ? 1 : 0,
                    transform: menuOpen ? "translate3d(0, 0, 0)" : "translate3d(-16px, 24px, 0)",
                    transition: reducedMotion ? "opacity 140ms ease" : \`transform 340ms cubic-bezier(0.22, 1, 0.36, 1) \${delay}ms, opacity 260ms ease \${delay}ms\`,
                  }}
                  className="group relative py-1.5 text-left min-h-[44px] flex flex-col justify-center"
                >
                  <span className={\`\${isMobile ? "text-[28px]" : "text-[38px] lg:text-[46px]"} font-semibold tracking-[-0.03em] leading-[1.08] transition-opacity duration-200 \${isActive ? "opacity-100" : "opacity-60 group-hover:opacity-100"}\`}>
                    {item.label}
                  </span>
                  <span style={{ backgroundColor: inkColor }} className={\`mt-1.5 block h-[2px] w-full origin-left rounded-full transition-transform duration-300 ease-out \${isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}\`} />
                </button>
              );
            })}
          </nav>

          <div className="w-full max-w-[440px]">
            {isContactHovered ? (
              <div key={\`contact-\${contactRevealSeed}\`} className="rounded-2xl border border-white/12 bg-white/[0.04] p-6 sm:p-8 flex flex-col justify-center min-h-[260px] sm:min-h-[310px]">
                <p style={{ color: inkColor }} className="text-xs uppercase tracking-[0.16em] opacity-55 mb-5 font-medium">Direct Contact</p>
                <div className="space-y-4">
                  {contactItems.map((detail, dIdx) => (
                    <button
                      key={detail.label}
                      type="button"
                      onClick={() => onNavigate?.(\`\${detail.label}: \${detail.value}\`, detail.href)}
                      style={{ color: inkColor, animation: reducedMotion ? "none" : \`diagContactItemIn 340ms cubic-bezier(0.22, 1, 0.36, 1) \${dIdx * staggerDelayMs}ms both\` }}
                      className="w-full flex items-baseline justify-between gap-4 border-b border-white/10 pb-2.5 text-left group hover:border-white/35 transition-colors"
                    >
                      <span className="text-xs opacity-55 shrink-0">{detail.label}</span>
                      <span className="text-sm sm:text-base font-medium truncate group-hover:underline underline-offset-4">{detail.value}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeLink && (
                <button type="button" onClick={() => { onNavigate?.(activeLink.label, activeLink.href); setMenuOpen(false); setPinned(false); }} className={\`group relative w-full \${isMobile ? "aspect-[16/10]" : "aspect-[4/3]"} rounded-2xl overflow-hidden bg-[#22201D] border border-white/10 shadow-2xl text-left\`}>
                  {photoLinks.map((item) => (
                    <img key={item.id} src={item.image} alt={item.imageAlt ?? item.label} referrerPolicy="no-referrer" className={\`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out \${item.id === activeLink.id ? "opacity-100 scale-100" : "opacity-0 scale-105"}\`} />
                  ))}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute inset-x-4 bottom-3.5">
                    <p className="text-[11px] text-[#FAF6F0]/75 truncate">{activeLink.caption}</p>
                    <p className="text-sm sm:text-base font-semibold text-[#FAF6F0] truncate mt-0.5">{activeLink.subtitle}</p>
                  </div>
                </button>
              )
            )}
          </div>
        </div>
      </div>

      <div style={{ transform: heroDiagonalTransform, opacity: menuOpen ? 0 : 1, borderRadius: menuOpen ? "24px" : "0px", transition: diagonalTransition }} className={\`relative z-30 w-full h-full min-h-[600px] md:min-h-[640px] flex flex-col justify-between overflow-hidden bg-[#151412] \${menuOpen ? "pointer-events-none" : "pointer-events-auto"}\`}>
        ${includeHeroDefault ? `<img src={heroImageUrl} alt={\`\${brandName} architectural hero photography\`} referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent via-black/25 to-black/75 pointer-events-none" />
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 sm:px-8 pt-20 pb-12 sm:pb-14">
          <div className="max-w-[780px] mx-auto">
            <h1 style={{ color: inkColor }} className={\`\${isMobile ? "text-[36px] leading-[1.03]" : "text-[44px] sm:text-[56px] lg:text-[64px] leading-[1.02]"} font-semibold tracking-[-0.035em] [text-wrap:balance]\`}>{heroTitle}</h1>
            <p style={{ color: inkColor }} className={\`mt-4 sm:mt-5 opacity-85 \${isMobile ? "text-[14.5px] max-w-[320px]" : "text-[16px] sm:text-[18px] max-w-[580px]"} mx-auto leading-[1.55]\`}>{heroDescription}</p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button type="button" onClick={() => onNavigate?.(primaryCtaLabel, "#projects")} style={{ backgroundColor: inkColor }} className="min-h-[44px] px-6 py-2.5 rounded-full text-[#141311] text-sm font-semibold">{primaryCtaLabel}</button>
              <button type="button" onClick={() => onNavigate?.(secondaryCtaLabel, "#consultation")} style={{ color: inkColor, borderColor: "rgba(250, 246, 240, 0.36)" }} className="min-h-[44px] px-6 py-2.5 rounded-full border bg-black/25 backdrop-blur-md text-sm font-medium">{secondaryCtaLabel}</button>
            </div>
          </div>
        </div>` : `<div className="flex-1 flex items-center justify-center p-12 text-[#FAF6F0]/75 text-sm">Interactive viewport sweeps diagonally off-stage when Menu opens.</div>`}
      </div>
    </section>
  );
};
`;
};

const propsData = [
  { name: "brandName", type: "string", default: '"Atelier Kanso"', description: "Text wordmark that smoothly replaces the corner image logo on open." },
  { name: "logoUrl", type: "string", default: '""', description: "Resting corner logo image URL that cross-morphs into the brand title." },
  { name: "heroImageUrl", type: "string", default: "Architectural Open-Sky Hero", description: "Seamless open-sky hero image inside the diagonal-shifting website." },
  { name: "staggerDelayMs", type: "number", default: "120", description: "Per-item cascade timing (ms) for sequential links and Contact rows (60–300 ms)." },
  { name: "contactDetails", type: "DiagonalContactDetails", default: "Phone / IG / LinkedIn / Email", description: "Direct contact entries revealed sequentially when hovering Contact." },
  { name: "menuLabel", type: "string", default: '"Menu"', description: "Top-right trigger label that sweeps the hero off-screen when hovered or clicked." },
  { name: "closeLabel", type: "string", default: '"Close"', description: "Top-right trigger label visible when the full-screen menu is open." },
  { name: "menuSurfaceColor", type: "string", default: '"#141312"', description: "Deep charcoal matte menu background color." },
  { name: "inkColor", type: "string", default: '"#FAF6F0"', description: "Warm ivory text and underline ink color." },
  { name: "links", type: "DiagonalMenuLinkItem[]", default: "5 studio sections", description: "Vertical stacked links; photos swap cleanly except Contact which shows contact info." },
  { name: "includeHero", type: "boolean", default: "true", description: "Switch between Navbar Only mode and full Hero + Navbar experience." },
];

const DiagonalFullScreenNavigationPage = () => {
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
  const [closeLabel, setCloseLabel] = useState("Close");
  const [inkColor, setInkColor] = useState("#FAF6F0");
  const [menuSurfaceColor, setMenuSurfaceColor] = useState("#141312");
  const [staggerDelayMs, setStaggerDelayMs] = useState(120);
  const [contactDetails, setContactDetails] = useState<DiagonalContactDetails>(DEFAULT_DIAGONAL_CONTACT);
  const [links, setLinks] = useState<DiagonalMenuLinkItem[]>(DEFAULT_DIAGONAL_LINKS);

  const logoUploadRef = useRef<HTMLInputElement | null>(null);
  const heroUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Diagonal Full-Screen Navigation — React & Tailwind CSS Diagonal Shift | AnimateKit";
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
    setCloseLabel("Close");
    setInkColor("#FAF6F0");
    setMenuSurfaceColor("#141312");
    setStaggerDelayMs(120);
    setContactDetails(DEFAULT_DIAGONAL_CONTACT);
    setLinks(DEFAULT_DIAGONAL_LINKS);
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
          <h1 className="text-2xl font-bold text-foreground">Diagonal Full Screen</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Full-screen diagonal menu reveal where the hero exits completely off-stage, the corner mark morphs into a wordmark, stacked links stagger in with tunable cadence, and hovering Contact reveals Phone, Instagram, LinkedIn, and Email sequentially.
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#141312]">
                <DiagonalFullScreenNavigation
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
                  inkColor={inkColor}
                  menuSurfaceColor={menuSurfaceColor}
                  staggerDelayMs={staggerDelayMs}
                  contactDetails={contactDetails}
                  links={links}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <DiagonalFullScreenNavigation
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
                inkColor={inkColor}
                menuSurfaceColor={menuSurfaceColor}
                staggerDelayMs={staggerDelayMs}
                contactDetails={contactDetails}
                links={links}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateDiagonalNavCode({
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
              inkColor,
              menuSurfaceColor,
              staggerDelayMs,
              contactDetails,
              links,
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
            <h3 className="text-sm font-semibold text-white">Complete Off-Stage Hero Exit</h3>
            <p className="text-xs text-[#B5B5BD] leading-relaxed">
              Opening glides the entire hero section diagonally off-screen so only the full dark diagonal menu stays visible, reversing along the same diagonal path on close.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <h3 className="text-sm font-semibold text-white">Tunable Link Cascade & Underlines</h3>
            <p className="text-xs text-[#B5B5BD] leading-relaxed">
              Adjust sequential stagger timing live in settings; hovering any link sweeps a crisp underline smoothly beneath the label while previewing that section.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <h3 className="text-sm font-semibold text-white">Contact Direct Cascade</h3>
            <p className="text-xs text-[#B5B5BD] leading-relaxed">
              Hovering Contact clears the gallery image and animates your editable Phone, Instagram, LinkedIn, and Email channels in one by one.
            </p>
          </div>
        </div>
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-8">
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Customize Diagonal Full Screen</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Configure logo morph, link stagger cadence, Contact channels, hero media, and export scope.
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

            {/* Stagger Speed Slider */}
            <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-white">Link Reveal Stagger Speed</Label>
                <span className="text-xs font-mono text-zinc-300 tabular-nums">{staggerDelayMs} ms / link</span>
              </div>
              <Slider
                value={[staggerDelayMs]}
                min={60}
                max={300}
                step={10}
                onValueChange={(v) => setStaggerDelayMs(v[0])}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Morphed Text Logo</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Open Label</Label>
                <Input value={menuLabel} onChange={(e) => setMenuLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Close Label</Label>
                <Input value={closeLabel} onChange={(e) => setCloseLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Primary CTA</Label>
                <Input value={primaryCtaLabel} onChange={(e) => setPrimaryCtaLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5 lg:col-span-2">
                <Label className="text-xs text-zinc-300">Hero Title</Label>
                <Input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5 lg:col-span-2">
                <Label className="text-xs text-zinc-300">Secondary CTA</Label>
                <Input value={secondaryCtaLabel} onChange={(e) => setSecondaryCtaLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5 lg:col-span-4">
                <Label className="text-xs text-zinc-300">Hero Description</Label>
                <Input value={heroDescription} onChange={(e) => setHeroDescription(e.target.value)} className="h-9 text-xs" />
              </div>
            </div>

            {/* Editable Contact Details */}
            <div className="border-t border-border pt-5 space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-300">Contact Hover Details (No Image)</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-zinc-300">Phone</Label>
                  <Input value={contactDetails.phone} onChange={(e) => setContactDetails((p) => ({ ...p, phone: e.target.value }))} className="h-8 text-xs" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-zinc-300">Instagram</Label>
                  <Input value={contactDetails.instagram} onChange={(e) => setContactDetails((p) => ({ ...p, instagram: e.target.value }))} className="h-8 text-xs" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-zinc-300">LinkedIn</Label>
                  <Input value={contactDetails.linkedin} onChange={(e) => setContactDetails((p) => ({ ...p, linkedin: e.target.value }))} className="h-8 text-xs" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-zinc-300">Email</Label>
                  <Input value={contactDetails.email} onChange={(e) => setContactDetails((p) => ({ ...p, email: e.target.value }))} className="h-8 text-xs" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-border pt-5">
              <div className="space-y-2 rounded-lg border border-border bg-neutral-900/70 p-3.5">
                <Label className="text-xs font-medium text-white">Resting Corner Logo Image</Label>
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
                  {heroImageUrl !== DEFAULT_ARCHITECTURAL_HERO && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => setHeroImageUrl(DEFAULT_ARCHITECTURAL_HERO)} className="h-8 w-8 shrink-0" aria-label="Reset hero image">
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-border pt-5">
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Menu Surface Tone</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={menuSurfaceColor} onChange={(e) => setMenuSurfaceColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={menuSurfaceColor} onChange={(e) => setMenuSurfaceColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Warm Ivory Ink</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-5 space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-300">Diagonal Menu Items</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {links.map((l, idx) => (
                  <div key={l.id} className="rounded-lg border border-border bg-neutral-900/70 p-3 space-y-1.5">
                    <Label className="text-[11px] text-zinc-300">Link 0{idx + 1}</Label>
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
          className="fixed inset-0 z-50 bg-[#141312] flex flex-col overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen diagonal navigation preview"
        >
          <div className="fixed bottom-4 right-4 z-50">
            <Button variant="secondary" size="sm" onClick={() => setIsFullscreen(false)} className="bg-white/95 hover:bg-white text-neutral-900 border border-black/10 shadow-lg gap-1.5 text-xs">
              <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
            </Button>
          </div>
          <div className={viewportMode === "mobile" ? "flex-1 flex items-center justify-center min-h-screen w-full p-4 sm:p-6" : "flex-1 flex items-stretch justify-center min-h-screen w-full"}>
            <DiagonalFullScreenNavigation
              brandName={brandName}
              logoUrl={logoUrl}
              heroImageUrl={heroImageUrl}
              heroTitle={heroTitle}
              heroDescription={heroDescription}
              primaryCtaLabel={primaryCtaLabel}
              secondaryCtaLabel={secondaryCtaLabel}
              menuLabel={menuLabel}
              closeLabel={closeLabel}
              inkColor={inkColor}
              menuSurfaceColor={menuSurfaceColor}
              staggerDelayMs={staggerDelayMs}
              contactDetails={contactDetails}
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

export default DiagonalFullScreenNavigationPage;
