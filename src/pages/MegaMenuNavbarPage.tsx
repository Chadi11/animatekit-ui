import { useState, useEffect, useRef } from "react";
import MegaMenuNavbar, {
  DEFAULT_MEGA_MENU_CATEGORIES,
  DEFAULT_SHOWCASE_CARDS,
  MegaMenuCategory,
  ShowcaseCardItem,
} from "@/components/animations/MegaMenuNavbar";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw, Upload, X } from "lucide-react";

const serializeAssetRef = (val: string, placeholder: string) => {
  if (!val) return '""';
  if (val.startsWith("data:") || val.startsWith("blob:")) return JSON.stringify(placeholder);
  return JSON.stringify(val);
};

const generateCode = (
  brandName: string,
  logoUrl: string,
  ctaIconUrl: string,
  heroImageUrl: string,
  heroTitleLine1: string,
  heroTitleLine2: string,
  heroSubtitle: string,
  heroTitleSize: number,
  navbarHeight: number,
  ctaLabel: string,
  mobileCtaLabel: string,
  pricingLabel: string,
  heroColor: string,
  pillColor: string,
  ctaHoverColor: string,
  hoverDelayMs: number,
  categories: MegaMenuCategory[],
  showcaseCards: ShowcaseCardItem[]
) => {
  const serializedCategories = categories
    .map((cat) => {
      const linksStr = cat.links
        .map((l) => `      { label: ${JSON.stringify(l.label)}, href: ${JSON.stringify(l.href)} }`)
        .join(",\n");
      return `  {
    id: ${JSON.stringify(cat.id)},
    label: ${JSON.stringify(cat.label)},
    cardTitle: ${JSON.stringify(cat.cardTitle)},
    cardImage: ${JSON.stringify(cat.cardImage)},
    cardAlt: ${JSON.stringify(cat.cardAlt)},
    cardHref: ${JSON.stringify(cat.cardHref)},
    links: [
${linksStr}
    ],
  }`;
    })
    .join(",\n");

  const serializedShowcase = showcaseCards
    .map(
      (c) => `  {
    id: ${JSON.stringify(c.id)},
    title: ${JSON.stringify(c.title)},
    image: ${JSON.stringify(c.image)},
    alt: ${JSON.stringify(c.alt)},
    href: ${JSON.stringify(c.href)},
  }`
    )
    .join(",\n");

  return `import { useState, useRef, useEffect, useCallback } from "react";

export interface MegaMenuLinkItem {
  label: string;
  href: string;
}

export interface MegaMenuCategory {
  id: string;
  label: string;
  cardTitle: string;
  cardImage: string;
  cardAlt: string;
  cardHref: string;
  links: MegaMenuLinkItem[];
}

export interface ShowcaseCardItem {
  id: string;
  title: string;
  image: string;
  alt: string;
  href: string;
}

export interface MegaMenuNavbarProps {
  brandName?: string;
  logoUrl?: string;
  ctaIconUrl?: string;
  heroImageUrl?: string;
  heroTitleLine1?: string;
  heroTitleLine2?: string;
  heroSubtitle?: string;
  heroTitleSize?: number;
  navbarHeight?: number;
  ctaLabel?: string;
  mobileCtaLabel?: string;
  pricingLabel?: string;
  heroColor?: string;
  pillColor?: string;
  ctaHoverColor?: string;
  hoverDelayMs?: number;
  categories?: MegaMenuCategory[];
  showcaseCards?: ShowcaseCardItem[];
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

const DEFAULT_CATEGORIES: MegaMenuCategory[] = [
${serializedCategories}
];

const DEFAULT_SHOWCASE: ShowcaseCardItem[] = [
${serializedShowcase}
];

const ChevronIcon = ({ rotated }: { rotated?: boolean }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="#171C14"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={\`w-3.5 h-3.5 transition-transform duration-200 \${rotated ? "rotate-180" : "rotate-0"}\`}
    aria-hidden="true"
  >
    <path d="M4 6l4 4 4-4" />
  </svg>
);

const ArrowRightCircle = () => (
  <span className="w-8 h-8 rounded-full bg-white text-[#171C14] flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:translate-x-0.5">
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
      <path d="M6 3.5L10.5 8 6 12.5" />
    </svg>
  </span>
);

const BrandMark = ({ color }: { color: string }) => (
  <svg viewBox="0 0 36 30" fill="none" className="w-9 h-7 shrink-0" aria-hidden="true">
    <path
      d="M5 24V12.5C5 8.9 7.9 6 11.5 6C15.1 6 18 8.9 18 12.5V21.5M18 12.5C18 8.9 20.9 6 24.5 6C28.1 6 31 8.9 31 12.5V24"
      stroke={color}
      strokeWidth={3.1}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="11.5" cy="14" r="2.1" fill={color} />
    <circle cx="24.5" cy="14" r="2.1" fill={color} />
    <rect x="3.5" y="21.5" width="3" height="3" rx="1" fill={color} />
  </svg>
);

const StudioMascotBadge = () => (
  <svg viewBox="0 0 36 36" fill="none" className="w-9 h-9 shrink-0" aria-hidden="true">
    <circle cx="18" cy="18" r="17" fill="#2589F5" />
    <path d="M7.5 14.5C9.5 8.5 14 6.5 18 6.5C22 6.5 26.5 8.5 28.5 14.5H7.5Z" fill="#0F172A" />
    <rect x="6" y="13.5" width="24" height="3.2" rx="1.6" fill="#1E293B" />
    <circle cx="13.5" cy="19.8" r="1.4" fill="#0F172A" />
    <circle cx="22.5" cy="19.8" r="1.4" fill="#0F172A" />
    <path d="M13 24.5C14.8 26.8 21.2 26.8 23 24.5" stroke="#0F172A" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M15.2 25.7C16.5 26.9 19.5 26.9 20.8 25.7" stroke="#FB7185" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const ThreeLinesGlyph = () => (
  <span className="flex flex-col items-center justify-center gap-[3.5px]" aria-hidden="true">
    <span className="w-[15px] h-[1.8px] rounded-full bg-[#171C14]" />
    <span className="w-[15px] h-[1.8px] rounded-full bg-[#171C14]" />
    <span className="w-[15px] h-[1.8px] rounded-full bg-[#171C14]" />
  </span>
);

const HeroCreativeStudioScene = () => (
  <svg
    viewBox="78 30 568 232"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full max-w-[440px] sm:max-w-[660px] mx-auto block"
    role="img"
    aria-label="Transparent Creative Studio UI timeline and cinema camera vector illustration"
  >
    <path d="M98 76L104 62L110 76L124 82L110 88L104 102L98 88L84 82L98 76Z" fill="#FDE047" />
    <path d="M604 54L609 42L614 54L626 59L614 64L609 76L604 64L592 59L604 54Z" fill="#FFFFFF" />
    <circle cx="152" cy="48" r="5" fill="#171C14" />
    <circle cx="574" cy="112" r="5.5" fill="#FF6B57" />
    <path d="M510 38C520 28 534 29 542 39C550 49 564 49 573 38" stroke="#FDE047" strokeWidth="5.5" strokeLinecap="round" />
    <g transform="rotate(-7 170 156)">
      <circle cx="145" cy="96" r="22" fill="#171C14" />
      <circle cx="145" cy="96" r="9" fill="#FDE047" />
      <circle cx="195" cy="90" r="26" fill="#171C14" />
      <circle cx="195" cy="90" r="11" fill="#3B82F6" />
      <rect x="108" y="114" width="128" height="84" rx="18" fill="#1E293B" stroke="#171C14" strokeWidth="3.5" />
      <rect x="124" y="128" width="56" height="36" rx="8" fill="#38BDF8" />
      <path d="M144 139L161 146L144 153V139Z" fill="#0F172A" />
      <circle cx="198" cy="136" r="5" fill="#FB7185" />
      <rect x="190" y="150" width="28" height="7" rx="3.5" fill="#94A3B8" />
      <rect x="124" y="173" width="96" height="8" rx="4" fill="#334155" />
      <path d="M236 130L280 116V196L236 182V130Z" fill="#0F172A" stroke="#171C14" strokeWidth="3.5" strokeLinejoin="round" />
      <ellipse cx="280" cy="156" rx="10" ry="38" fill="#3B82F6" stroke="#171C14" strokeWidth="3" />
      <ellipse cx="280" cy="156" rx="5" ry="20" fill="#93C5FD" />
    </g>
    <g>
      <rect x="242" y="54" width="320" height="196" rx="22" fill="#FFFFFF" stroke="#171C14" strokeWidth="3.5" />
      <circle cx="268" cy="76" r="5" fill="#FF6B57" />
      <circle cx="286" cy="76" r="5" fill="#FACC15" />
      <circle cx="304" cy="76" r="5" fill="#4ADE80" />
      <rect x="396" y="69" width="144" height="14" rx="7" fill="#F2F0E3" />
      <rect x="262" y="96" width="280" height="90" rx="14" fill="#171C14" />
      <rect x="282" y="112" width="110" height="58" rx="10" fill="#3B82F6" />
      <circle cx="316" cy="136" r="14" fill="#FDE047" />
      <path d="M294 166C305 148 335 148 348 166" fill="#FF6B57" />
      <rect x="406" y="112" width="116" height="14" rx="6" fill="#334155" />
      <rect x="406" y="133" width="84" height="10" rx="5" fill="#475569" />
      <rect x="406" y="151" width="64" height="18" rx="9" fill="#82CC44" />
      <circle cx="402" cy="141" r="20" fill="#FFFFFF" />
      <path d="M397 132L412 141L397 150V132Z" fill="#171C14" />
      <rect x="262" y="198" width="96" height="16" rx="6" fill="#FF6B57" />
      <rect x="364" y="198" width="124" height="16" rx="6" fill="#3B82F6" />
      <rect x="494" y="198" width="48" height="16" rx="6" fill="#FACC15" />
      <rect x="262" y="220" width="68" height="14" rx="6" fill="#C4B5FD" />
      <rect x="336" y="220" width="142" height="14" rx="6" fill="#86EFAC" />
      <rect x="484" y="220" width="58" height="14" rx="6" fill="#FDBA74" />
      <line x1="382" y1="192" x2="382" y2="244" stroke="#171C14" strokeWidth="3" strokeLinecap="round" />
      <path d="M374 190H390L382 199L374 190Z" fill="#171C14" />
    </g>
    <g transform="rotate(6 575 152)">
      <rect x="506" y="118" width="136" height="88" rx="18" fill="#FFFBEB" stroke="#171C14" strokeWidth="3.5" />
      <rect x="524" y="142" width="8" height="22" rx="4" fill="#FF6B57" />
      <rect x="538" y="132" width="8" height="42" rx="4" fill="#3B82F6" />
      <rect x="552" y="138" width="8" height="30" rx="4" fill="#82CC44" />
      <rect x="566" y="128" width="8" height="48" rx="4" fill="#171C14" />
      <rect x="580" y="136" width="8" height="34" rx="4" fill="#FACC15" />
      <rect x="594" y="144" width="8" height="20" rx="4" fill="#FF6B57" />
      <rect x="608" y="138" width="8" height="30" rx="4" fill="#3B82F6" />
      <rect x="524" y="184" width="60" height="8" rx="4" fill="#CBD5E1" />
      <circle cx="614" cy="188" r="6" fill="#82CC44" />
    </g>
    <g transform="rotate(-4 176 230)">
      <rect x="132" y="206" width="140" height="48" rx="14" fill="#FFFFFF" stroke="#171C14" strokeWidth="3" />
      <path d="M150 238C174 238 176 218 202 218" stroke="#3B82F6" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="150" cy="238" r="5" fill="#171C14" />
      <circle cx="202" cy="218" r="5" fill="#FF6B57" />
      <rect x="218" y="224" width="38" height="10" rx="5" fill="#FDE047" />
    </g>
  </svg>
);

export const MegaMenuNavbar = ({
  brandName = ${JSON.stringify(brandName)},
  logoUrl = ${serializeAssetRef(logoUrl, "/images/brand-logo.png")},
  ctaIconUrl = ${serializeAssetRef(ctaIconUrl, "/images/cta-badge.png")},
  heroImageUrl = ${serializeAssetRef(heroImageUrl, "/images/hero-transparent.png")},
  heroTitleLine1 = ${JSON.stringify(heroTitleLine1)},
  heroTitleLine2 = ${JSON.stringify(heroTitleLine2)},
  heroSubtitle = ${JSON.stringify(heroSubtitle)},
  heroTitleSize = ${heroTitleSize},
  navbarHeight = ${navbarHeight},
  ctaLabel = ${JSON.stringify(ctaLabel)},
  mobileCtaLabel = ${JSON.stringify(mobileCtaLabel)},
  pricingLabel = ${JSON.stringify(pricingLabel)},
  heroColor = ${JSON.stringify(heroColor)},
  pillColor = ${JSON.stringify(pillColor)},
  ctaHoverColor = ${JSON.stringify(ctaHoverColor)},
  hoverDelayMs = ${hoverDelayMs},
  categories = DEFAULT_CATEGORIES,
  showcaseCards = DEFAULT_SHOWCASE,
  forceMobile = false,
  onNavigate,
  className = "",
}: MegaMenuNavbarProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mobileDrawerScrollRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [containerWidth, setContainerWidth] = useState(1200);
  const [activePanel, setActivePanel] = useState("none");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileId, setExpandedMobileId] = useState<string | null>(categories[0]?.id ?? null);
  const [mobileScrollThumb, setMobileScrollThumb] = useState({ visible: false, topPct: 0, heightPct: 32 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width) setContainerWidth(width);
    });
    ro.observe(el);
    setContainerWidth(el.getBoundingClientRect().width);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActivePanel("none");
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) {
      setMobileScrollThumb({ visible: false, topPct: 0, heightPct: 32 });
      if (mobileDrawerScrollRef.current) mobileDrawerScrollRef.current.scrollTop = 0;
    }
  }, [mobileMenuOpen]);

  const isMobile = forceMobile || containerWidth < 768;

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openPanel = useCallback((panelId: string) => {
    clearCloseTimer();
    setActivePanel(panelId);
  }, [clearCloseTimer]);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => setActivePanel("none"), hoverDelayMs);
  }, [clearCloseTimer, hoverDelayMs]);

  const handleMobileDrawerScroll = useCallback(() => {
    const el = mobileDrawerScrollRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const maxScroll = Math.max(scrollHeight - clientHeight, 1);
    if (scrollHeight <= clientHeight + 6 || scrollTop <= 4) {
      setMobileScrollThumb((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const heightPct = Math.max(20, Math.min(60, (clientHeight / scrollHeight) * 100));
    const topPct = (scrollTop / maxScroll) * (100 - heightPct);
    setMobileScrollThumb({ visible: true, topPct, heightPct });
  }, []);

  const activeCategory = categories.find((c) => c.id === activePanel) ?? null;
  const isShowcaseOpen = activePanel === "showcase";
  const isMegaOpen = activeCategory !== null || isShowcaseOpen;

  const activeLeftCols = activeCategory ? activeCategory.links.slice(0, Math.ceil(activeCategory.links.length / 2)) : [];
  const activeRightCols = activeCategory ? activeCategory.links.slice(Math.ceil(activeCategory.links.length / 2)) : [];

  const minTitleSize = Math.max(36, Math.round(heroTitleSize * 0.54));
  const brandTextSize = Math.round(17 + ((navbarHeight - 54) / 28) * 4);
  const navItemTextSize = Math.round(14 + ((navbarHeight - 54) / 28) * 1.5);
  const triggerDiameter = Math.max(34, Math.min(46, Math.round(navbarHeight * 0.66)));
  const mobileBarHeight = Math.max(50, Math.min(68, navbarHeight));

  return (
    <section
      ref={containerRef}
      style={{ backgroundColor: heroColor }}
      className={\`relative w-full overflow-hidden rounded-2xl \${isMobile ? "min-h-[844px]" : "min-h-[600px] md:min-h-[640px]"} flex flex-col \${className}\`}
    >
      <header className="relative z-30 w-full max-w-[1220px] mx-auto px-3.5 sm:px-6 pt-3.5 sm:pt-5">
        {isMobile ? (
          <div className="relative">
            <div style={{ minHeight: \`\${mobileBarHeight}px\` }} className="bg-white rounded-[14px] px-3.5 py-2 flex items-center justify-between gap-2 shadow-[0_8px_28px_rgba(0,0,0,0.08)]">
              <a href="#home" className="flex items-center gap-2 min-w-0">
                {logoUrl ? (
                  <img src={logoUrl} alt={\`\${brandName} logo\`} referrerPolicy="no-referrer" className="w-7 h-7 object-contain rounded shrink-0" />
                ) : (
                  <BrandMark color={heroColor} />
                )}
                <span className="text-[16px] font-bold tracking-tight text-[#171C14] truncate whitespace-nowrap">
                  {brandName}
                </span>
              </a>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate?.(mobileCtaLabel, "#demo")}
                  className="px-3 py-2 rounded-[10px] bg-[#171C14] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  {mobileCtaLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  aria-expanded={mobileMenuOpen}
                  style={{ backgroundColor: mobileMenuOpen ? pillColor : heroColor }}
                  className="w-10 h-10 rounded-full text-[#171C14] flex items-center justify-center shrink-0 transition-colors duration-200"
                >
                  {mobileMenuOpen ? <ChevronIcon rotated /> : <ThreeLinesGlyph />}
                </button>
              </div>
            </div>

            <div
              className={\`absolute left-0 right-0 top-[calc(100%+10px)] z-40 origin-top flex flex-col gap-2.5 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] \${
                mobileMenuOpen ? "opacity-100 translate-y-0 scale-100 pointer-events-auto" : "opacity-0 -translate-y-2 scale-[0.985] pointer-events-none"
              }\`}
            >
              <div className="relative bg-white rounded-[16px] shadow-[0_20px_48px_rgba(0,0,0,0.16)] overflow-hidden">
                <div
                  aria-hidden="true"
                  className={\`absolute right-1.5 top-3 bottom-3 w-[3px] pointer-events-none transition-opacity duration-200 \${
                    mobileScrollThumb.visible ? "opacity-100" : "opacity-0"
                  }\`}
                >
                  <div
                    style={{ top: \`\${mobileScrollThumb.topPct}%\`, height: \`\${mobileScrollThumb.heightPct}%\`, backgroundColor: heroColor, opacity: 0.42 }}
                    className="absolute inset-x-0 rounded-full transition-[top,height] duration-75"
                  />
                </div>

                <div
                  ref={mobileDrawerScrollRef}
                  onScroll={handleMobileDrawerScroll}
                  className="max-h-[385px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden p-4 pr-5"
                >
                  <nav className="space-y-1">
                    {categories.map((cat) => {
                      const isExpanded = expandedMobileId === cat.id;
                      return (
                        <div key={cat.id} className="border-b border-black/[0.06] last:border-b-0">
                          <button
                            type="button"
                            onClick={() => setExpandedMobileId(isExpanded ? null : cat.id)}
                            className="w-full flex items-center justify-between py-2.5 px-2 text-sm font-semibold text-[#171C14]"
                          >
                            <span>{cat.label}</span>
                            <ChevronIcon rotated={isExpanded} />
                          </button>
                          {isExpanded && (
                            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pb-3 pl-2 pr-1">
                              {cat.links.slice(0, 8).map((item) => (
                                <a key={item.label} href={item.href} className="text-xs text-[#171C14]/80 hover:text-[#171C14] py-1 truncate">
                                  {item.label}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    <a href="#pricing" className="block py-2.5 px-2 text-sm font-semibold text-[#171C14]">
                      {pricingLabel}
                    </a>
                  </nav>

                  <div className="mt-3 pt-3 border-t border-black/[0.06]">
                    <p className="text-[11px] font-semibold text-[#171C14]/60 mb-2 px-1">Explore</p>
                    <div className="flex gap-2.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1">
                      {showcaseCards.map((card) => (
                        <a key={card.id} href={card.href} className="relative w-[142px] shrink-0 aspect-[3/4] rounded-[12px] overflow-hidden">
                          <img src={card.image} alt={card.alt} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                          <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white truncate">{card.title}</span>
                            <ArrowRightCircle />
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <a
                href="#book-demo"
                onClick={() => onNavigate?.(ctaLabel, "#book-demo")}
                className="group relative overflow-hidden w-full h-[56px] bg-white rounded-[14px] px-4 flex items-center justify-between shadow-[0_14px_34px_rgba(0,0,0,0.14)]"
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: ctaHoverColor }}
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] aspect-square rounded-full scale-0 group-hover:scale-100 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                />
                <span className="relative z-10 text-[15px] font-medium text-[#171C14] group-hover:text-white transition-colors duration-200">{ctaLabel}</span>
                <span className="relative z-10 shrink-0">
                  {ctaIconUrl ? (
                    <img src={ctaIconUrl} alt={\`\${ctaLabel} badge\`} referrerPolicy="no-referrer" className="w-9 h-9 rounded-full object-cover shrink-0" />
                  ) : (
                    <StudioMascotBadge />
                  )}
                </span>
              </a>
            </div>
          </div>
        ) : (
          <div className="flex items-stretch gap-3.5 relative">
            <div className="flex-1 min-w-0 relative" onMouseLeave={scheduleClose}>
              <nav style={{ height: \`\${navbarHeight}px\` }} className="bg-white rounded-[14px] px-5 lg:px-6 flex items-center justify-between gap-4 shadow-[0_6px_24px_rgba(0,0,0,0.05)]">
                <a href="#home" className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
                  {logoUrl ? (
                    <img src={logoUrl} alt={\`\${brandName} logo\`} referrerPolicy="no-referrer" className="w-9 h-8 object-contain rounded shrink-0" />
                  ) : (
                    <BrandMark color={heroColor} />
                  )}
                  <span style={{ fontSize: \`\${brandTextSize}px\` }} className="font-bold tracking-tight text-[#171C14]">{brandName}</span>
                </a>

                <div className="flex items-center gap-1 lg:gap-2">
                  {categories.map((cat) => {
                    const isActive = activePanel === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onMouseEnter={() => openPanel(cat.id)}
                        onFocus={() => openPanel(cat.id)}
                        onClick={() => setActivePanel((prev) => (prev === cat.id ? "none" : cat.id))}
                        style={{ backgroundColor: isActive ? pillColor : "transparent", fontSize: \`\${navItemTextSize}px\` }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-medium text-[#171C14] transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>{cat.label}</span>
                        <ChevronIcon rotated={isActive} />
                      </button>
                    );
                  })}
                  <a href="#pricing" onMouseEnter={scheduleClose} style={{ fontSize: \`\${navItemTextSize}px\` }} className="px-3.5 py-2 rounded-full font-medium text-[#171C14] hover:bg-black/[0.04] whitespace-nowrap shrink-0">
                    {pricingLabel}
                  </a>
                </div>

                <button
                  type="button"
                  onMouseEnter={() => openPanel("showcase")}
                  onFocus={() => openPanel("showcase")}
                  onClick={() => setActivePanel((prev) => (prev === "showcase" ? "none" : "showcase"))}
                  style={{ backgroundColor: isShowcaseOpen ? pillColor : heroColor, width: \`\${triggerDiameter}px\`, height: \`\${triggerDiameter}px\` }}
                  className="rounded-full text-[#171C14] flex items-center justify-center shrink-0 transition-colors duration-200"
                >
                  {isShowcaseOpen ? <ChevronIcon rotated /> : <ThreeLinesGlyph />}
                </button>
              </nav>

              <div
                onMouseEnter={clearCloseTimer}
                onMouseLeave={scheduleClose}
                className={\`absolute left-0 right-0 top-[calc(100%+10px)] z-40 origin-top transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] \${
                  isMegaOpen ? "opacity-100 translate-y-0 scale-100 pointer-events-auto" : "opacity-0 -translate-y-2 scale-[0.985] pointer-events-none"
                }\`}
              >
                {activeCategory && (
                  <div className="bg-white rounded-[16px] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.14)] grid grid-cols-[260px_1fr] gap-8 items-stretch">
                    <a href={activeCategory.cardHref} className="group relative rounded-[12px] overflow-hidden aspect-[3/4]">
                      <img src={activeCategory.cardImage} alt={activeCategory.cardAlt} referrerPolicy="no-referrer" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                      <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between gap-2">
                        <span className="text-[18px] font-medium text-white">{activeCategory.cardTitle}</span>
                        <ArrowRightCircle />
                      </div>
                    </a>
                    <div className="grid grid-cols-2 gap-x-6 content-start py-2.5 pr-4">
                      <div className="flex flex-col gap-1.5">
                        {activeLeftCols.map((link) => (
                          <a key={link.label} href={link.href} className="py-1.5 px-2 -ml-2 rounded-lg text-[15px] text-[#171C14] hover:bg-[#F2F0E3]/70 transition-colors">
                            {link.label}
                          </a>
                        ))}
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {activeRightCols.map((link) => (
                          <a key={link.label} href={link.href} className="py-1.5 px-2 -ml-2 rounded-lg text-[15px] text-[#171C14] hover:bg-[#F2F0E3]/70 transition-colors">
                            {link.label}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {isShowcaseOpen && (
                  <div className="bg-white rounded-[16px] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.14)] grid grid-cols-3 gap-3.5">
                    {showcaseCards.map((card) => (
                      <a key={card.id} href={card.href} className="group relative rounded-[12px] overflow-hidden aspect-[3/4]">
                        <img src={card.image} alt={card.alt} referrerPolicy="no-referrer" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                        <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between gap-2">
                          <span className="text-[17px] font-medium text-white">{card.title}</span>
                          <ArrowRightCircle />
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <a href="#book-demo" style={{ height: \`\${navbarHeight}px\` }} className="group relative overflow-hidden bg-white rounded-[14px] px-4 pl-5 flex items-center gap-3 shadow-[0_6px_24px_rgba(0,0,0,0.05)] shrink-0 whitespace-nowrap">
              <span
                aria-hidden="true"
                style={{ backgroundColor: ctaHoverColor }}
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[160%] aspect-square rounded-full scale-0 group-hover:scale-100 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              />
              <span style={{ fontSize: \`\${navItemTextSize}px\` }} className="relative z-10 font-medium text-[#171C14] group-hover:text-white transition-colors duration-200">{ctaLabel}</span>
              <span className="relative z-10 shrink-0">
                {ctaIconUrl ? (
                  <img src={ctaIconUrl} alt={\`\${ctaLabel} badge\`} referrerPolicy="no-referrer" className="w-9 h-9 rounded-full object-cover shrink-0" />
                ) : (
                  <StudioMascotBadge />
                )}
              </span>
            </a>
          </div>
        )}
      </header>

      <div className={\`relative z-10 flex-1 flex flex-col items-center justify-center text-center \${isMobile ? "pt-6 pb-10 px-4" : "pt-6 sm:pt-8 pb-6 sm:pb-8 px-4"}\`}>
        <div className="max-w-[880px] mx-auto">
          <h1
            style={{ fontSize: isMobile ? \`\${Math.max(38, Math.round(heroTitleSize * 0.54))}px\` : \`clamp(\${minTitleSize}px, 6.6vw, \${heroTitleSize}px)\` }}
            className="font-bold leading-[0.95] tracking-[-0.04em] text-[#1C2119] [text-wrap:balance]"
          >
            {heroTitleLine1}
            {heroTitleLine2 && (<><br />{heroTitleLine2}</>)}
          </h1>
          <p className={\`\${isMobile ? "mt-5 text-[17px]" : "mt-4 sm:mt-5 text-[18px] sm:text-[22px]"} font-medium text-[#1C2119]\`}>{heroSubtitle}</p>
        </div>
        <div className={\`w-full \${isMobile ? "mt-5 flex items-center justify-center" : "mt-4 sm:mt-5"}\`}>
          {heroImageUrl ? (
            <img src={heroImageUrl} alt={\`\${brandName} hero showcase\`} referrerPolicy="no-referrer" className={\`w-auto max-w-full \${isMobile ? "max-h-[280px]" : "max-h-[250px] sm:max-h-[295px]"} mx-auto object-contain block\`} />
          ) : (
            <HeroCreativeStudioScene />
          )}
        </div>
      </div>
    </section>
  );
};

export default MegaMenuNavbar;`;
};

