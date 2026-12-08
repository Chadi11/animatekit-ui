import { useState, useEffect, useRef } from "react";
import DetachedStudioNavbar, {
  DEFAULT_DETACHED_LINKS,
  DEFAULT_DETACHED_CONTACT,
  DEFAULT_DETACHED_SIDE_ART,
  DetachedStudioNavLink,
  DetachedStudioContactInfo,
} from "@/components/animations/DetachedStudioNavbar";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw, Upload } from "lucide-react";

const serializeAssetRef = (val: string, fallback: string) => {
  if (!val) return '""';
  if (val.startsWith("data:") || val.startsWith("blob:") || val.startsWith("/src/") || val.startsWith("/assets/")) {
    return JSON.stringify(fallback);
  }
  return JSON.stringify(val);
};

const generateDetachedStudioCode = (opts: {
  exportScope: "navbar" | "full";
  brandName: string;
  ctaLabel: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroDescription: string;
  heroPrimaryCtaLabel: string;
  heroSecondaryCtaLabel: string;
  sideImageUrl: string;
  canvasColor: string;
  drawerColor: string;
  accentColor: string;
  inkColor: string;
  links: DetachedStudioNavLink[];
  contactInfo: DetachedStudioContactInfo;
}) => {
  const includeHeroDefault = opts.exportScope === "full";
  const serializedLinks = opts.links
    .map((l) => `  { label: ${JSON.stringify(l.label)}, href: ${JSON.stringify(l.href)} }`)
    .join(",\n");
  const serializedContact = `{
  heading: ${JSON.stringify(opts.contactInfo.heading)},
  primaryEmail: ${JSON.stringify(opts.contactInfo.primaryEmail)},
  lines: ${JSON.stringify(opts.contactInfo.lines)},
}`;

  const heroInterface = includeHeroDefault
    ? `  heroHeadline?: string;
  heroSubtitle?: string;
  heroDescription?: string;
  heroPrimaryCtaLabel?: string;
  heroSecondaryCtaLabel?: string;\n`
    : "";

  const heroDefaults = includeHeroDefault
    ? `  heroHeadline = ${JSON.stringify(opts.heroHeadline)},
  heroSubtitle = ${JSON.stringify(opts.heroSubtitle)},
  heroDescription = ${JSON.stringify(opts.heroDescription)},
  heroPrimaryCtaLabel = ${JSON.stringify(opts.heroPrimaryCtaLabel)},
  heroSecondaryCtaLabel = ${JSON.stringify(opts.heroSecondaryCtaLabel)},\n`
    : "";

  const returnBody = includeHeroDefault
    ? `  return (
    <section
      ref={containerRef}
      style={{
        backgroundColor: canvasColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={\`relative w-full overflow-hidden rounded-2xl \${
        isMobile ? "min-h-[640px]" : "min-h-[600px] md:min-h-[640px]"
      } flex flex-col justify-between select-none \${className}\`}
    >
      <div className="absolute top-0 inset-x-0 z-40">{navSystem}</div>
      <div
        aria-hidden="true"
        onClick={() => { setHoveredOpen(false); setPinnedOpen(false); }}
        style={{ opacity: isOpen ? 0.65 : 0, pointerEvents: isOpen ? "auto" : "none", transition: "opacity 280ms ease" }}
        className="absolute inset-0 z-20 bg-black/75 backdrop-blur-[2px]"
      />
      <div
        style={{ filter: isOpen ? "blur(3px)" : "blur(0px)", transition: reducedMotion ? "none" : "filter 320ms ease" }}
        className={\`relative z-10 flex-1 flex flex-col justify-between \${
          isMobile ? "px-5 pt-[68px] pb-6" : "px-7 sm:px-9 pt-[80px] pb-8"
        }\`}
      >
        <div className="relative flex-1 flex items-end justify-center pt-2 pb-2 overflow-hidden">
          <img
            src={sideImageUrl}
            alt={\`\${brandName} developer portfolio illustration\`}
            referrerPolicy="no-referrer"
            className={\`relative z-10 \${isMobile ? "h-[276px]" : "h-[310px] md:h-[340px]"} w-auto object-contain object-bottom select-none pointer-events-none\`}
          />
        </div>
        <div className={\`relative z-10 flex \${isMobile ? "flex-col items-start gap-4 pt-2" : "items-end justify-between gap-6 pt-3"}\`}>
          <div>
            <h1 className={\`\${isMobile ? "text-[29px]" : "text-[38px] sm:text-[44px] lg:text-[48px]"} font-semibold tracking-[-0.03em] leading-[1.03] [text-wrap:balance]\`}>
              <span style={{ color: inkColor }} className="block">{heroHeadline}</span>
              <span className="block font-medium text-[#9CA3AF]">{heroSubtitle}</span>
            </h1>
            <p className={\`mt-2.5 text-[#9CA3AF] \${isMobile ? "text-[12.5px] max-w-[320px]" : "text-[14px] max-w-[460px]"} leading-[1.55]\`}>
              {heroDescription}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate?.(heroPrimaryCtaLabel, "#book-a-call")}
              style={{ backgroundColor: inkColor, color: canvasColor }}
              className="min-h-[40px] px-5 py-2 rounded-full text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              {heroPrimaryCtaLabel}
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.(heroSecondaryCtaLabel, "#work")}
              style={{ color: inkColor, borderColor: "rgba(255, 255, 255, 0.22)" }}
              className="min-h-[40px] px-5 py-2 rounded-full border text-xs sm:text-sm font-medium hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              {heroSecondaryCtaLabel}
            </button>
          </div>
        </div>
      </div>
    </section>
  );`
    : `  return (
    <div
      ref={containerRef}
      style={{ backgroundColor: canvasColor, fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={\`relative w-full min-h-[500px] \${className}\`}
    >
      {navSystem}
    </div>
  );`;

  return `import { useState, useRef, useEffect, useCallback } from "react";

export interface DetachedStudioNavLink {
  label: string;
  href: string;
}

export interface DetachedStudioContactInfo {
  heading: string;
  primaryEmail: string;
  lines: string[];
}

export interface DetachedStudioNavbarProps {
  brandName?: string;
  ctaLabel?: string;
${heroInterface}  sideImageUrl?: string;
  canvasColor?: string;
  drawerColor?: string;
  accentColor?: string;
  inkColor?: string;
  links?: DetachedStudioNavLink[];
  contactInfo?: DetachedStudioContactInfo;
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

const DEFAULT_LINKS: DetachedStudioNavLink[] = [
${serializedLinks}
];

const DEFAULT_CONTACT: DetachedStudioContactInfo = ${serializedContact};

export const DetachedStudioNavbar = ({
  brandName = ${JSON.stringify(opts.brandName)},
  ctaLabel = ${JSON.stringify(opts.ctaLabel)},
${heroDefaults}  sideImageUrl = ${serializeAssetRef(opts.sideImageUrl, "/images/chadi-developer-cutout.png")},
  canvasColor = ${JSON.stringify(opts.canvasColor)},
  drawerColor = ${JSON.stringify(opts.drawerColor)},
  accentColor = ${JSON.stringify(opts.accentColor)},
  inkColor = ${JSON.stringify(opts.inkColor)},
  links = DEFAULT_LINKS,
  contactInfo = DEFAULT_CONTACT,
  forceMobile = false,
  onNavigate,
  className = "",
}: DetachedStudioNavbarProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const [containerWidth, setContainerWidth] = useState(1200);
  const [hoveredOpen, setHoveredOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [hoveredLinkIdx, setHoveredLinkIdx] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const isOpen = hoveredOpen || pinnedOpen;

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
      if (e.key === "Escape") { setHoveredOpen(false); setPinnedOpen(false); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => () => { if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current); }, []);

  const isMobile = forceMobile || containerWidth < 768;

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) { window.clearTimeout(closeTimerRef.current); closeTimerRef.current = null; }
  }, []);

  const handleTriggerHoverEnter = () => {
    if (lastPointerTypeRef.current === "touch") return;
    clearCloseTimer();
    setHoveredOpen(true);
  };

  const handleZoneMouseLeave = () => {
    if (pinnedOpen || lastPointerTypeRef.current === "touch") return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => { setHoveredOpen(false); setHoveredLinkIdx(null); }, 150);
  };

  const handleToggleClick = () => {
    clearCloseTimer();
    if (isOpen) { setHoveredOpen(false); setPinnedOpen(false); setHoveredLinkIdx(null); }
    else { setPinnedOpen(true); setHoveredOpen(true); }
  };

  const easeCurve = "cubic-bezier(0.22, 1, 0.36, 1)";
  const shiftAmount = isMobile ? 6 : 20;

  const navSystem = (
    <div onMouseLeave={handleZoneMouseLeave} className={\`relative z-40 w-full \${isMobile ? "px-2.5 pt-2.5" : "px-4 pt-4"} pointer-events-none\`}>
      <div
        onMouseEnter={() => { if (isOpen) clearCloseTimer(); }}
        style={{
          backgroundColor: isOpen ? drawerColor : "transparent",
          borderColor: isOpen ? "rgba(255, 255, 255, 0.09)" : "transparent",
          borderRadius: isOpen ? "6px" : "0px",
          transition: reducedMotion ? "background-color 140ms ease" : \`background-color 320ms \${easeCurve}, border-color 280ms ease, border-radius 320ms ease, box-shadow 320ms ease\`,
        }}
        className={\`pointer-events-auto relative \${isMobile ? "h-[50px] px-3" : "h-[56px] px-6"} border grid grid-cols-[1fr_auto_1fr] items-center \${isOpen ? "shadow-[0_14px_38px_rgba(0,0,0,0.45)]" : ""}\`}
      >
        <div className="justify-self-start flex items-center">
          <button
            type="button"
            onPointerDown={(e) => { lastPointerTypeRef.current = e.pointerType || "mouse"; }}
            onMouseEnter={handleTriggerHoverEnter}
            onClick={handleToggleClick}
            style={{
              color: inkColor,
              transform: isOpen ? \`translate3d(\${shiftAmount}px, 0, 0)\` : "translate3d(0, 0, 0)",
              transition: reducedMotion ? "none" : \`transform 420ms \${easeCurve}\`,
            }}
            className={\`\${isMobile ? "text-[17px]" : "text-[23px]"} font-black uppercase tracking-[-0.055em] leading-none whitespace-nowrap cursor-pointer\`}
          >
            {brandName}
          </button>
        </div>
        <div className="justify-self-center flex items-center">
          <button
            type="button"
            onPointerDown={(e) => { lastPointerTypeRef.current = e.pointerType || "mouse"; }}
            onMouseEnter={handleTriggerHoverEnter}
            onClick={handleToggleClick}
            aria-expanded={isOpen}
            style={{ color: inkColor }}
            className={\`min-h-[36px] \${isMobile ? "px-2.5 text-[10.5px]" : "px-4 text-[12px]"} flex items-center justify-center font-medium uppercase tracking-[0.14em] whitespace-nowrap cursor-pointer hover:opacity-80 transition-opacity\`}
          >
            {isOpen ? "CLOSE" : "MENU"}
          </button>
        </div>
        <div
          style={{
            transform: isOpen ? \`translate3d(-\${shiftAmount}px, 0, 0)\` : "translate3d(0, 0, 0)",
            transition: reducedMotion ? "none" : \`transform 420ms \${easeCurve}\`,
          }}
          className="justify-self-end flex items-center gap-[2px]"
        >
          <button
            type="button"
            onMouseEnter={() => {
              if (!pinnedOpen && lastPointerTypeRef.current !== "touch") {
                clearCloseTimer();
                setHoveredOpen(false);
                setHoveredLinkIdx(null);
              }
            }}
            onClick={() => { onNavigate?.(ctaLabel, "#book-a-call"); setHoveredOpen(false); setPinnedOpen(false); }}
            style={{ backgroundColor: accentColor }}
            className={\`\${isMobile ? "h-[32px] px-2.5 text-[9.5px]" : "h-[38px] px-4 text-[11px]"} font-mono font-semibold uppercase tracking-[0.06em] text-[#0D0D0D] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer\`}
          >
            {ctaLabel}
          </button>
          <button
            type="button"
            onClick={handleToggleClick}
            aria-label={isOpen ? "Collapse menu" : "Expand menu"}
            style={{ backgroundColor: accentColor }}
            className={\`\${isMobile ? "w-[32px] h-[32px]" : "w-[38px] h-[38px]"} flex items-center justify-center text-[#0D0D0D] hover:brightness-110 transition-all shrink-0 cursor-pointer\`}
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" style={{ transform: isOpen ? "rotate(45deg)" : "rotate(0deg)", transition: reducedMotion ? "none" : \`transform 320ms \${easeCurve}\` }} className="w-3.5 h-3.5" aria-hidden="true">
              <path d="M8 2.5v11M2.5 8h11" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      <div onMouseEnter={() => { if (isOpen) clearCloseTimer(); }} style={{ pointerEvents: isOpen ? "auto" : "none" }} className={isMobile ? "pt-2" : "pt-2.5"}>
        <div
          style={{
            backgroundColor: drawerColor,
            opacity: isOpen ? 1 : 0,
            transform: isOpen ? "translate3d(0, 0, 0) scale(1)" : "translate3d(0, -14px, 0) scale(0.985)",
            transition: reducedMotion ? "opacity 140ms ease" : \`opacity 280ms ease, transform 420ms \${easeCurve}\`,
          }}
          className="rounded-[6px] border border-white/[0.09] shadow-[0_24px_60px_rgba(0,0,0,0.62)] overflow-hidden"
        >
          {isMobile ? (
            <div className="p-4 space-y-4">
              <nav aria-label="Detached studio links" className="flex flex-col space-y-0.5">
                {links.map((item, idx) => {
                  const isRowHovered = hoveredLinkIdx === idx;
                  return (
                    <button
                      key={\`\${item.label}-\${idx}\`}
                      type="button"
                      onMouseEnter={() => setHoveredLinkIdx(idx)}
                      onMouseLeave={() => setHoveredLinkIdx((curr) => (curr === idx ? null : curr))}
                      onClick={() => { onNavigate?.(item.label, item.href); setHoveredOpen(false); setPinnedOpen(false); }}
                      style={{
                        opacity: isOpen ? 1 : 0,
                        transform: isOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 10px, 0)",
                        transition: reducedMotion ? "opacity 120ms ease" : isOpen ? \`opacity 240ms ease \${60 + idx * 40}ms, transform 340ms \${easeCurve} \${60 + idx * 40}ms\` : "opacity 120ms ease, transform 160ms ease",
                      }}
                      className="relative flex items-center text-left py-1 cursor-pointer"
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          backgroundColor: accentColor,
                          opacity: isRowHovered ? 1 : 0,
                          transform: isRowHovered ? "translate3d(0, 0, 0) scale(1)" : "translate3d(-14px, 0, 0) scale(0.35)",
                          transition: reducedMotion ? "opacity 120ms ease" : \`opacity 180ms ease, transform 300ms \${easeCurve}\`,
                        }}
                        className="absolute left-0 w-[16px] h-[16px] rounded-[2px] pointer-events-none"
                      />
                      <span
                        style={{
                          color: isRowHovered ? accentColor : inkColor,
                          transform: isRowHovered ? "translate3d(23px, 0, 0)" : "translate3d(0, 0, 0)",
                          transition: reducedMotion ? "color 120ms ease" : \`transform 300ms \${easeCurve}, color 200ms ease\`,
                        }}
                        className="text-[22px] font-normal leading-[1.1] tracking-[-0.025em]"
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </nav>
              <div className="grid grid-cols-[1.15fr_0.85fr] gap-3 pt-3 border-t border-white/10 items-end">
                <div className="space-y-2 text-left">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-zinc-400">{contactInfo.heading}</p>
                    <a href={\`mailto:\${contactInfo.primaryEmail}\`} style={{ color: inkColor }} className="mt-1 inline-block text-xs font-medium hover:underline">
                      {contactInfo.primaryEmail}
                    </a>
                  </div>
                  <div className="space-y-0.5">
                    {contactInfo.lines.map((line) => (
                      <p key={line} className="text-[11px] text-zinc-300 leading-snug">{line}</p>
                    ))}
                  </div>
                </div>
                <div className="relative h-[136px] flex items-end justify-center overflow-hidden">
                  <img src={sideImageUrl} alt={\`\${brandName} developer illustration\`} referrerPolicy="no-referrer" className="h-full w-auto object-contain object-bottom select-none pointer-events-none" />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-[1.05fr_0.9fr_1fr] gap-8 p-7 sm:p-10 items-stretch">
              <nav aria-label="Detached studio links" className="flex flex-col justify-center space-y-1.5">
                {links.map((item, idx) => {
                  const isRowHovered = hoveredLinkIdx === idx;
                  return (
                    <button
                      key={\`\${item.label}-\${idx}\`}
                      type="button"
                      onMouseEnter={() => setHoveredLinkIdx(idx)}
                      onMouseLeave={() => setHoveredLinkIdx((curr) => (curr === idx ? null : curr))}
                      onClick={() => { onNavigate?.(item.label, item.href); setHoveredOpen(false); setPinnedOpen(false); }}
                      style={{
                        opacity: isOpen ? 1 : 0,
                        transform: isOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 12px, 0)",
                        transition: reducedMotion ? "opacity 120ms ease" : isOpen ? \`opacity 280ms ease \${70 + idx * 45}ms, transform 380ms \${easeCurve} \${70 + idx * 45}ms\` : "opacity 140ms ease, transform 180ms ease",
                      }}
                      className="relative flex items-center text-left py-1 cursor-pointer"
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          backgroundColor: accentColor,
                          opacity: isRowHovered ? 1 : 0,
                          transform: isRowHovered ? "translate3d(0, 0, 0) scale(1)" : "translate3d(-18px, 0, 0) scale(0.35)",
                          transition: reducedMotion ? "opacity 120ms ease" : \`opacity 200ms ease, transform 320ms \${easeCurve}\`,
                        }}
                        className="absolute left-0 w-[24px] h-[24px] rounded-[2px] pointer-events-none"
                      />
                      <span
                        style={{
                          color: isRowHovered ? accentColor : inkColor,
                          transform: isRowHovered ? "translate3d(36px, 0, 0)" : "translate3d(0, 0, 0)",
                          transition: reducedMotion ? "color 120ms ease" : \`transform 320ms \${easeCurve}, color 220ms ease\`,
                        }}
                        className="text-[34px] lg:text-[42px] font-normal leading-[1.12] tracking-[-0.03em]"
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </nav>
              <div className="flex flex-col justify-start space-y-5 pt-1 text-left">
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-zinc-400">{contactInfo.heading}</p>
                  <a href={\`mailto:\${contactInfo.primaryEmail}\`} style={{ color: inkColor }} className="mt-2 inline-block text-sm font-medium hover:underline">
                    {contactInfo.primaryEmail}
                  </a>
                </div>
                <div className="space-y-1.5">
                  {contactInfo.lines.map((line) => (
                    <p key={line} className="text-[13px] text-zinc-300 leading-relaxed">{line}</p>
                  ))}
                </div>
              </div>
              <div className="relative flex items-end justify-center min-h-[290px] h-full overflow-hidden">
                <img src={sideImageUrl} alt={\`\${brandName} developer editorial portrait\`} referrerPolicy="no-referrer" className="w-full h-full max-h-[330px] object-contain object-bottom select-none pointer-events-none" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

${returnBody}
};

export default DetachedStudioNavbar;`;
};

