import { useState, useRef, useEffect, useCallback } from "react";
import studioWorkspaceImg from "@/assets/images/nav_studio_workspace_1796344895993.jpg";
import workflowsCollabImg from "@/assets/images/nav_workflows_collab_1796344895807.jpg";
import solutionsShootImg from "@/assets/images/nav_solutions_shoot_1796344897768.jpg";
import aiEngineDirectorImg from "@/assets/images/nav_ai_engine_director_1796344897092.jpg";
import showcaseTemplatesImg from "@/assets/images/nav_showcase_templates_1796344897350.jpg";
import showcaseAboutImg from "@/assets/images/nav_showcase_about_1796344897211.jpg";
import showcaseStudioImg from "@/assets/images/creators_ugc_studio_1796269195183.jpg";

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

export const DEFAULT_MEGA_MENU_CATEGORIES: MegaMenuCategory[] = [
  {
    id: "studio",
    label: "Studio",
    cardTitle: "Studio",
    cardImage: studioWorkspaceImg,
    cardAlt: "Creative director color grading in sunlit design studio",
    cardHref: "#studio",
    links: [
      { label: "Timeline editor", href: "#studio/timeline-editor" },
      { label: "Screen recorder", href: "#studio/screen-recorder" },
      { label: "Motion presets", href: "#studio/motion-presets" },
      { label: "Brand kits", href: "#studio/brand-kits" },
      { label: "4K cloud export", href: "#studio/4k-cloud-export" },
      { label: "View full workspace", href: "#studio/workspace" },
      { label: "Voiceover booth", href: "#studio/voiceover-booth" },
      { label: "Subtitle styling", href: "#studio/subtitle-styling" },
      { label: "Aspect ratio lock", href: "#studio/aspect-ratios" },
      { label: "Audio mastering", href: "#studio/audio-mastering" },
      { label: "Frame annotations", href: "#studio/annotations" },
    ],
  },
  {
    id: "workflows",
    label: "Workflows",
    cardTitle: "Workflows",
    cardImage: workflowsCollabImg,
    cardAlt: "Motion designers collaborating on launch storyboards at an oak table",
    cardHref: "#workflows",
    links: [
      { label: "Async review", href: "#workflows/async-review" },
      { label: "Version history", href: "#workflows/version-history" },
      { label: "Multi-track sync", href: "#workflows/multi-track-sync" },
      { label: "Approval gates", href: "#workflows/approval-gates" },
      { label: "Asset libraries", href: "#workflows/asset-libraries" },
      { label: "Explore all flows", href: "#workflows/all" },
      { label: "Figma import", href: "#workflows/figma-import" },
      { label: "Batch rendering", href: "#workflows/batch-rendering" },
      { label: "Team permissions", href: "#workflows/permissions" },
      { label: "Client portals", href: "#workflows/client-portals" },
      { label: "Webhook triggers", href: "#workflows/webhooks" },
    ],
  },
  {
    id: "solutions",
    label: "Solutions",
    cardTitle: "Solutions",
    cardImage: solutionsShootImg,
    cardAlt: "Cinematographer framing commercial launch footage in studio",
    cardHref: "#solutions",
    links: [
      { label: "SaaS launches", href: "#solutions/saas-launches" },
      { label: "Creative agencies", href: "#solutions/creative-agencies" },
      { label: "Product marketing", href: "#solutions/product-marketing" },
      { label: "Creator studios", href: "#solutions/creator-studios" },
      { label: "Social ad variants", href: "#solutions/social-ad-variants" },
      { label: "See customer stories", href: "#solutions/stories" },
      { label: "Founder explainers", href: "#solutions/founder-explainers" },
      { label: "Onboarding walkthroughs", href: "#solutions/onboarding" },
      { label: "App Store previews", href: "#solutions/app-store-previews" },
      { label: "Investor updates", href: "#solutions/investor-updates" },
      { label: "Enterprise media", href: "#solutions/enterprise" },
    ],
  },
  {
    id: "ai-engine",
    label: "AI Engine",
    cardTitle: "AI Engine",
    cardImage: aiEngineDirectorImg,
    cardAlt: "Creative strategist reviewing storyboards beside sunlit loft windows",
    cardHref: "#ai-engine",
    links: [
      { label: "Auto-pacing", href: "#ai-engine/auto-pacing" },
      { label: "Smart cursor zoom", href: "#ai-engine/smart-cursor-zoom" },
      { label: "Scene retiming", href: "#ai-engine/scene-retiming" },
      { label: "Silence removal", href: "#ai-engine/silence-removal" },
      { label: "Hook generation", href: "#ai-engine/hook-generation" },
      { label: "See all capabilities", href: "#ai-engine/all" },
      { label: "Multilingual dubs", href: "#ai-engine/multilingual-dubs" },
      { label: "B-roll matching", href: "#ai-engine/broll-matching" },
      { label: "Eye-contact polish", href: "#ai-engine/eye-contact" },
      { label: "Motion keyframes", href: "#ai-engine/motion-keyframes" },
      { label: "Prompt to cut", href: "#ai-engine/prompt-to-cut" },
    ],
  },
];