const propsData = [
  { name: "brandName", type: "string", default: '"FrameLoop"', description: "Website brand wordmark displayed beside the logo mark." },
  { name: "logoUrl", type: "string", default: '""', description: "Optional custom logo image URL or uploaded data URI overriding the default brand mark." },
  { name: "ctaIconUrl", type: "string", default: '""', description: "Optional circular badge image URL or uploaded file displayed beside the desktop CTA label." },
  { name: "heroImageUrl", type: "string", default: '""', description: "Optional background-free hero image URL or upload overriding the default transparent studio UI vector scene." },
  { name: "heroTitleSize", type: "number", default: "84", description: "Desktop hero display title font size in pixels (52–104)." },
  { name: "navbarHeight", type: "number", default: "56", description: "Split navbar bar height and CTA card height in pixels (54–82)." },
  { name: "heroColor", type: "string", default: '"#82CC44"', description: "Hero canvas color synced automatically to the circular three-line button and mobile inner scroll thumb." },
  { name: "pillColor", type: "string", default: '"#F2F0E3"', description: "Active capsule fill color for hovered navigation triggers and open showcase button." },
  { name: "ctaHoverColor", type: "string", default: '"#2589F5"', description: "Center-out circular hover burst fill color for the detached CTA button card." },
  { name: "hoverDelayMs", type: "number", default: "140", description: "Hover-intent close delay in milliseconds so pointer movement across the dropdown gap never flickers." },
  { name: "ctaLabel", type: "string", default: '"Book a demo"', description: "Label inside the detached right CTA card on desktop screens." },
  { name: "mobileCtaLabel", type: "string", default: '"Get demo"', description: "Compact CTA button label placed beside the three-line circle trigger on mobile." },
  { name: "heroTitleLine1", type: "string", default: '"Ship studio videos"', description: "First line of the centered hero display headline." },
  { name: "heroTitleLine2", type: "string", default: '"in minutes"', description: "Second line of the centered hero display headline." },
  { name: "heroSubtitle", type: "string", default: '"One creative OS for modern teams"', description: "Supporting value proposition line centered beneath the headline." },
  { name: "categories", type: "MegaMenuCategory[]", default: "4 studio categories", description: "Dropdown menu sections with left portrait image card and dual-column link lists." },
  { name: "showcaseCards", type: "ShowcaseCardItem[]", default: "3 portrait cards", description: "Three-card visual gallery revealed by hovering or clicking the circular three-line button." },
  { name: "forceMobile", type: "boolean", default: "false", description: "Forces the compact mobile bar and drawer layout regardless of container width." },
];