const propsData = [
  { name: "brandName", type: "string", default: '"CHADI"', description: "Left condensed uppercase wordmark; hovering it opens the floating bar and slides it subtly inward." },
  { name: "ctaLabel", type: "string", default: '"BOOK A CALL"', description: "Primary coral-orange action paired with the expandable [+] square trigger (hovering CTA keeps menu closed)." },
  { name: "heroHeadline", type: "string", default: '"Crafting digital,"', description: "Primary headline line rendered inside the dark Minimal-Top-Morph-style hero." },
  { name: "heroSubtitle", type: "string", default: '"fluid interfaces."', description: "Muted secondary display line beneath the hero headline." },
  { name: "heroDescription", type: "string", default: "Studio developer tagline", description: "Supporting summary paragraph beneath the two-line dark hero title." },
  { name: "heroPrimaryCtaLabel", type: "string", default: '"Book a Call"', description: "Primary white pill CTA anchored on the right of the lower hero split." },
  { name: "heroSecondaryCtaLabel", type: "string", default: '"View work"', description: "Secondary dark outline pill CTA paired beside the primary hero action." },
  { name: "sideImageUrl", type: "string", default: "Transparent ChaDi cutout PNG", description: "Alpha-transparent ChaDi illustration centered in the black hero stage and rendered directly on the charcoal drawer." },
  { name: "canvasColor", type: "string", default: '"#0D0D0D"', description: "Deep obsidian portfolio hero background." },
  { name: "drawerColor", type: "string", default: '"#2E2E2E"', description: "Matte charcoal fill shared by the floating header bar and detached drawer card." },
  { name: "accentColor", type: "string", default: '"#FF6332"', description: "Coral-orange accent powering the Book a Call + plus cluster and side-sliding hover squares." },
  { name: "links", type: "DetachedStudioNavLink[]", default: "5 studio destinations", description: "Stacked links that nudge smoothly right when the orange square glides into position." },
  { name: "contactInfo", type: "DetachedStudioContactInfo", default: "Email & social handles", description: "Middle-column contact block rendered cleanly without extra decorative squares." },
  { name: "includeHero", type: "boolean", default: "true", description: "Switch between copying just the detached navigation header/drawer or the full dark hero section." },
  { name: "forceMobile", type: "boolean", default: "false", description: "Forces compact 390px stacked phone layout regardless of viewport width." },
];

