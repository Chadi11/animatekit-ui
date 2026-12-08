import { useState, useRef, useEffect, useId, useCallback } from "react";
import { Home, ArrowRight, Sparkles, Film, Menu, X } from "lucide-react";

export interface LiquidMetaballLinkItem {
  label: string;
  href: string;
  hasHomeIcon?: boolean;
}

export interface LiquidMetaballNavProps {
  brandName?: string;
  logoUrl?: string;
  logoSize?: number;
  ctaLabel?: string;
  heroTitle?: string;
  heroDescription?: string;
  promptPlaceholder?: string;
  generateButtonLabel?: string;
  canvasColor?: string;
  barColor?: string;
  accentColor?: string;
  accentInkColor?: string;
  links?: LiquidMetaballLinkItem[];
  includeHero?: boolean;
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  onGeneratePrompt?: (prompt: string, aspect: "16:9" | "9:16") => void;
  className?: string;
}

export const DEFAULT_METABALL_LINKS: LiquidMetaballLinkItem[] = [
  { label: "Home", href: "#home", hasHomeIcon: true },
  { label: "Studio", href: "#studio" },
  { label: "Templates", href: "#templates" },
  { label: "Showcase", href: "#showcase" },
  { label: "Pricing", href: "#pricing" },
];

const PROMPT_PRESETS = [
  "Slow dolly push through a misty cedar forest at dawn, warm golden sunbeams",
  "Macro studio tracking shot over brushed amber glass catching soft side light",
  "Tracking aerial glide above rain-slicked cobblestones reflecting streetlamps",
];

const SpiralApertureEmblem = ({
  color = "#FFFFFF",
  size = 38,
}: {
  color?: string;
  size?: number;
}) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    style={{ width: `${size}px`, height: `${size}px` }}
    className="shrink-0 block"
    aria-hidden="true"
  >
    <path
      d="M14 4.2C17.4 4.2 20.1 6.3 20.8 9.2M23.8 14C23.8 17.4 21.7 20.1 18.8 20.8M14 23.8C10.6 23.8 7.9 21.7 7.2 18.8M4.2 14C4.2 10.6 6.3 7.9 9.2 7.2"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M16.9 7.8C18.8 8.9 19.7 11 19.3 13M20.2 16.9C19.1 18.8 17 19.7 15 19.3M11.1 20.2C9.2 19.1 8.3 17 8.7 15M7.8 11.1C8.9 9.2 11 8.3 13 8.7"
      stroke={color}
      strokeWidth="2.0"
      strokeLinecap="round"
    />
    <circle cx="14" cy="14" r="2.1" fill={color} />
  </svg>
);