const FAQ_ITEMS = [
  {
    q: "What is a split floating Mega Menu Navbar in React and Tailwind CSS?",
    a: "A split floating Mega Menu Navbar separates the primary brand and dropdown bar from a detached right-hand CTA island, revealing aligned mega-menu cards with featured portrait imagery and multi-column links directly below the bar.",
  },
  {
    q: "How does the hover-intent delay prevent dropdown flicker across the gap?",
    a: "A configurable leave timeout (140ms default) buffers pointer movement across the 10px vertical gap between the white top bar and the detached dropdown card, canceling immediately when the cursor enters the panel.",
  },
  {
    q: "Can I swap the brand logo, CTA badge icon, and hero centerpiece with my own images?",
    a: "Yes. Pass any transparent PNG/SVG URL or upload local files in Customize via logoUrl, ctaIconUrl, and heroImageUrl—both the live preview and generated code update automatically.",
  },
  {
    q: "How does the mobile drawer handle scrolling without an ugly native scrollbar?",
    a: "The mobile accordion card hides the native OS scrollbar and instead reveals a low-opacity green indicator bar inside the card bounds only once the user swipes down toward the Explore cards.",
  },
  {
    q: "Are Framer Motion, Radix Navigation Menu, or GSAP required?",
    a: "No. Mega Menu Navbar relies exclusively on native React 18 hooks, ResizeObserver, and GPU-composited CSS transform and opacity transitions—adding zero animation runtime overhead.",
  },
  {
    q: "Is Mega Menu Navbar SEO-friendly and accessible for keyboard users?",
    a: "Yes. Semantic header and nav landmarks keep links crawlable for search engines, aria-expanded tracks open panels, Escape closes any open drawer, and prefers-reduced-motion disables spatial offsets automatically.",
  },
];