const FAQ_ITEMS = [
  {
    q: "Which header elements trigger the detached menu drawer?",
    a: "Only hovering or clicking CHADI or MENU (plus clicking the [+] square) opens the floating bar and detached drawer card. Hovering BOOK A CALL never opens the menu unexpectedly.",
  },
  {
    q: "How does the new black hero relate to Minimal Top Morph dark mode?",
    a: "The obsidian canvas follows Minimal Top Morph's dark-mode editorial hierarchy—pairing a generous centered visual stage spotlighting the transparent ChaDi portrait above a clean two-line title, description, and dual pill actions.",
  },
  {
    q: "Does the character inside the charcoal drawer have any background card?",
    a: "No. The alpha-transparent PNG renders natively over the #2E2E2E matte charcoal surface without any light box or blend-mode edge seams.",
  },
  {
    q: "How does the sliding orange square shift link text smoothly?",
    a: "Each link wraps an absolutely positioned coral square resting off-left while the label sits at x = 0. On hover, the square scales and translates smoothly into position as the label glides right.",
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

const DetachedStudioNavbarPage = () => {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [codeExportScope, setCodeExportScope] = useState<"navbar" | "full">("full");
  const [key, setKey] = useState(0);

  const [brandName, setBrandName] = useState("CHADI");
  const [ctaLabel, setCtaLabel] = useState("BOOK A CALL");
  const [heroHeadline, setHeroHeadline] = useState("Crafting digital,");
  const [heroSubtitle, setHeroSubtitle] = useState("fluid interfaces.");
  const [heroDescription, setHeroDescription] = useState(
    "Independent full-stack creative developer building expressive web motion systems, tactile UI engineering, and high-precision brand experiences."
  );
  const [heroPrimaryCtaLabel, setHeroPrimaryCtaLabel] = useState("Book a Call");
  const [heroSecondaryCtaLabel, setHeroSecondaryCtaLabel] = useState("View work");
  const [sideImageUrl, setSideImageUrl] = useState(DEFAULT_DETACHED_SIDE_ART);
  const [canvasColor, setCanvasColor] = useState("#0D0D0D");
  const [drawerColor, setDrawerColor] = useState("#2E2E2E");
  const [accentColor, setAccentColor] = useState("#FF6332");
  const [inkColor, setInkColor] = useState("#FAFAFA");
  const [links, setLinks] = useState<DetachedStudioNavLink[]>(DEFAULT_DETACHED_LINKS);
  const [contactInfo, setContactInfo] = useState<DetachedStudioContactInfo>(DEFAULT_DETACHED_CONTACT);

  const imageUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Detached Studio Navbar — Hover Floating Bar & Separate Charcoal Menu Drawer | AnimateKit";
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

  const handleImageUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setSideImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const resetDefaults = () => {
    setBrandName("CHADI");
    setCtaLabel("BOOK A CALL");
    setHeroHeadline("Crafting digital,");
    setHeroSubtitle("fluid interfaces.");
    setHeroDescription(
      "Independent full-stack creative developer building expressive web motion systems, tactile UI engineering, and high-precision brand experiences."
    );
    setHeroPrimaryCtaLabel("Book a Call");
    setHeroSecondaryCtaLabel("View work");
    setSideImageUrl(DEFAULT_DETACHED_SIDE_ART);
    setCanvasColor("#0D0D0D");
    setDrawerColor("#2E2E2E");
    setAccentColor("#FF6332");
    setInkColor("#FAFAFA");
    setLinks(DEFAULT_DETACHED_LINKS);
    setContactInfo(DEFAULT_DETACHED_CONTACT);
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
          <h1 className="text-2xl font-bold text-foreground">Detached Studio Navbar</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Dark obsidian portfolio header where hovering CHADI or bare MENU draws controls inward inside an inset charcoal bar above a detached menu card with sliding coral squares, centered transparent hero art, and compact mobile scaling.
        </p>
      </div>

      {/* Preview / Code + Viewport / Export Bar */}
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#0D0D0D]">
                <DetachedStudioNavbar
                  key={`${key}-mobile`}
                  brandName={brandName}
                  ctaLabel={ctaLabel}
                  heroHeadline={heroHeadline}
                  heroSubtitle={heroSubtitle}
                  heroDescription={heroDescription}
                  heroPrimaryCtaLabel={heroPrimaryCtaLabel}
                  heroSecondaryCtaLabel={heroSecondaryCtaLabel}
                  sideImageUrl={sideImageUrl}
                  canvasColor={canvasColor}
                  drawerColor={drawerColor}
                  accentColor={accentColor}
                  inkColor={inkColor}
                  links={links}
                  contactInfo={contactInfo}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <DetachedStudioNavbar
                key={`${key}-desktop`}
                brandName={brandName}
                ctaLabel={ctaLabel}
                heroHeadline={heroHeadline}
                heroSubtitle={heroSubtitle}
                heroDescription={heroDescription}
                heroPrimaryCtaLabel={heroPrimaryCtaLabel}
                heroSecondaryCtaLabel={heroSecondaryCtaLabel}
                sideImageUrl={sideImageUrl}
                canvasColor={canvasColor}
                drawerColor={drawerColor}
                accentColor={accentColor}
                inkColor={inkColor}
                links={links}
                contactInfo={contactInfo}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateDetachedStudioCode({
              exportScope: codeExportScope,
              brandName,
              ctaLabel,
              heroHeadline,
              heroSubtitle,
              heroDescription,
              heroPrimaryCtaLabel,
              heroSecondaryCtaLabel,
              sideImageUrl,
              canvasColor,
              drawerColor,
              accentColor,
              inkColor,
              links,
              contactInfo,
            })}
            language="tsx"
          />
        )}
      </div>

      {/* Overview | Customize Switch */}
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
              <p className="text-[10px] font-mono uppercase tracking-widest text-primary">Detached Charcoal Studio Architecture</p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Detached Studio Navbar — Hover Floating Header &amp; Side-Shift Menu
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Designed around strict hover-trigger discipline and clean negative space, Detached Studio Navbar activates only when CHADI or bare MENU is hovered or clicked, revealing a separate floating charcoal card with transparent cutout artwork and sliding coral squares above a black Minimal Top Morph-style dark hero.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Isolated CHADI &amp; MENU Trigger</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Hovering BOOK A CALL stays completely inert while hovering CHADI or MENU wraps header controls inside an inset charcoal bar and reveals the detached menu card.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Side-Sliding Coral Square</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Each hovered link reveals a sharp coral square gliding in from the left edge, pushing the label right while retracting cleanly on leave.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Dark-Mode Hero &amp; Alpha Cutout</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Replaces multi-image orbits with one centered transparent ChaDi character on obsidian black alongside seamless portrait placement directly on the charcoal drawer.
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
                <Label className="text-xs text-muted-foreground">Corner Wordmark</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Right CTA Button Label</Label>
                <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Contact Email</Label>
                <Input
                  value={contactInfo.primaryEmail}
                  onChange={(e) => setContactInfo((c) => ({ ...c, primaryEmail: e.target.value }))}
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero Line 1</Label>
                <Input value={heroHeadline} onChange={(e) => setHeroHeadline(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero Line 2 (Muted)</Label>
                <Input value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Hero Description</Label>
                <Input value={heroDescription} onChange={(e) => setHeroDescription(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero Primary Pill</Label>
                <Input value={heroPrimaryCtaLabel} onChange={(e) => setHeroPrimaryCtaLabel(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero Secondary Pill</Label>
                <Input value={heroSecondaryCtaLabel} onChange={(e) => setHeroSecondaryCtaLabel(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">ChaDi Portrait Image (URL / Upload)</Label>
                <div className="flex gap-2">
                  <Input
                    value={sideImageUrl.startsWith("data:") ? "Uploaded custom portrait" : sideImageUrl}
                    onChange={(e) => setSideImageUrl(e.target.value)}
                    placeholder="Paste image URL..."
                    className="h-8 text-xs font-mono flex-1"
                  />
                  <input ref={imageUploadRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0])} />
                  <Button type="button" variant="secondary" size="sm" onClick={() => imageUploadRef.current?.click()} className="h-8 px-2.5 text-xs gap-1 shrink-0">
                    <Upload className="h-3.5 w-3.5" /> Import
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Hero Bg</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={canvasColor} onChange={(e) => setCanvasColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={canvasColor} onChange={(e) => setCanvasColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Drawer</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={drawerColor} onChange={(e) => setDrawerColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={drawerColor} onChange={(e) => setDrawerColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Coral</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-5 space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-300">Drawer Menu Links</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {links.map((l, idx) => (
                  <div key={`${l.href}-${idx}`} className="rounded-lg border border-border bg-neutral-900/70 p-3 space-y-1.5">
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

      {/* Full Screen Preview Modal */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-[#0D0D0D] flex flex-col overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen detached studio navbar preview"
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
          <div className={viewportMode === "mobile" ? "flex-1 flex items-center justify-center min-h-screen w-full p-4 sm:p-6 bg-neutral-950" : "flex-1 flex items-stretch justify-center min-h-screen w-full"}>
            <DetachedStudioNavbar
              brandName={brandName}
              ctaLabel={ctaLabel}
              heroHeadline={heroHeadline}
              heroSubtitle={heroSubtitle}
              heroDescription={heroDescription}
              heroPrimaryCtaLabel={heroPrimaryCtaLabel}
              heroSecondaryCtaLabel={heroSecondaryCtaLabel}
              sideImageUrl={sideImageUrl}
              canvasColor={canvasColor}
              drawerColor={drawerColor}
              accentColor={accentColor}
              inkColor={inkColor}
              links={links}
              contactInfo={contactInfo}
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

export default DetachedStudioNavbarPage;