export const LiquidMetaballNav = ({
  brandName = "FrameFlow",
  logoUrl = "",
  logoSize = 38,
  ctaLabel = "Start creating",
  heroTitle = "Direct cinema from a single prompt.",
  heroDescription = "Turn concise script ideas into smooth AI video sequences with camera choreography, temporal lighting continuity, and instant storyboard previews.",
  promptPlaceholder = "Describe your scene, camera move, and lighting...",
  generateButtonLabel = "Generate clip",
  canvasColor = "#F4F0EC",
  barColor = "#1A1918",
  accentColor = "#FF9E00",
  accentInkColor = "#1A1411",
  links = DEFAULT_METABALL_LINKS,
  includeHero = true,
  forceMobile = false,
  onNavigate,
  onGeneratePrompt,
  className = "",
}: LiquidMetaballNavProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  const gooFilterId = `lmn-goo-${uid}`;

  const [containerWidth, setContainerWidth] = useState(1120);
  const [activeIndex, setActiveIndex] = useState(0);
  const [desktopExpanded, setDesktopExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [spinTurns, setSpinTurns] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [promptText, setPromptText] = useState(PROMPT_PRESETS[0]);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">("16:9");
  const [renderedScene, setRenderedScene] = useState({
    prompt: PROMPT_PRESETS[0],
    aspect: "16:9" as "16:9" | "9:16",
    presetIdx: 0,
  });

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
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setContainerWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isMobile = forceMobile || containerWidth < 768;

  // Desktop opening choreography: expands horizontally while logo makes a crisp in-place -360° right-to-left spin
  useEffect(() => {
    if (isMobile) {
      setDesktopExpanded(false);
      return;
    }
    setMobileMenuOpen(false);
    if (reducedMotion) {
      setDesktopExpanded(true);
      return;
    }
    setDesktopExpanded(false);
    const t = window.setTimeout(() => {
      setDesktopExpanded(true);
      setSpinTurns((prev) => prev + 1);
    }, 340);
    return () => window.clearTimeout(t);
  }, [isMobile, reducedMotion]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const handleLinkClick = useCallback(
    (idx: number, item: LiquidMetaballLinkItem) => {
      setActiveIndex(idx);
      setMobileMenuOpen(false);
      onNavigate?.(item.label, item.href);
    },
    [onNavigate]
  );

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = promptText.trim() || PROMPT_PRESETS[0];
    setRenderedScene((prev) => ({
      prompt: clean,
      aspect: aspectRatio,
      presetIdx: (prev.presetIdx + 1) % 3,
    }));
    onGeneratePrompt?.(clean, aspectRatio);
  };

  // Shared geometry tokens keeping Layer 1 goo silhouette and Layer 2 foreground locked together across mobile & desktop
  const podSizePx = isMobile ? 46 : 52;
  const arrowSizePx = podSizePx - 10; // 36px mobile / 42px desktop
  const clampedLogoSize = Math.max(20, Math.min(isMobile ? podSizePx - 8 : 44, logoSize));
  const navPadX = isMobile ? 4 : 6;

  const showFullLinks = !isMobile && desktopExpanded;
  const centerPodWidth = isMobile ? "46px" : desktopExpanded ? "448px" : "52px";
  const neckClass = isMobile
    ? "w-[18px] h-[18px] -mx-[5px] shrink-0"
    : "w-[22px] h-[20px] -mx-[7px] shrink-0";
  const spacerClass = isMobile
    ? "w-[18px] -mx-[5px] shrink-0"
    : "w-[22px] -mx-[7px] shrink-0";

  // Centered 360° counter-clockwise spin (sweeps right-to-left around 50% 50% fixed boundary)
  const logoRotationDeg = reducedMotion ? 0 : spinTurns * -360;

  const metaballHeader = (
    <div className="relative z-40 w-full flex flex-col items-center">
      {/* Unclipped SVG Goo Filter: generous bounds prevent horizontal shelves or jagged steps */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter
            id={gooFilterId}
            x="-25%"
            y="-120%"
            width="150%"
            height="340%"
            filterUnits="objectBoundingBox"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="6.5" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
            />
          </filter>
        </defs>
      </svg>

      {/* Dual-Layer Metaball Assembly */}
      <div className="relative inline-flex items-center justify-center max-w-full">
        {/* Layer 1: Padded SVG-Filtered Silhouette (solid barColor, zero atop corner clipping) */}
        <div
          aria-hidden="true"
          style={{
            filter: `url(#${gooFilterId})`,
            transform: "translateZ(0)",
          }}
          className="flex items-center py-6 -my-6 px-5 -mx-5 pointer-events-none select-none will-change-transform"
        >
          {/* Pod 1 Silhouette */}
          <div
            style={{
              width: `${podSizePx}px`,
              height: `${podSizePx}px`,
              backgroundColor: barColor,
            }}
            className="rounded-full shrink-0"
          />

          {/* Curved Bridge 1 */}
          <div style={{ backgroundColor: barColor }} className={neckClass} />

          {/* Pod 2 Silhouette */}
          <div
            style={{
              width: centerPodWidth,
              height: `${podSizePx}px`,
              backgroundColor: barColor,
              transition: reducedMotion
                ? "none"
                : "width 640ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="rounded-full shrink-0 will-change-[width]"
          />

          {/* Curved Bridge 2 */}
          <div style={{ backgroundColor: barColor }} className={neckClass} />

          {/* Pod 3 Silhouette: Auto-sized identically around {ctaLabel} + arrow slot so rim never clips on mobile */}
          <div
            style={{
              height: `${podSizePx}px`,
              backgroundColor: barColor,
            }}
            className="rounded-full shrink-0 p-[5px] flex items-center gap-[5px]"
          >
            <span className="h-full px-3.5 text-[12px] sm:text-[13px] font-semibold tracking-[-0.01em] whitespace-nowrap invisible select-none">
              {ctaLabel}
            </span>
            <span
              style={{
                width: `${arrowSizePx}px`,
                height: `${arrowSizePx}px`,
              }}
              className="rounded-full shrink-0"
            />
          </div>
        </div>

        {/* Layer 2: Crisp Interactive Foreground aligned 1:1 over Layer 1 pods */}
        <div className="absolute inset-0 z-10 flex items-center">
          {/* Pod 1 Logo Button: dead-center 50% 50% pivot with smooth -360° right-to-left rotation */}
          <button
            type="button"
            onClick={() => {
              if (!reducedMotion) setSpinTurns((t) => t + 1);
              onNavigate?.(brandName, "#top");
            }}
            onMouseEnter={() => {
              if (!reducedMotion) setSpinTurns((t) => t + 1);
            }}
            onFocus={() => {
              if (!reducedMotion) setSpinTurns((t) => t + 1);
            }}
            aria-label={brandName}
            style={{
              width: `${podSizePx}px`,
              height: `${podSizePx}px`,
            }}
            className="rounded-full shrink-0 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30"
          >
            <span
              style={{
                transformOrigin: "50% 50%",
                transform: `rotate(${logoRotationDeg}deg)`,
                transition: reducedMotion
                  ? "none"
                  : "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="inline-flex items-center justify-center"
            >
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={`${brandName} logo`}
                  referrerPolicy="no-referrer"
                  style={{
                    width: `${clampedLogoSize}px`,
                    height: `${clampedLogoSize}px`,
                  }}
                  className="rounded-full object-contain block"
                />
              ) : (
                <SpiralApertureEmblem color="#FFFFFF" size={clampedLogoSize} />
              )}
            </span>
          </button>

          {/* Transparent Spacer 1 */}
          <div className={spacerClass} />

          {/* Pod 2 Foreground: Desktop Links OR Mobile Hamburger */}
          <div
            style={{
              width: centerPodWidth,
              height: `${podSizePx}px`,
              paddingLeft: `${navPadX}px`,
              paddingRight: `${navPadX}px`,
              transition: reducedMotion
                ? "none"
                : "width 640ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="rounded-full shrink-0 flex items-center justify-center overflow-hidden will-change-[width]"
          >
            {isMobile ? (
              <button
                type="button"
                onClick={() => setMobileMenuOpen((p) => !p)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white/95 hover:bg-white/10 transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            ) : (
              <nav
                aria-label="Primary studio navigation"
                style={{
                  opacity: showFullLinks ? 1 : 0,
                  transform: showFullLinks ? "translate3d(0, 0, 0)" : "translate3d(-10px, 0, 0)",
                  transition: reducedMotion
                    ? "opacity 160ms ease"
                    : "opacity 360ms ease 200ms, transform 480ms cubic-bezier(0.22, 1, 0.36, 1) 160ms",
                }}
                className="w-full flex items-center justify-between px-1"
              >
                {links.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  const nextIsActive = idx + 1 === activeIndex;
                  const showDivider = idx < links.length - 1 && !isActive && !nextIsActive;
                  return (
                    <div key={`${item.label}-${idx}`} className="flex items-center">
                      <button
                        type="button"
                        onClick={() => handleLinkClick(idx, item)}
                        style={{
                          backgroundColor: isActive ? "#FFFFFF" : "transparent",
                          color: isActive ? "#161514" : "rgba(255,255,255,0.86)",
                        }}
                        className={`h-[38px] ${
                          isActive ? "px-4 font-semibold shadow-sm" : "px-3 font-medium hover:text-white"
                        } rounded-full text-[13px] tracking-[-0.01em] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all duration-300 cursor-pointer`}
                      >
                        {item.hasHomeIcon && <Home className="w-3.5 h-3.5 stroke-[2]" />}
                        <span>{item.label}</span>
                      </button>

                      {idx < links.length - 1 && (
                        <span
                          aria-hidden="true"
                          style={{ opacity: showDivider ? 0.22 : 0 }}
                          className="h-4 w-px bg-white mx-0.5 transition-opacity duration-200 shrink-0"
                        />
                      )}
                    </div>
                  );
                })}
              </nav>
            )}
          </div>

          {/* Transparent Spacer 2 */}
          <div className={spacerClass} />

          {/* Pod 3 Foreground: Symmetrically padded Amber CTA Pill + Circular Arrow Button */}
          <div
            style={{ height: `${podSizePx}px` }}
            className="rounded-full shrink-0 p-[5px] flex items-center gap-[5px]"
          >
            <button
              type="button"
              onClick={() => onNavigate?.(ctaLabel, "#create")}
              style={{
                backgroundColor: accentColor,
                color: accentInkColor,
              }}
              className="h-full rounded-full px-3.5 text-[12px] sm:text-[13px] font-semibold tracking-[-0.01em] flex items-center justify-center hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ctaLabel}
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.(ctaLabel, "#create")}
              aria-label={`${ctaLabel} action`}
              style={{
                backgroundColor: accentColor,
                color: accentInkColor,
                width: `${arrowSizePx}px`,
                height: `${arrowSizePx}px`,
              }}
              className="rounded-full shrink-0 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer group"
            >
              <ArrowRight className="w-4 h-4 stroke-[2.1] group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Compact Hamburger Sheet */}
      {isMobile && mobileMenuOpen && (
        <div
          style={{ backgroundColor: barColor }}
          className="mt-2.5 w-[min(320px,calc(100%-16px))] rounded-2xl border border-white/10 shadow-[0_24px_48px_-14px_rgba(26,20,17,0.38)] p-2.5 flex flex-col gap-1 z-50"
        >
          {links.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`${item.label}-${idx}`}
                type="button"
                onClick={() => handleLinkClick(idx, item)}
                style={{
                  backgroundColor: isActive ? "#FFFFFF" : "transparent",
                  color: isActive ? "#161514" : "#F5F2EE",
                }}
                className="w-full min-h-[42px] px-3.5 rounded-xl text-[13.5px] font-medium flex items-center justify-between text-left transition-colors hover:bg-white/10"
              >
                <span className="inline-flex items-center gap-2">
                  {item.hasHomeIcon && <Home className="w-3.5 h-3.5" />}
                  {item.label}
                </span>
                {isActive && (
                  <span
                    style={{ backgroundColor: accentColor }}
                    className="w-2 h-2 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  if (!includeHero) {
    return (
      <div
        ref={containerRef}
        style={{
          backgroundColor: canvasColor,
          fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
        }}
        className={`relative w-full rounded-2xl px-4 py-8 min-h-[140px] flex items-center justify-center ${className}`}
      >
        {metaballHeader}
      </div>
    );
  }

  return (
    <section
      ref={containerRef}
      style={{
        backgroundColor: canvasColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative w-full overflow-hidden rounded-2xl ${
        isMobile ? "min-h-[660px] px-4 pt-5 pb-7" : "min-h-[630px] px-6 sm:px-10 pt-6 pb-10"
      } flex flex-col justify-between text-[#1A1411] ${className}`}
    >
      {/* Floating Metaball Nav */}
      <header className="relative z-40 w-full">{metaballHeader}</header>

      {/* AI Video Studio Hero Centerpiece */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center max-w-[760px] mx-auto w-full pt-8 pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#786F68] mb-3">
          {brandName} · Generative Video Workspace
        </p>

        <h1
          className={`${
            isMobile ? "text-[32px] leading-[1.06]" : "text-[44px] sm:text-[52px] leading-[1.03]"
          } font-bold tracking-[-0.035em] text-[#1A1411] [text-wrap:balance]`}
        >
          {heroTitle}
        </h1>

        <p
          className={`mt-3.5 text-[#5E5751] ${
            isMobile ? "text-[13.5px] max-w-[320px]" : "text-[15.5px] max-w-[560px]"
          } leading-[1.58]`}
        >
          {heroDescription}
        </p>

        {/* Interactive AI Video Prompt Composer */}
        <form
          onSubmit={handlePromptSubmit}
          className="mt-7 w-full max-w-[660px] rounded-2xl bg-white border border-[#DED8D1] shadow-[0_18px_40px_-16px_rgba(26,20,17,0.12)] p-2.5 text-left"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="flex-1 flex items-center gap-2.5 px-2.5 py-1.5 min-w-0">
              <Sparkles className="w-4 h-4 text-[#9C6500] shrink-0" />
              <input
                type="text"
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder={promptPlaceholder}
                aria-label="AI video generation prompt"
                className="w-full bg-transparent text-[13.5px] text-[#1A1411] placeholder:text-[#9A928B] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2 px-1 sm:px-0">
              <div
                role="group"
                aria-label="Aspect ratio"
                className="inline-flex items-center rounded-xl bg-[#F4F0EC] p-0.5 text-[11px] font-medium shrink-0"
              >
                {(["16:9", "9:16"] as const).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspectRatio(ratio)}
                    className={`px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap ${
                      aspectRatio === ratio
                        ? "bg-white text-[#1A1411] shadow-sm font-semibold"
                        : "text-[#6D655E] hover:text-[#1A1411]"
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                style={{
                  backgroundColor: accentColor,
                  color: accentInkColor,
                }}
                className="min-h-[38px] px-4 py-1.5 rounded-xl text-[12px] font-semibold inline-flex items-center gap-1.5 hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Film className="w-3.5 h-3.5" />
                {generateButtonLabel}
              </button>
            </div>
          </div>

          {/* Preset Prompt Chips + Live Storyboard Preview Strip */}
          <div className="mt-2.5 pt-2.5 border-t border-[#EFEAE4] flex flex-wrap items-center justify-between gap-2 px-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {PROMPT_PRESETS.map((preset, pIdx) => (
                <button
                  key={pIdx}
                  type="button"
                  onClick={() => {
                    setPromptText(preset);
                    setRenderedScene({ prompt: preset, aspect: aspectRatio, presetIdx: pIdx });
                  }}
                  className="text-[11px] text-[#6D655E] hover:text-[#1A1411] px-2 py-0.5 rounded-md bg-[#F7F4F0] hover:bg-[#EDE7DF] transition-colors truncate max-w-[180px]"
                >
                  Scene {pIdx + 1}: {preset.split(",")[0]}
                </button>
              ))}
            </div>
            <span className="text-[11px] font-mono tabular-nums text-[#837A72]">
              {renderedScene.aspect} · Shot {renderedScene.presetIdx + 1}
            </span>
          </div>
        </form>

        {/* Active Storyboard Stage Card */}
        <div
          className="mt-5 w-full max-w-[660px] rounded-2xl border border-[#DFD8D0] overflow-hidden text-left text-white shadow-md"
          style={{
            background:
              renderedScene.presetIdx === 0
                ? "linear-gradient(135deg, #211D19 0%, #3E3020 55%, #82520B 100%)"
                : renderedScene.presetIdx === 1
                  ? "linear-gradient(135deg, #1B1917 0%, #442C12 60%, #B36E00 100%)"
                  : "linear-gradient(135deg, #17181B 0%, #2F2821 55%, #6A4918 100%)",
          }}
        >
          <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <p className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-[#FFBE4D]">
                Storyboard Frame · {renderedScene.aspect}
              </p>
              <p className="text-[13px] sm:text-[13.5px] font-medium text-white/95 truncate">
                {renderedScene.prompt}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate?.(ctaLabel, "#create")}
              className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              Open timeline
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LiquidMetaballNav;