export const DEFAULT_SHOWCASE_CARDS: ShowcaseCardItem[] = [
  {
    id: "templates",
    title: "Templates",
    image: showcaseTemplatesImg,
    alt: "Creative producer smiling with studio templates on laptop",
    href: "#templates",
  },
  {
    id: "about",
    title: "About Us",
    image: showcaseAboutImg,
    alt: "Creative studio team in conversation around wooden desk",
    href: "#about",
  },
  {
    id: "showcase",
    title: "Showcase",
    image: showcaseStudioImg,
    alt: "Creator recording launch video inside modern sunlit studio",
    href: "#showcase",
  },
];

const ChevronIcon = ({ rotated }: { rotated?: boolean }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="#171C14"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`w-3.5 h-3.5 transition-transform duration-200 ${rotated ? "rotate-180" : "rotate-0"}`}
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
    {/* Motion sparkles & floating geometric accents (zero background fill) */}
    <path d="M98 76L104 62L110 76L124 82L110 88L104 102L98 88L84 82L98 76Z" fill="#FDE047" />
    <path d="M604 54L609 42L614 54L626 59L614 64L609 76L604 64L592 59L604 54Z" fill="#FFFFFF" />
    <circle cx="152" cy="48" r="5" fill="#171C14" />
    <circle cx="574" cy="112" r="5.5" fill="#FF6B57" />
    <path d="M510 38C520 28 534 29 542 39C550 49 564 49 573 38" stroke="#FDE047" strokeWidth="5.5" strokeLinecap="round" />

    {/* Floating Cinema Camera Unit (Left Overlapping Canvas) */}
    <g transform="rotate(-7 170 156)">
      {/* Top film spool & handle */}
      <circle cx="145" cy="96" r="22" fill="#171C14" />
      <circle cx="145" cy="96" r="9" fill="#FDE047" />
      <circle cx="195" cy="90" r="26" fill="#171C14" />
      <circle cx="195" cy="90" r="11" fill="#3B82F6" />
      {/* Camera body */}
      <rect x="108" y="114" width="128" height="84" rx="18" fill="#1E293B" stroke="#171C14" strokeWidth="3.5" />
      <rect x="124" y="128" width="56" height="36" rx="8" fill="#38BDF8" />
      <path d="M144 139L161 146L144 153V139Z" fill="#0F172A" />
      {/* Recording status badge inside camera */}
      <circle cx="198" cy="136" r="5" fill="#FB7185" />
      <rect x="190" y="150" width="28" height="7" rx="3.5" fill="#94A3B8" />
      <rect x="124" y="173" width="96" height="8" rx="4" fill="#334155" />
      {/* Protruding optical matte-box lens */}
      <path d="M236 130L280 116V196L236 182V130Z" fill="#0F172A" stroke="#171C14" strokeWidth="3.5" strokeLinejoin="round" />
      <ellipse cx="280" cy="156" rx="10" ry="38" fill="#3B82F6" stroke="#171C14" strokeWidth="3" />
      <ellipse cx="280" cy="156" rx="5" ry="20" fill="#93C5FD" />
    </g>

    {/* Main Transparent-Edge Studio Timeline Editor Card */}
    <g>
      <rect x="242" y="54" width="320" height="196" rx="22" fill="#FFFFFF" stroke="#171C14" strokeWidth="3.5" />
      {/* Window top bar */}
      <circle cx="268" cy="76" r="5" fill="#FF6B57" />
      <circle cx="286" cy="76" r="5" fill="#FACC15" />
      <circle cx="304" cy="76" r="5" fill="#4ADE80" />
      <rect x="396" y="69" width="144" height="14" rx="7" fill="#F2F0E3" />

      {/* Video preview viewport */}
      <rect x="262" y="96" width="280" height="90" rx="14" fill="#171C14" />
      {/* Animated preview graphic inside canvas */}
      <rect x="282" y="112" width="110" height="58" rx="10" fill="#3B82F6" />
      <circle cx="316" cy="136" r="14" fill="#FDE047" />
      <path d="M294 166C305 148 335 148 348 166" fill="#FF6B57" />
      <rect x="406" y="112" width="116" height="14" rx="6" fill="#334155" />
      <rect x="406" y="133" width="84" height="10" rx="5" fill="#475569" />
      <rect x="406" y="151" width="64" height="18" rx="9" fill="#82CC44" />

      {/* Play button overlay */}
      <circle cx="402" cy="141" r="20" fill="#FFFFFF" />
      <path d="M397 132L412 141L397 150V132Z" fill="#171C14" />

      {/* Multi-track timeline tracks */}
      <rect x="262" y="198" width="96" height="16" rx="6" fill="#FF6B57" />
      <rect x="364" y="198" width="124" height="16" rx="6" fill="#3B82F6" />
      <rect x="494" y="198" width="48" height="16" rx="6" fill="#FACC15" />

      <rect x="262" y="220" width="68" height="14" rx="6" fill="#C4B5FD" />
      <rect x="336" y="220" width="142" height="14" rx="6" fill="#86EFAC" />
      <rect x="484" y="220" width="58" height="14" rx="6" fill="#FDBA74" />

      {/* Scrubber playhead needle */}
      <line x1="382" y1="192" x2="382" y2="244" stroke="#171C14" strokeWidth="3" strokeLinecap="round" />
      <path d="M374 190H390L382 199L374 190Z" fill="#171C14" />
    </g>

    {/* Floating Bezier Motion Keyframe & Voiceover Pill (Right Overlapping Canvas) */}
    <g transform="rotate(6 575 152)">
      <rect x="506" y="118" width="136" height="88" rx="18" fill="#FFFBEB" stroke="#171C14" strokeWidth="3.5" />
      {/* Audio / waveform bars */}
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

    {/* Floating Keyframe Curve Badge (Bottom Left) */}
    <g transform="rotate(-4 176 230)">
      <rect x="132" y="206" width="140" height="48" rx="14" fill="#FFFFFF" stroke="#171C14" strokeWidth="3" />
      <path d="M150 238C174 238 176 218 202 218" stroke="#3B82F6" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="150" cy="238" r="5" fill="#171C14" />
      <circle cx="202" cy="218" r="5" fill="#FF6B57" />
      <rect x="218" y="224" width="38" height="10" rx="5" fill="#FDE047" />
    </g>
  </svg>
);