const SOFTWARE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: "Mega Menu Navbar — React & Tailwind CSS Navigation Component",
  description:
    "Responsive React and Tailwind CSS split-card mega menu navbar with hover-intent dropdown cards, three-line visual showcase menu, synced hero accent trigger, custom logo/CTA/hero media props, and mobile accordion drawer.",
  programmingLanguage: ["TypeScript", "TSX", "CSS"],
  runtimePlatform: "React 18+",
  codeRepository: "https://github.com/Chadi11/animatekit-ui",
};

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

const MegaMenuNavbarPage = () => {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [key, setKey] = useState(0);

  const [brandName, setBrandName] = useState("FrameLoop");
  const [logoUrl, setLogoUrl] = useState("");
  const [ctaIconUrl, setCtaIconUrl] = useState("");
  const [heroImageUrl, setHeroImageUrl] = useState("");
  const [heroTitleLine1, setHeroTitleLine1] = useState("Ship studio videos");
  const [heroTitleLine2, setHeroTitleLine2] = useState("in minutes");
  const [heroSubtitle, setHeroSubtitle] = useState("One creative OS for modern teams");
  const [heroTitleSize, setHeroTitleSize] = useState(84);
  const [navbarHeight, setNavbarHeight] = useState(56);
  const [ctaLabel, setCtaLabel] = useState("Book a demo");
  const [mobileCtaLabel, setMobileCtaLabel] = useState("Get demo");
  const [pricingLabel, setPricingLabel] = useState("Pricing");
  const [heroColor, setHeroColor] = useState("#82CC44");
  const [pillColor, setPillColor] = useState("#F2F0E3");
  const [ctaHoverColor, setCtaHoverColor] = useState("#2589F5");
  const [hoverDelayMs, setHoverDelayMs] = useState(140);
  const [categories, setCategories] = useState<MegaMenuCategory[]>(DEFAULT_MEGA_MENU_CATEGORIES);
  const [showcaseCards, setShowcaseCards] = useState<ShowcaseCardItem[]>(DEFAULT_SHOWCASE_CARDS);

  const logoUploadRef = useRef<HTMLInputElement | null>(null);
  const ctaUploadRef = useRef<HTMLInputElement | null>(null);
  const heroUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Mega Menu Navbar — React & Tailwind Hover Navigation Component | AnimateKit";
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
    setBrandName("FrameLoop");
    setLogoUrl("");
    setCtaIconUrl("");
    setHeroImageUrl("");
    setHeroTitleLine1("Ship studio videos");
    setHeroTitleLine2("in minutes");
    setHeroSubtitle("One creative OS for modern teams");
    setHeroTitleSize(84);
    setNavbarHeight(56);
    setCtaLabel("Book a demo");
    setMobileCtaLabel("Get demo");
    setPricingLabel("Pricing");
    setHeroColor("#82CC44");
    setPillColor("#F2F0E3");
    setCtaHoverColor("#2589F5");
    setHoverDelayMs(140);
    setCategories(DEFAULT_MEGA_MENU_CATEGORIES);
    setShowcaseCards(DEFAULT_SHOWCASE_CARDS);
  };

  return (
    <div className="flex-1 min-h-screen">
      {/* Page Header */}
      <div className="px-4 sm:px-6 md:px-8 py-6 border-b border-border">
        <span className="text-[10px] font-mono uppercase tracking-widest text-primary">Navigations</span>
        <div className="flex items-center gap-2.5 flex-wrap mt-1">
          <h1 className="text-2xl font-bold text-foreground">Mega Menu Navbar</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Responsive React and Tailwind CSS split-card mega menu navbar with hover-intent dropdown cards, a hero-colored three-line showcase drawer, center-out CTA hover burst, custom media uploads, and an adaptive mobile drawer.
        </p>
      </div>

      {/* Preview / Code + Viewport + Fullscreen Toolbar */}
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

      {/* Interactive Stage OR Copyable Source Code */}
      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] min-h-[844px] mx-auto rounded-[36px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-white flex flex-col">
                <MegaMenuNavbar
                  key={`${key}-mobile`}
                  brandName={brandName}
                  logoUrl={logoUrl}
                  ctaIconUrl={ctaIconUrl}
                  heroImageUrl={heroImageUrl}
                  heroTitleLine1={heroTitleLine1}
                  heroTitleLine2={heroTitleLine2}
                  heroSubtitle={heroSubtitle}
                  heroTitleSize={heroTitleSize}
                  navbarHeight={navbarHeight}
                  ctaLabel={ctaLabel}
                  mobileCtaLabel={mobileCtaLabel}
                  pricingLabel={pricingLabel}
                  heroColor={heroColor}
                  pillColor={pillColor}
                  ctaHoverColor={ctaHoverColor}
                  hoverDelayMs={hoverDelayMs}
                  categories={categories}
                  showcaseCards={showcaseCards}
                  forceMobile
                  className="rounded-none flex-1"
                />
              </div>
            ) : (
              <MegaMenuNavbar
                key={`${key}-desktop`}
                brandName={brandName}
                logoUrl={logoUrl}
                ctaIconUrl={ctaIconUrl}
                heroImageUrl={heroImageUrl}
                heroTitleLine1={heroTitleLine1}
                heroTitleLine2={heroTitleLine2}
                heroSubtitle={heroSubtitle}
                heroTitleSize={heroTitleSize}
                navbarHeight={navbarHeight}
                ctaLabel={ctaLabel}
                mobileCtaLabel={mobileCtaLabel}
                pricingLabel={pricingLabel}
                heroColor={heroColor}
                pillColor={pillColor}
                ctaHoverColor={ctaHoverColor}
                hoverDelayMs={hoverDelayMs}
                categories={categories}
                showcaseCards={showcaseCards}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateCode(
              brandName,
              logoUrl,
              ctaIconUrl,
              heroImageUrl,
              heroTitleLine1,
              heroTitleLine2,
              heroSubtitle,
              heroTitleSize,
              navbarHeight,
              ctaLabel,
              mobileCtaLabel,
              pricingLabel,
              heroColor,
              pillColor,
              ctaHoverColor,
              hoverDelayMs,
              categories,
              showcaseCards
            )}
            language="React / TypeScript"
          />
        )}
      </div>

      {/* Floating Overview / Customize Switcher Bar */}
      <div className="px-4 sm:px-6 md:px-8 pb-6 flex justify-center">
        <div
          role="tablist"
          aria-label="Component overview and customization"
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
                : "text-zinc-300 hover:text-white hover:bg-secondary/60"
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
                : "text-zinc-300 hover:text-white hover:bg-secondary/60"
            }`}
          >
            Customize
          </button>
        </div>
      </div>

      {/* Overview (High-Contrast Bright Light-Gray Prose) OR Customize Settings */}
      {lowerTab === "overview" ? (
        <article className="px-4 sm:px-6 md:px-8 pb-6 space-y-6">
          <script type="application/ld+json">{JSON.stringify(SOFTWARE_JSON_LD)}</script>
          <script type="application/ld+json">{JSON.stringify(FAQ_JSON_LD)}</script>

          {/* Hero Technical Summary */}
          <section className="rounded-xl border border-border bg-card p-6 space-y-5">
            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-widest text-primary">
                Navigation Architecture & SEO Overview
              </p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Mega Menu Navbar — Split Floating Header & Hover Drawer for React + Tailwind CSS
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Designed for high-converting SaaS marketing sites, creative studios, and agency homepages, Mega Menu Navbar pairs a two-island floating navigation bar with smooth hover-intent dropdown cards, a three-card visual showcase menu triggered by a hero-colored circular button, and a dedicated mobile drawer that keeps your brand logo, site name, CTA, and menu toggle cleanly aligned on small screens.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Zero Animation Runtime</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Built purely with React 18 hooks, ResizeObserver, and GPU-composited CSS transform and opacity transitions. Zero Framer Motion, Radix Navigation Menu, or GSAP overhead.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Hover-Intent & Gap Tolerance</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  A configurable close-buffer timer bridges the visual gap between the floating white top bar and the detached mega-menu card underneath so menus never flicker as users move diagonally.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Synced Accent & Mobile Drawer</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  The circular three-line button matches your hero color automatically, displays a crisp charcoal chevron on hover, and opens Card 1 alongside a floating Book a demo card on mobile.
                </p>
              </div>
            </div>
          </section>

          {/* Architectural Specs & Motion Breakdown */}
          <section className="rounded-xl border border-border bg-card p-6 space-y-5">
            <div className="space-y-1.5">
              <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-400">
                Motion, Accessibility & Search Indexing
              </p>
              <h3 className="text-lg font-semibold text-white">
                How Every Interaction Works Under the Hood
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1">
                <p className="text-xs font-semibold text-white">01. Category Mega Cards</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Hovering or focusing Studio, Workflows, Solutions, or AI Engine highlights the trigger pill, flips its chevron, and opens a 2-zone card with a featured 3:4 portrait and dual link columns.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1">
                <p className="text-xs font-semibold text-white">02. Center-Out CTA Burst</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Hovering the detached Book a demo card expands a circular color burst outward from the exact middle of the button while transitioning the label crisply to white.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1">
                <p className="text-xs font-semibold text-white">03. Mobile Card Stack</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Below 768px, tapping the three-line button reveals Card 1 (with an inner low-opacity green scroll thumb on swipe down) plus a floating Book a demo card directly beneath it.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1">
                <p className="text-xs font-semibold text-white">04. Reduced Motion & Keyboard</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Supports Escape key dismissal, visible focus rings, aria-expanded attributes, semantic nav landmarks for Google indexing, and prefers-reduced-motion fallbacks.
                </p>
              </div>
            </div>
          </section>

          {/* What You Need & Customization Guide */}
          <section className="rounded-xl border border-border bg-card p-6 space-y-5">
            <div className="space-y-1.5">
              <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-400">
                Prerequisites & Customization
              </p>
              <h3 className="text-lg font-semibold text-white">
                What You Need to Install & Customize
              </h3>
              <p className="text-xs text-[#B5B5BD] leading-relaxed max-w-3xl">
                No third-party menu or animation npm packages are required. Copy the standalone React + TypeScript file from the Code tab straight into your project.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-2.5">
                <p className="text-xs font-semibold text-white">Zero-Install Prerequisites</p>
                <ul className="text-xs text-[#B5B5BD] space-y-2 leading-relaxed">
                  <li><span className="text-white font-semibold">React 18+ & Tailwind CSS:</span> All layout, shadows, scrims, and transitions use built-in Tailwind utilities.</li>
                  <li><span className="text-white font-semibold">Typography (Recommended):</span> Load <code className="text-primary font-mono">Plus Jakarta Sans</code> in your HTML head for crisp display tracking matching the hero headline.</li>
                  <li><span className="text-white font-semibold">Transparent Hero & Portrait Media:</span> Use a background-free PNG/SVG for <code className="text-primary font-mono">heroImageUrl</code> and <span className="tabular-nums text-white font-medium">3:4</span> photos in <code className="text-primary font-mono">categories</code> and <code className="text-primary font-mono">showcaseCards</code>.</li>
                </ul>
              </div>

              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-2.5">
                <p className="text-xs font-semibold text-white">Interactive Customization Options</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Open the <button type="button" onClick={() => setLowerTab("customize")} className="text-primary font-semibold hover:underline">Customize</button> panel to tailor everything visually and update the generated code live:
                </p>
                <ul className="text-xs text-[#B5B5BD] space-y-2 leading-relaxed">
                  <li><span className="text-white font-semibold">Title Size & Navbar Height:</span> Tune <code className="text-primary font-mono">heroTitleSize</code> (<span className="tabular-nums text-white">52px–104px</span>) and <code className="text-primary font-mono">navbarHeight</code> (<span className="tabular-nums text-white">54px–82px</span>) to match your layout scale.</li>
                  <li><span className="text-white font-semibold">Custom Logo, CTA Badge & Hero Image:</span> Paste image URLs or upload local files for <code className="text-primary font-mono">logoUrl</code>, <code className="text-primary font-mono">ctaIconUrl</code>, and <code className="text-primary font-mono">heroImageUrl</code>.</li>
                  <li><span className="text-white font-semibold">CTA Hover Burst & Timing:</span> Recolor <code className="text-primary font-mono">ctaHoverColor</code>, <code className="text-primary font-mono">heroColor</code>, <code className="text-primary font-mono">pillColor</code>, and <code className="text-primary font-mono">hoverDelayMs</code> (<span className="tabular-nums text-white">60ms–350ms</span>).</li>
                </ul>
              </div>
            </div>
          </section>

          {/* SEO & GEO FAQ Section */}
          <section className="rounded-xl border border-border bg-card p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-400">
                Technical Q&A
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-300">
                Navbar & Hero Settings
              </h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-zinc-300">Website Brand Name</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} maxLength={20} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-zinc-300">
                  Hover Intent Delay <span className="text-primary ml-1 tabular-nums">{hoverDelayMs}ms</span>
                </Label>
                <Slider value={[hoverDelayMs]} onValueChange={([v]) => setHoverDelayMs(v)} min={60} max={350} step={10} />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-zinc-300">
                  Hero Title Size <span className="text-primary ml-1 tabular-nums">{heroTitleSize}px</span>
                </Label>
                <Slider value={[heroTitleSize]} onValueChange={([v]) => setHeroTitleSize(v)} min={52} max={104} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-zinc-300">
                  Navbar Height & Scale <span className="text-primary ml-1 tabular-nums">{navbarHeight}px</span>
                </Label>
                <Slider value={[navbarHeight]} onValueChange={([v]) => setNavbarHeight(v)} min={54} max={82} step={2} />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-zinc-300">Hero & Three-Line Button Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={heroColor}
                    onChange={(e) => setHeroColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input value={heroColor} onChange={(e) => setHeroColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-zinc-300">Active Pill Surface Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={pillColor}
                    onChange={(e) => setPillColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input value={pillColor} onChange={(e) => setPillColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-zinc-300">CTA Button Hover Color (Center Burst)</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={ctaHoverColor}
                    onChange={(e) => setCtaHoverColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input value={ctaHoverColor} onChange={(e) => setCtaHoverColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-zinc-300">Hero Headline (Line 1)</Label>
                <Input value={heroTitleLine1} onChange={(e) => setHeroTitleLine1(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-zinc-300">Hero Headline (Line 2)</Label>
                <Input value={heroTitleLine2} onChange={(e) => setHeroTitleLine2(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-zinc-300">Hero Subtitle</Label>
                <Input value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-zinc-300">Desktop CTA Label</Label>
                <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-zinc-300">Mobile CTA Label</Label>
                <Input value={mobileCtaLabel} onChange={(e) => setMobileCtaLabel(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>

            {/* Custom Brand Logo, CTA Icon & Main Hero Image Uploads/URLs */}
            <div className="border-t border-border pt-6 space-y-4">
              <div>
                <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-300">
                  Custom Brand Logo, CTA Badge & Main Hero Image
                </h4>
                <p className="text-xs text-zinc-300 mt-1">
                  Paste any transparent PNG/SVG image URL or upload an image file from your device.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Brand Logo */}
                <div className="rounded-lg border border-border bg-neutral-900/70 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-white font-medium">Brand Logo Image</Label>
                    {logoUrl && (
                      <button
                        type="button"
                        onClick={() => setLogoUrl("")}
                        className="text-[11px] text-zinc-300 hover:text-white inline-flex items-center gap-0.5"
                      >
                        <X className="h-3 w-3" /> Default
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={logoUrl.startsWith("data:") ? "Uploaded custom logo" : logoUrl}
                      onChange={(e) => setLogoUrl(e.target.value)}
                      placeholder="Paste logo URL..."
                      className="h-8 text-xs font-mono flex-1"
                    />
                    <input
                      ref={logoUploadRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e.target.files?.[0], setLogoUrl)}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => logoUploadRef.current?.click()}
                      className="h-8 px-2.5 text-xs gap-1 shrink-0"
                    >
                      <Upload className="h-3.5 w-3.5" /> Import
                    </Button>
                  </div>
                </div>

                {/* CTA Badge Icon (Next to Book a demo) */}
                <div className="rounded-lg border border-border bg-neutral-900/70 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-white font-medium">CTA Badge Icon ({ctaLabel})</Label>
                    {ctaIconUrl && (
                      <button
                        type="button"
                        onClick={() => setCtaIconUrl("")}
                        className="text-[11px] text-zinc-300 hover:text-white inline-flex items-center gap-0.5"
                      >
                        <X className="h-3 w-3" /> Default
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={ctaIconUrl.startsWith("data:") ? "Uploaded CTA icon" : ctaIconUrl}
                      onChange={(e) => setCtaIconUrl(e.target.value)}
                      placeholder="Paste badge URL..."
                      className="h-8 text-xs font-mono flex-1"
                    />
                    <input
                      ref={ctaUploadRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e.target.files?.[0], setCtaIconUrl)}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => ctaUploadRef.current?.click()}
                      className="h-8 px-2.5 text-xs gap-1 shrink-0"
                    >
                      <Upload className="h-3.5 w-3.5" /> Import
                    </Button>
                  </div>
                </div>

                {/* Main Hero Centerpiece Image */}
                <div className="rounded-lg border border-border bg-neutral-900/70 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-white font-medium">Main Hero Centerpiece Image</Label>
                    {heroImageUrl && (
                      <button
                        type="button"
                        onClick={() => setHeroImageUrl("")}
                        className="text-[11px] text-zinc-300 hover:text-white inline-flex items-center gap-0.5"
                      >
                        <X className="h-3 w-3" /> Default
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={heroImageUrl.startsWith("data:") ? "Uploaded hero image" : heroImageUrl}
                      onChange={(e) => setHeroImageUrl(e.target.value)}
                      placeholder="Paste transparent PNG/SVG URL..."
                      className="h-8 text-xs font-mono flex-1"
                    />
                    <input
                      ref={heroUploadRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e.target.files?.[0], setHeroImageUrl)}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => heroUploadRef.current?.click()}
                      className="h-8 px-2.5 text-xs gap-1 shrink-0"
                    >
                      <Upload className="h-3.5 w-3.5" /> Import
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Category & Showcase Title Quick Customizer */}
            <div className="border-t border-border pt-6 space-y-4">
              <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-300">
                Dropdown & Three-Line Card Labels
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {categories.map((cat, idx) => (
                  <div key={cat.id} className="rounded-lg border border-border bg-neutral-900/70 p-3 space-y-2">
                    <Label className="text-[11px] text-zinc-300">Dropdown {idx + 1}</Label>
                    <Input
                      value={cat.label}
                      onChange={(e) =>
                        setCategories((prev) =>
                          prev.map((c, i) =>
                            i === idx ? { ...c, label: e.target.value, cardTitle: e.target.value } : c
                          )
                        )
                      }
                      className="h-8 text-xs"
                    />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {showcaseCards.map((card, idx) => (
                  <div key={card.id} className="rounded-lg border border-border bg-neutral-900/70 p-3 space-y-2">
                    <Label className="text-[11px] text-zinc-300">3-Line Card {idx + 1} Title</Label>
                    <Input
                      value={card.title}
                      onChange={(e) =>
                        setShowcaseCards((prev) =>
                          prev.map((sc, i) => (i === idx ? { ...sc, title: e.target.value } : sc))
                        )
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

      {/* Props Reference Table (Always Visible) */}
      <div className="px-4 sm:px-6 md:px-8 pb-8">
        <PropsTable props={propsData} />
      </div>

      {/* Full Screen Preview Modal */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto"
          style={{ backgroundColor: heroColor }}
          role="dialog"
          aria-modal="true"
          aria-label="Full screen mega menu navbar preview"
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
          <div
            className={
              viewportMode === "mobile"
                ? "flex-1 flex items-center justify-center min-h-screen w-full p-4 sm:p-6 overflow-y-auto"
                : "flex-1 flex items-stretch justify-center min-h-screen w-full"
            }
          >
            <MegaMenuNavbar
              brandName={brandName}
              logoUrl={logoUrl}
              ctaIconUrl={ctaIconUrl}
              heroImageUrl={heroImageUrl}
              heroTitleLine1={heroTitleLine1}
              heroTitleLine2={heroTitleLine2}
              heroSubtitle={heroSubtitle}
              heroTitleSize={heroTitleSize}
              navbarHeight={navbarHeight}
              ctaLabel={ctaLabel}
              mobileCtaLabel={mobileCtaLabel}
              pricingLabel={pricingLabel}
              heroColor={heroColor}
              pillColor={pillColor}
              ctaHoverColor={ctaHoverColor}
              hoverDelayMs={hoverDelayMs}
              categories={categories}
              showcaseCards={showcaseCards}
              forceMobile={viewportMode === "mobile"}
              className={
                viewportMode === "mobile"
                  ? "w-full max-w-[390px] min-h-[844px] mx-auto rounded-[36px] border-[6px] border-neutral-800 shadow-2xl shrink-0"
                  : "w-full rounded-none min-h-screen"
              }
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MegaMenuNavbarPage;