const MegaMenuNavbar = ({
  brandName = "FrameLoop",
  logoUrl = "",
  ctaIconUrl = "",
  heroImageUrl = "",
  heroTitleLine1 = "Ship studio videos",
  heroTitleLine2 = "in minutes",
  heroSubtitle = "One creative OS for modern teams",
  heroTitleSize = 84,
  navbarHeight = 56,
  ctaLabel = "Book a demo",
  mobileCtaLabel = "Get demo",
  pricingLabel = "Pricing",
  heroColor = "#82CC44",
  pillColor = "#F2F0E3",
  ctaHoverColor = "#2589F5",
  hoverDelayMs = 140,
  categories = DEFAULT_MEGA_MENU_CATEGORIES,
  showcaseCards = DEFAULT_SHOWCASE_CARDS,
  forceMobile = false,
  onNavigate,
  className = "",
}: MegaMenuNavbarProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mobileDrawerScrollRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [containerWidth, setContainerWidth] = useState<number>(1200);
  const [activePanel, setActivePanel] = useState<string>("none");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileId, setExpandedMobileId] = useState<string | null>(categories[0]?.id ?? null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [mobileScrollThumb, setMobileScrollThumb] = useState({
    visible: false,
    topPct: 0,
    heightPct: 32,
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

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
      setMobileScrollThumb((prev) => ({ ...prev, visible: false, topPct: 0 }));
      if (mobileDrawerScrollRef.current) {
        mobileDrawerScrollRef.current.scrollTop = 0;
      }
    }
  }, [mobileMenuOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const isMobile = forceMobile || containerWidth < 768;

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openPanel = useCallback(
    (panelId: string) => {
      clearCloseTimer();
      setActivePanel(panelId);
    },
    [clearCloseTimer]
  );

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setActivePanel("none");
    }, hoverDelayMs);
  }, [clearCloseTimer, hoverDelayMs]);

  const handleAction = useCallback(
    (label: string, href: string) => {
      onNavigate?.(label, href);
      setActivePanel("none");
      setMobileMenuOpen(false);
    },
    [onNavigate]
  );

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

  const activeLeftCols = activeCategory
    ? activeCategory.links.slice(0, Math.ceil(activeCategory.links.length / 2))
    : [];
  const activeRightCols = activeCategory
    ? activeCategory.links.slice(Math.ceil(activeCategory.links.length / 2))
    : [];

  const minTitleSize = Math.max(36, Math.round(heroTitleSize * 0.54));
  const brandTextSize = Math.round(17 + ((navbarHeight - 54) / 28) * 4);
  const navItemTextSize = Math.round(14 + ((navbarHeight - 54) / 28) * 1.5);
  const triggerDiameter = Math.max(34, Math.min(46, Math.round(navbarHeight * 0.66)));
  const mobileBarHeight = Math.max(50, Math.min(68, navbarHeight));

  return (
    <section
      ref={containerRef}
      style={{
        backgroundColor: heroColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative w-full overflow-hidden rounded-2xl transition-colors duration-300 ${
        isMobile ? "min-h-[844px]" : "min-h-[600px] md:min-h-[640px]"
      } flex flex-col ${className}`}
    >
      {/* Top Navigation Layer */}
      <header className="relative z-30 w-full max-w-[1220px] mx-auto px-3.5 sm:px-6 pt-3.5 sm:pt-5">
        {isMobile ? (
          /* Mobile Header: Logo + Brand Name + CTA Button + Three-Line Hero-Colored Button */
          <div className="relative">
            <div
              style={{ minHeight: `${mobileBarHeight}px` }}
              className="bg-white rounded-[14px] px-3.5 py-2 flex items-center justify-between gap-2 shadow-[0_8px_28px_rgba(0,0,0,0.08)]"
            >
              <button
                type="button"
                onClick={() => handleAction(brandName, "#home")}
                className="flex items-center gap-2 min-w-0 text-left text-[#171C14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171C14] rounded-lg"
              >
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={`${brandName} logo`}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 object-contain rounded shrink-0"
                  />
                ) : (
                  <BrandMark color={heroColor} />
                )}
                <span className="text-[16px] font-bold tracking-tight text-[#171C14] truncate whitespace-nowrap">
                  {brandName}
                </span>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleAction(mobileCtaLabel, "#demo")}
                  className="px-3 py-2 rounded-[10px] bg-[#171C14] text-white text-xs font-semibold hover:bg-[#2a3325] transition-colors whitespace-nowrap shrink-0"
                >
                  {mobileCtaLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  aria-expanded={mobileMenuOpen}
                  aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                  style={{ backgroundColor: mobileMenuOpen ? pillColor : heroColor }}
                  className="w-10 h-10 rounded-full text-[#171C14] flex items-center justify-center shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171C14]"
                >
                  {mobileMenuOpen ? <ChevronIcon rotated /> : <ThreeLinesGlyph />}
                </button>
              </div>
            </div>

            {/* Mobile Drawer Stack: Card 1 (Menu) + Card 2 (Floating Book a Demo Card) */}
            <div
              className={`absolute left-0 right-0 top-[calc(100%+10px)] z-40 origin-top flex flex-col gap-2.5 ${
                reducedMotion ? "transition-opacity duration-150" : "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
              } ${
                mobileMenuOpen
                  ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
                  : "opacity-0 -translate-y-2 scale-[0.985] pointer-events-none"
              }`}
            >
              {/* Card 1: Accordion Links + Explore Cards */}
              <div className="relative bg-white rounded-[16px] shadow-[0_20px_48px_rgba(0,0,0,0.16)] overflow-hidden">
                {/* Subtle inner scroll indicator shown inside Card 1 only when swiping down */}
                <div
                  aria-hidden="true"
                  className={`absolute right-1.5 top-3 bottom-3 w-[3px] pointer-events-none transition-opacity duration-200 ${
                    mobileScrollThumb.visible ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <div
                    style={{
                      top: `${mobileScrollThumb.topPct}%`,
                      height: `${mobileScrollThumb.heightPct}%`,
                      backgroundColor: heroColor,
                      opacity: 0.42,
                    }}
                    className="absolute inset-x-0 rounded-full transition-[top,height] duration-75"
                  />
                </div>

                <div
                  ref={mobileDrawerScrollRef}
                  onScroll={handleMobileDrawerScroll}
                  className="max-h-[385px] overflow-y-auto no-scrollbar p-4 pr-5"
                >
                  <nav aria-label="Mobile Navigation" className="space-y-1">
                    {categories.map((cat) => {
                      const isExpanded = expandedMobileId === cat.id;
                      return (
                        <div key={cat.id} className="border-b border-black/[0.06] last:border-b-0">
                          <button
                            type="button"
                            onClick={() => setExpandedMobileId(isExpanded ? null : cat.id)}
                            aria-expanded={isExpanded}
                            className="w-full flex items-center justify-between py-2.5 px-2 text-sm font-semibold text-[#171C14] rounded-lg hover:bg-black/[0.03] transition-colors"
                          >
                            <span>{cat.label}</span>
                            <ChevronIcon rotated={isExpanded} />
                          </button>
                          {isExpanded && (
                            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pb-3 pl-2 pr-1">
                              {cat.links.slice(0, 8).map((item) => (
                                <button
                                  key={item.label}
                                  type="button"
                                  onClick={() => handleAction(`${cat.label} → ${item.label}`, item.href)}
                                  className="text-left text-xs text-[#171C14]/80 hover:text-[#171C14] py-1 truncate"
                                >
                                  {item.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => handleAction(pricingLabel, "#pricing")}
                      className="w-full flex items-center justify-between py-2.5 px-2 text-sm font-semibold text-[#171C14] rounded-lg hover:bg-black/[0.03] transition-colors"
                    >
                      <span>{pricingLabel}</span>
                    </button>
                  </nav>

                  <div className="mt-3 pt-3 border-t border-black/[0.06]">
                    <p className="text-[11px] font-semibold text-[#171C14]/60 mb-2 px-1">Explore</p>
                    <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                      {showcaseCards.map((card) => (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => handleAction(card.title, card.href)}
                          className="group relative w-[142px] shrink-0 aspect-[3/4] rounded-[12px] overflow-hidden bg-[#1D2419] text-left"
                        >
                          <img
                            src={card.image}
                            alt={card.alt}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                          <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white truncate">{card.title}</span>
                            <span className="w-6 h-6 rounded-full bg-white text-[#171C14] flex items-center justify-center shrink-0">
                              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3" aria-hidden="true">
                                <path d="M6 3.5L10.5 8 6 12.5" />
                              </svg>
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Detached Floating Book a Demo Card with Badge Image */}
              <button
                type="button"
                onClick={() => handleAction(ctaLabel, "#book-demo")}
                className="group relative overflow-hidden w-full h-[56px] bg-white rounded-[14px] px-4 flex items-center justify-between shadow-[0_14px_34px_rgba(0,0,0,0.14)] text-[#171C14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171C14]"
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: ctaHoverColor }}
                  className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] aspect-square rounded-full scale-0 group-hover:scale-100 ${
                    reducedMotion ? "transition-none" : "transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  }`}
                />
                <span className="relative z-10 text-[15px] font-medium text-[#171C14] group-hover:text-white transition-colors duration-200">
                  {ctaLabel}
                </span>
                <span className="relative z-10 shrink-0">
                  {ctaIconUrl ? (
                    <img
                      src={ctaIconUrl}
                      alt={`${ctaLabel} badge`}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <StudioMascotBadge />
                  )}
                </span>
              </button>
            </div>
          </div>
        ) : (
          /* Desktop Split Floating Navbar + Detached Mega-Menu Container */
          <div className="flex items-stretch gap-3.5 relative">
            {/* Left Wide Bar + Detached Dropdown Card */}
            <div
              className="flex-1 min-w-0 relative"
              onMouseLeave={scheduleClose}
            >
              <nav
                aria-label="Primary Navigation"
                style={{ height: `${navbarHeight}px` }}
                className="bg-white rounded-[14px] px-5 lg:px-6 flex items-center justify-between gap-4 shadow-[0_6px_24px_rgba(0,0,0,0.05)]"
              >
                {/* Zone 1: Brand Mark + Name */}
                <button
                  type="button"
                  onClick={() => handleAction(brandName, "#home")}
                  onMouseEnter={scheduleClose}
                  className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-[#171C14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171C14] rounded-lg pr-1"
                >
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt={`${brandName} logo`}
                      referrerPolicy="no-referrer"
                      className="w-9 h-8 object-contain rounded shrink-0"
                    />
                  ) : (
                    <BrandMark color={heroColor} />
                  )}
                  <span
                    style={{ fontSize: `${brandTextSize}px` }}
                    className="font-bold tracking-[-0.02em] text-[#171C14] whitespace-nowrap"
                  >
                    {brandName}
                  </span>
                </button>

                {/* Zone 2: Single-Line Navigation Links */}
                <div className="flex items-center gap-1 lg:gap-2 min-w-0">
                  {categories.map((cat) => {
                    const isActive = activePanel === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onMouseEnter={() => openPanel(cat.id)}
                        onFocus={() => openPanel(cat.id)}
                        onClick={() => setActivePanel((prev) => (prev === cat.id ? "none" : cat.id))}
                        aria-expanded={isActive}
                        style={{
                          backgroundColor: isActive ? pillColor : "transparent",
                          fontSize: `${navItemTextSize}px`,
                        }}
                        className="inline-flex items-center gap-1.5 px-3 lg:px-3.5 py-2 rounded-full font-medium text-[#171C14] transition-colors duration-150 whitespace-nowrap shrink-0 hover:bg-black/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171C14]"
                      >
                        <span>{cat.label}</span>
                        <ChevronIcon rotated={isActive} />
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onMouseEnter={scheduleClose}
                    onClick={() => handleAction(pricingLabel, "#pricing")}
                    style={{ fontSize: `${navItemTextSize}px` }}
                    className="px-3 lg:px-3.5 py-2 rounded-full font-medium text-[#171C14] hover:bg-black/[0.04] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171C14]"
                  >
                    {pricingLabel}
                  </button>
                </div>

                {/* Circular Three-Line Trigger (Hero Color -> Warm Cream + Sharp Black Arrow on Hover/Active) */}
                <button
                  type="button"
                  onMouseEnter={() => openPanel("showcase")}
                  onFocus={() => openPanel("showcase")}
                  onClick={() => setActivePanel((prev) => (prev === "showcase" ? "none" : "showcase"))}
                  aria-expanded={isShowcaseOpen}
                  aria-label="Open studio showcase menu"
                  style={{
                    backgroundColor: isShowcaseOpen ? pillColor : heroColor,
                    width: `${triggerDiameter}px`,
                    height: `${triggerDiameter}px`,
                  }}
                  className="rounded-full text-[#171C14] flex items-center justify-center shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171C14]"
                >
                  {isShowcaseOpen ? <ChevronIcon rotated /> : <ThreeLinesGlyph />}
                </button>
              </nav>

              {/* Detached Mega-Menu Card (Matches Left Bar Width Exactly) */}
              <div
                onMouseEnter={clearCloseTimer}
                onMouseLeave={scheduleClose}
                className={`absolute left-0 right-0 top-[calc(100%+10px)] z-40 origin-top ${
                  reducedMotion ? "transition-opacity duration-150" : "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
                } ${
                  isMegaOpen
                    ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
                    : "opacity-0 -translate-y-2 scale-[0.985] pointer-events-none"
                }`}
              >
                {activeCategory && (
                  <div className="bg-white rounded-[16px] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.14)] grid grid-cols-[230px_1fr] lg:grid-cols-[265px_1fr] gap-7 lg:gap-9 items-stretch">
                    <button
                      type="button"
                      onClick={() => handleAction(activeCategory.cardTitle, activeCategory.cardHref)}
                      className="group relative rounded-[12px] overflow-hidden aspect-[3/4] bg-[#1D2419] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171C14]"
                    >
                      <img
                        src={activeCategory.cardImage}
                        alt={activeCategory.cardAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                      <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between gap-2">
                        <span className="text-[18px] font-medium text-white tracking-tight">
                          {activeCategory.cardTitle}
                        </span>
                        <ArrowRightCircle />
                      </div>
                    </button>

                    <div className="grid grid-cols-2 gap-x-6 gap-y-2 content-start py-2.5 pr-4">
                      <div className="flex flex-col gap-1.5">
                        {activeLeftCols.map((link) => (
                          <button
                            key={link.label}
                            type="button"
                            onClick={() => handleAction(`${activeCategory.label} → ${link.label}`, link.href)}
                            className="text-left py-1.5 px-2 -ml-2 rounded-lg text-[15px] text-[#171C14] hover:bg-[#F2F0E3]/70 transition-colors whitespace-nowrap truncate"
                          >
                            {link.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {activeRightCols.map((link) => (
                          <button
                            key={link.label}
                            type="button"
                            onClick={() => handleAction(`${activeCategory.label} → ${link.label}`, link.href)}
                            className="text-left py-1.5 px-2 -ml-2 rounded-lg text-[15px] text-[#171C14] hover:bg-[#F2F0E3]/70 transition-colors whitespace-nowrap truncate"
                          >
                            {link.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {isShowcaseOpen && (
                  <div className="bg-white rounded-[16px] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.14)] grid grid-cols-3 gap-3.5">
                    {showcaseCards.map((card) => (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handleAction(card.title, card.href)}
                        className="group relative rounded-[12px] overflow-hidden aspect-[3/4] bg-[#1D2419] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171C14]"
                      >
                        <img
                          src={card.image}
                          alt={card.alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                        <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between gap-2">
                          <span className="text-[17px] font-medium text-white tracking-tight">
                            {card.title}
                          </span>
                          <ArrowRightCircle />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Detached CTA Card with Center-Out Circular Hover Burst */}
            <button
              type="button"
              onMouseEnter={scheduleClose}
              onClick={() => handleAction(ctaLabel, "#book-demo")}
              style={{ height: `${navbarHeight}px` }}
              className="group relative overflow-hidden bg-white rounded-[14px] px-4 pl-5 flex items-center gap-3 shadow-[0_6px_24px_rgba(0,0,0,0.05)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.1)] transition-shadow duration-200 shrink-0 whitespace-nowrap text-[#171C14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171C14]"
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: ctaHoverColor }}
                className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[160%] aspect-square rounded-full scale-0 group-hover:scale-100 ${
                  reducedMotion ? "transition-none" : "transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                }`}
              />
              <span
                style={{ fontSize: `${navItemTextSize}px` }}
                className="relative z-10 font-medium text-[#171C14] group-hover:text-white transition-colors duration-200"
              >
                {ctaLabel}
              </span>
              <span className="relative z-10 shrink-0">
                {ctaIconUrl ? (
                  <img
                    src={ctaIconUrl}
                    alt={`${ctaLabel} badge`}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <StudioMascotBadge />
                )}
              </span>
            </button>
          </div>
        )}
      </header>

      {/* Hero Typography + Transparent Background Studio UI & Camera Scene (Balanced Spacing) */}
      <div
        className={`relative z-10 flex-1 flex flex-col items-center justify-center text-center ${
          isMobile ? "pt-6 pb-10 px-4" : "pt-6 sm:pt-8 pb-6 sm:pb-8 px-4"
        }`}
      >
        <div className="max-w-[880px] mx-auto">
          <h1
            style={{
              fontSize: isMobile
                ? `${Math.max(38, Math.round(heroTitleSize * 0.54))}px`
                : `clamp(${minTitleSize}px, 6.6vw, ${heroTitleSize}px)`,
            }}
            className="font-bold leading-[0.95] tracking-[-0.04em] text-[#1C2119] [text-wrap:balance]"
          >
            {heroTitleLine1}
            {heroTitleLine2 && (
              <>
                <br />
                {heroTitleLine2}
              </>
            )}
          </h1>
          <p
            className={`${
              isMobile ? "mt-5 text-[17px]" : "mt-4 sm:mt-5 text-[18px] sm:text-[22px]"
            } font-medium text-[#1C2119] tracking-[-0.01em]`}
          >
            {heroSubtitle}
          </p>
        </div>

        <div className={`w-full ${isMobile ? "mt-5 flex items-center justify-center" : "mt-4 sm:mt-5"}`}>
          {heroImageUrl ? (
            <img
              src={heroImageUrl}
              alt={`${brandName} hero showcase`}
              referrerPolicy="no-referrer"
              className={`w-auto max-w-full ${
                isMobile ? "max-h-[280px]" : "max-h-[250px] sm:max-h-[295px]"
              } mx-auto object-contain block`}
            />
          ) : (
            <HeroCreativeStudioScene />
          )}
        </div>
      </div>
    </section>
  );
};

export default MegaMenuNavbar;
