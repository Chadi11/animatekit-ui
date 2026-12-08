import { useState, useEffect, useRef } from "react";
import LiquidMetaballNav, {
  DEFAULT_METABALL_LINKS,
  LiquidMetaballLinkItem,
} from "@/components/animations/LiquidMetaballNav";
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

const generateLiquidMetaballCode = (opts: {
  exportScope: "navbar" | "full";
  brandName: string;
  logoUrl: string;
  logoSize: number;
  ctaLabel: string;
  heroTitle: string;
  heroDescription: string;
  promptPlaceholder: string;
  generateButtonLabel: string;
  canvasColor: string;
  barColor: string;
  accentColor: string;
  accentInkColor: string;
  links: LiquidMetaballLinkItem[];
}) => {
  const includeHeroDefault = opts.exportScope === "full";
  const serializedLinks = opts.links
    .map((l) => `  { label: ${JSON.stringify(l.label)}, href: ${JSON.stringify(l.href)}${l.hasHomeIcon ? ", hasHomeIcon: true" : ""} }`)
    .join(",\n");

  return `import { useState, useRef, useEffect, useId, useCallback } from "react";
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

const DEFAULT_LINKS: LiquidMetaballLinkItem[] = [
${serializedLinks}
];

const PROMPT_PRESETS = [
  "Slow dolly push through a misty cedar forest at dawn, warm golden sunbeams",
  "Macro studio tracking shot over brushed amber glass catching soft side light",
  "Tracking aerial glide above rain-slicked cobblestones reflecting streetlamps",
];

const SpiralApertureEmblem = ({ color = "#FFFFFF", size = 38 }: { color?: string; size?: number }) => (
  <svg viewBox="0 0 28 28" fill="none" style={{ width: \`\${size}px\`, height: \`\${size}px\` }} className="shrink-0 block" aria-hidden="true">
    <path d="M14 4.2C17.4 4.2 20.1 6.3 20.8 9.2M23.8 14C23.8 17.4 21.7 20.1 18.8 20.8M14 23.8C10.6 23.8 7.9 21.7 7.2 18.8M4.2 14C4.2 10.6 6.3 7.9 9.2 7.2" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M16.9 7.8C18.8 8.9 19.7 11 19.3 13M20.2 16.9C19.1 18.8 17 19.7 15 19.3M11.1 20.2C9.2 19.1 8.3 17 8.7 15M7.8 11.1C8.9 9.2 11 8.3 13 8.7" stroke={color} strokeWidth="2.0" strokeLinecap="round" />
    <circle cx="14" cy="14" r="2.1" fill={color} />
  </svg>
);

export const LiquidMetaballNav = ({
  brandName = ${JSON.stringify(opts.brandName)},
  logoUrl = ${serializeAssetRef(opts.logoUrl, "/images/brand-mark.png")},
  logoSize = ${opts.logoSize},
  ctaLabel = ${JSON.stringify(opts.ctaLabel)},
  heroTitle = ${JSON.stringify(opts.heroTitle)},
  heroDescription = ${JSON.stringify(opts.heroDescription)},
  promptPlaceholder = ${JSON.stringify(opts.promptPlaceholder)},
  generateButtonLabel = ${JSON.stringify(opts.generateButtonLabel)},
  canvasColor = ${JSON.stringify(opts.canvasColor)},
  barColor = ${JSON.stringify(opts.barColor)},
  accentColor = ${JSON.stringify(opts.accentColor)},
  accentInkColor = ${JSON.stringify(opts.accentInkColor)},
  links = DEFAULT_LINKS,
  includeHero = ${includeHeroDefault},
  forceMobile = false,
  onNavigate,
  onGeneratePrompt,
  className = "",
}: LiquidMetaballNavProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  const gooFilterId = \`lmn-goo-\${uid}\`;

  const [containerWidth, setContainerWidth] = useState(1120);
  const [activeIndex, setActiveIndex] = useState(0);
  const [desktopExpanded, setDesktopExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [spinTurns, setSpinTurns] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [promptText, setPromptText] = useState(PROMPT_PRESETS[0]);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">("16:9");
  const [renderedScene, setRenderedScene] = useState({ prompt: PROMPT_PRESETS[0], aspect: "16:9" as "16:9" | "9:16", presetIdx: 0 });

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
    const measure = () => { const w = el.getBoundingClientRect().width; if (w > 0) setContainerWidth(w); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isMobile = forceMobile || containerWidth < 768;

  useEffect(() => {
    if (isMobile) { setDesktopExpanded(false); return; }
    setMobileMenuOpen(false);
    if (reducedMotion) { setDesktopExpanded(true); return; }
    setDesktopExpanded(false);
    const t = window.setTimeout(() => { setDesktopExpanded(true); setSpinTurns((p) => p + 1); }, 340);
    return () => window.clearTimeout(t);
  }, [isMobile, reducedMotion]);

  const handleLinkClick = useCallback((idx: number, item: LiquidMetaballLinkItem) => {
    setActiveIndex(idx);
    setMobileMenuOpen(false);
    onNavigate?.(item.label, item.href);
  }, [onNavigate]);

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = promptText.trim() || PROMPT_PRESETS[0];
    setRenderedScene((prev) => ({ prompt: clean, aspect: aspectRatio, presetIdx: (prev.presetIdx + 1) % 3 }));
    onGeneratePrompt?.(clean, aspectRatio);
  };

  const podSizePx = isMobile ? 46 : 52;
  const arrowSizePx = podSizePx - 10;
  const clampedLogoSize = Math.max(20, Math.min(isMobile ? podSizePx - 8 : 44, logoSize));
  const navPadX = isMobile ? 4 : 6;
  const showFullLinks = !isMobile && desktopExpanded;
  const centerPodWidth = isMobile ? "46px" : desktopExpanded ? "448px" : "52px";
  const neckClass = isMobile ? "w-[18px] h-[18px] -mx-[5px] shrink-0" : "w-[22px] h-[20px] -mx-[7px] shrink-0";
  const spacerClass = isMobile ? "w-[18px] -mx-[5px] shrink-0" : "w-[22px] -mx-[7px] shrink-0";
  const logoRotationDeg = reducedMotion ? 0 : spinTurns * -360;

  const metaballHeader = (
    <div className="relative z-40 w-full flex flex-col items-center">
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id={gooFilterId} x="-25%" y="-120%" width="150%" height="340%" filterUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6.5" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" />
          </filter>
        </defs>
      </svg>

      <div className="relative inline-flex items-center justify-center max-w-full">
        <div aria-hidden="true" style={{ filter: \`url(#\${gooFilterId})\`, transform: "translateZ(0)" }} className="flex items-center py-6 -my-6 px-5 -mx-5 pointer-events-none select-none will-change-transform">
          <div style={{ width: \`\${podSizePx}px\`, height: \`\${podSizePx}px\`, backgroundColor: barColor }} className="rounded-full shrink-0" />
          <div style={{ backgroundColor: barColor }} className={neckClass} />
          <div style={{ width: centerPodWidth, height: \`\${podSizePx}px\`, backgroundColor: barColor, transition: reducedMotion ? "none" : "width 640ms cubic-bezier(0.22, 1, 0.36, 1)" }} className="rounded-full shrink-0 will-change-[width]" />
          <div style={{ backgroundColor: barColor }} className={neckClass} />
          <div style={{ height: \`\${podSizePx}px\`, backgroundColor: barColor }} className="rounded-full shrink-0 p-[5px] flex items-center gap-[5px]">
            <span className="h-full px-3.5 text-[12px] sm:text-[13px] font-semibold tracking-[-0.01em] whitespace-nowrap invisible select-none">{ctaLabel}</span>
            <span style={{ width: \`\${arrowSizePx}px\`, height: \`\${arrowSizePx}px\` }} className="rounded-full shrink-0" />
          </div>
        </div>

        <div className="absolute inset-0 z-10 flex items-center">
          <button
            type="button"
            onClick={() => { if (!reducedMotion) setSpinTurns((t) => t + 1); onNavigate?.(brandName, "#top"); }}
            onMouseEnter={() => { if (!reducedMotion) setSpinTurns((t) => t + 1); }}
            aria-label={brandName}
            style={{ width: \`\${podSizePx}px\`, height: \`\${podSizePx}px\` }}
            className="rounded-full shrink-0 flex items-center justify-center cursor-pointer"
          >
            <span style={{ transformOrigin: "50% 50%", transform: \`rotate(\${logoRotationDeg}deg)\`, transition: reducedMotion ? "none" : "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)" }} className="inline-flex items-center justify-center">
              {logoUrl ? <img src={logoUrl} alt={brandName} referrerPolicy="no-referrer" style={{ width: \`\${clampedLogoSize}px\`, height: \`\${clampedLogoSize}px\` }} className="rounded-full object-contain block" /> : <SpiralApertureEmblem color="#FFFFFF" size={clampedLogoSize} />}
            </span>
          </button>

          <div className={spacerClass} />

          <div style={{ width: centerPodWidth, height: \`\${podSizePx}px\`, paddingLeft: \`\${navPadX}px\`, paddingRight: \`\${navPadX}px\`, transition: reducedMotion ? "none" : "width 640ms cubic-bezier(0.22, 1, 0.36, 1)" }} className="rounded-full shrink-0 flex items-center justify-center overflow-hidden will-change-[width]">
            {isMobile ? (
              <button type="button" onClick={() => setMobileMenuOpen((p) => !p)} aria-expanded={mobileMenuOpen} aria-label="Toggle navigation menu" className="w-9 h-9 rounded-full flex items-center justify-center text-white/95 hover:bg-white/10">
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            ) : (
              <nav aria-label="Primary studio navigation" style={{ opacity: showFullLinks ? 1 : 0, transform: showFullLinks ? "translate3d(0,0,0)" : "translate3d(-10px,0,0)", transition: reducedMotion ? "opacity 160ms ease" : "opacity 360ms ease 200ms, transform 480ms cubic-bezier(0.22, 1, 0.36, 1) 160ms" }} className="w-full flex items-center justify-between px-1">
                {links.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  const showDivider = idx < links.length - 1 && !isActive && idx + 1 !== activeIndex;
                  return (
                    <div key={item.label} className="flex items-center">
                      <button type="button" onClick={() => handleLinkClick(idx, item)} style={{ backgroundColor: isActive ? "#FFFFFF" : "transparent", color: isActive ? "#161514" : "rgba(255,255,255,0.86)" }} className={\`h-[38px] \${isActive ? "px-4 font-semibold shadow-sm" : "px-3 font-medium hover:text-white"} rounded-full text-[13px] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all duration-300 cursor-pointer\`}>
                        {item.hasHomeIcon && <Home className="w-3.5 h-3.5" />}
                        <span>{item.label}</span>
                      </button>
                      {idx < links.length - 1 && <span aria-hidden="true" style={{ opacity: showDivider ? 0.22 : 0 }} className="h-4 w-px bg-white mx-0.5 transition-opacity" />}
                    </div>
                  );
                })}
              </nav>
            )}
          </div>

          <div className={spacerClass} />

          <div style={{ height: \`\${podSizePx}px\` }} className="rounded-full shrink-0 p-[5px] flex items-center gap-[5px]">
            <button type="button" onClick={() => onNavigate?.(ctaLabel, "#create")} style={{ backgroundColor: accentColor, color: accentInkColor }} className="h-full rounded-full px-3.5 text-[12px] sm:text-[13px] font-semibold flex items-center justify-center hover:brightness-105 whitespace-nowrap shrink-0 cursor-pointer">
              {ctaLabel}
            </button>
            <button type="button" onClick={() => onNavigate?.(ctaLabel, "#create")} aria-label={ctaLabel} style={{ backgroundColor: accentColor, color: accentInkColor, width: \`\${arrowSizePx}px\`, height: \`\${arrowSizePx}px\` }} className="rounded-full shrink-0 flex items-center justify-center hover:scale-105 transition-transform cursor-pointer">
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {isMobile && mobileMenuOpen && (
        <div style={{ backgroundColor: barColor }} className="mt-2.5 w-[min(320px,calc(100%-16px))] rounded-2xl border border-white/10 shadow-2xl p-2.5 flex flex-col gap-1 z-50">
          {links.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button key={item.label} type="button" onClick={() => handleLinkClick(idx, item)} style={{ backgroundColor: isActive ? "#FFFFFF" : "transparent", color: isActive ? "#161514" : "#F5F2EE" }} className="w-full min-h-[42px] px-3.5 rounded-xl text-[13.5px] font-medium flex items-center justify-between text-left hover:bg-white/10">
                <span className="inline-flex items-center gap-2">{item.hasHomeIcon && <Home className="w-3.5 h-3.5" />}{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  if (!includeHero) {
    return (
      <div ref={containerRef} style={{ backgroundColor: canvasColor, fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }} className={\`relative w-full rounded-2xl px-4 py-8 min-h-[140px] flex items-center justify-center \${className}\`}>
        {metaballHeader}
      </div>
    );
  }

  return (
    <section ref={containerRef} style={{ backgroundColor: canvasColor, fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }} className={\`relative w-full overflow-hidden rounded-2xl \${isMobile ? "min-h-[660px] px-4 pt-5 pb-7" : "min-h-[630px] px-6 sm:px-10 pt-6 pb-10"} flex flex-col justify-between text-[#1A1411] \${className}\`}>
      <header className="relative z-40 w-full">{metaballHeader}</header>
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center max-w-[760px] mx-auto w-full pt-8 pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#786F68] mb-3">{brandName} · Generative Video Workspace</p>
        <h1 className={\`\${isMobile ? "text-[32px] leading-[1.06]" : "text-[44px] sm:text-[52px] leading-[1.03]"} font-bold tracking-[-0.035em] [text-wrap:balance]\`}>{heroTitle}</h1>
        <p className="mt-3.5 text-[#5E5751] text-[15px] max-w-[560px] leading-[1.58]">{heroDescription}</p>
        <form onSubmit={handlePromptSubmit} className="mt-7 w-full max-w-[660px] rounded-2xl bg-white border border-[#DED8D1] shadow-md p-2.5 text-left">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="flex-1 flex items-center gap-2.5 px-2.5 py-1.5 min-w-0">
              <Sparkles className="w-4 h-4 text-[#9C6500] shrink-0" />
              <input type="text" value={promptText} onChange={(e) => setPromptText(e.target.value)} placeholder={promptPlaceholder} aria-label="AI video prompt" className="w-full bg-transparent text-[13.5px] focus:outline-none" />
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-2">
              <div className="inline-flex rounded-xl bg-[#F4F0EC] p-0.5 text-[11px] font-medium">
                {(["16:9", "9:16"] as const).map((r) => (
                  <button key={r} type="button" onClick={() => setAspectRatio(r)} className={\`px-2.5 py-1 rounded-lg \${aspectRatio === r ? "bg-white text-[#1A1411] shadow-sm font-semibold" : "text-[#6D655E]"}\`}>{r}</button>
                ))}
              </div>
              <button type="submit" style={{ backgroundColor: accentColor, color: accentInkColor }} className="min-h-[38px] px-4 py-1.5 rounded-xl text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Film className="w-3.5 h-3.5" />{generateButtonLabel}
              </button>
            </div>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-[#EFEAE4] flex flex-wrap items-center justify-between gap-2 px-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {PROMPT_PRESETS.map((preset, pIdx) => (
                <button key={pIdx} type="button" onClick={() => { setPromptText(preset); setRenderedScene({ prompt: preset, aspect: aspectRatio, presetIdx: pIdx }); }} className="text-[11px] text-[#6D655E] px-2 py-0.5 rounded-md bg-[#F7F4F0] hover:bg-[#EDE7DF] truncate max-w-[180px]">Scene {pIdx + 1}: {preset.split(",")[0]}</button>
              ))}
            </div>
            <span className="text-[11px] font-mono tabular-nums text-[#837A72]">{renderedScene.aspect} · Shot {renderedScene.presetIdx + 1}</span>
          </div>
        </form>
      </div>
    </section>
  );
};`;
};

const propsData = [
  { name: "brandName", type: "string", default: '"FrameFlow"', description: "Studio identifier paired with the hero kicker and rotating emblem pod" },
  { name: "logoUrl", type: "string", default: '""', description: "Optional custom brand logo centered inside the left circular liquid pod" },
  { name: "logoSize", type: "number", default: "38", description: "Centered logo diameter in pixels inside the circular charcoal pod (22px–44px)" },
  { name: "ctaLabel", type: "string", default: '"Start creating"', description: "Label inside the Warm Amber primary action capsule beside the arrow circle" },
  { name: "heroTitle", type: "string", default: '"Direct cinema..."', description: "Primary display headline over the warm linen #F4F0EC studio canvas" },
  { name: "heroDescription", type: "string", default: '"Turn concise script ideas..."', description: "Descriptive subcopy introducing the AI video generation prompt bar" },
  { name: "promptPlaceholder", type: "string", default: '"Describe your scene..."', description: "Input placeholder inside the interactive prompt composer bar" },
  { name: "generateButtonLabel", type: "string", default: '"Generate clip"', description: "Submit button label inside the prompt composer toolbar" },
  { name: "canvasColor", type: "string", default: '"#F4F0EC"', description: "Warm architectural linen canvas background behind the floating bar and hero" },
  { name: "barColor", type: "string", default: '"#1A1918"', description: "Deep charcoal espresso color of the SVG-bridged metaball pods" },
  { name: "accentColor", type: "string", default: '"#FF9E00"', description: "Warm Amber accent fill for the primary navbar CTA and prompt submit action" },
  { name: "links", type: "LiquidMetaballLinkItem[]", default: "5 links", description: "Navigation items rendered cleanly in the center expanding bar with active white pill" },
  { name: "includeHero", type: "boolean", default: "true", description: "Synced export scope switching between Navbar Only and complete Hero + Navbar" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for Home, ArrowRight, Sparkles, Film, Menu, and X icons; zero external animation libraries.",
  tailwind: "Works out of the box with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Load Plus Jakarta Sans (Google Fonts). Standalone TSX file with zero workspace path-alias imports required.",
  frameworks: "Built for React 18/19 + TypeScript. The dual-layer SVG feGaussianBlur + feColorMatrix gooey bridge adapts cleanly to Next.js or Vue 3.",
};

const OVERVIEW_FAQS = [
  {
    question: "Can I customize this without editing code?",
    answer:
      "Yes. Open the Customize tab below to toggle Code Export Scope (Navbar Only or Hero + Navbar), adjust Logo Size (22px–44px), upload or paste a Logo Image, edit Brand Name, Navbar CTA, Hero Title, Hero Description, Prompt Placeholder, Generate Clip label, adjust Canvas / Bar / Accent colors, and customize all Navigation Links before copying your TSX code.",
  },
  {
    question: "How does the logo rotation and desktop expansion work?",
    answer:
      "On desktop mount, the bar expands horizontally from its condensed silhouette to the full 3-pod metaball bar while the centered logo rotates one full 360° turn counter-clockwise (sweeping right-to-left) fixed inside its circular pod. Hovering the logo repeats a smooth centered spin.",
  },
  {
    question: "How does Liquid Metaball Nav adapt at 390px mobile?",
    answer:
      "On narrow screens, inline center menu links hide cleanly so only the circular logo pod, a compact hamburger trigger pod, and the amber CTA capsule remain connected via liquid necks—opening a clean floating sheet when tapped.",
  },
  {
    question: "Is Liquid Metaball Nav free?",
    answer:
      "No — Liquid Metaball Nav is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const LiquidMetaballNavPage = () => {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [codeExportScope, setCodeExportScope] = useState<"navbar" | "full">("full");
  const [key, setKey] = useState(0);

  const [brandName, setBrandName] = useState("FrameFlow");
  const [logoUrl, setLogoUrl] = useState("");
  const [logoSize, setLogoSize] = useState(38);
  const [ctaLabel, setCtaLabel] = useState("Start creating");
  const [heroTitle, setHeroTitle] = useState("Direct cinema from a single prompt.");
  const [heroDescription, setHeroDescription] = useState(
    "Turn concise script ideas into smooth AI video sequences with camera choreography, temporal lighting continuity, and instant storyboard previews."
  );
  const [promptPlaceholder, setPromptPlaceholder] = useState("Describe your scene, camera move, and lighting...");
  const [generateButtonLabel, setGenerateButtonLabel] = useState("Generate clip");
  const [canvasColor, setCanvasColor] = useState("#F4F0EC");
  const [barColor, setBarColor] = useState("#1A1918");
  const [accentColor, setAccentColor] = useState("#FF9E00");
  const [accentInkColor, setAccentInkColor] = useState("#1A1411");
  const [links, setLinks] = useState<LiquidMetaballLinkItem[]>(DEFAULT_METABALL_LINKS);

  const logoUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Liquid Metaball Nav — SVG Gooey AI Studio Navbar | AnimateKit";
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
      if (typeof reader.result === "string") setLogoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const resetDefaults = () => {
    setBrandName("FrameFlow");
    setLogoUrl("");
    setLogoSize(38);
    setCtaLabel("Start creating");
    setHeroTitle("Direct cinema from a single prompt.");
    setHeroDescription(
      "Turn concise script ideas into smooth AI video sequences with camera choreography, temporal lighting continuity, and instant storyboard previews."
    );
    setPromptPlaceholder("Describe your scene, camera move, and lighting...");
    setGenerateButtonLabel("Generate clip");
    setCanvasColor("#F4F0EC");
    setBarColor("#1A1918");
    setAccentColor("#FF9E00");
    setAccentInkColor("#1A1411");
    setLinks(DEFAULT_METABALL_LINKS);
    setCodeExportScope("full");
    setKey((k) => k + 1);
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
          <h1 className="text-2xl font-bold text-foreground">Liquid Metaball Nav</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Dual-layer SVG gooey navigation bridging a rotating logo pod, an auto-expanding link bar, and a Warm Amber action capsule over a warm-linen AI video prompt studio hero.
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#F4F0EC]">
                <LiquidMetaballNav
                  key={`${key}-mobile`}
                  brandName={brandName}
                  logoUrl={logoUrl}
                  logoSize={logoSize}
                  ctaLabel={ctaLabel}
                  heroTitle={heroTitle}
                  heroDescription={heroDescription}
                  promptPlaceholder={promptPlaceholder}
                  generateButtonLabel={generateButtonLabel}
                  canvasColor={canvasColor}
                  barColor={barColor}
                  accentColor={accentColor}
                  accentInkColor={accentInkColor}
                  links={links}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <LiquidMetaballNav
                key={`${key}-desktop`}
                brandName={brandName}
                logoUrl={logoUrl}
                logoSize={logoSize}
                ctaLabel={ctaLabel}
                heroTitle={heroTitle}
                heroDescription={heroDescription}
                promptPlaceholder={promptPlaceholder}
                generateButtonLabel={generateButtonLabel}
                canvasColor={canvasColor}
                barColor={barColor}
                accentColor={accentColor}
                accentInkColor={accentInkColor}
                links={links}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateLiquidMetaballCode({
              exportScope: codeExportScope,
              brandName,
              logoUrl,
              logoSize,
              ctaLabel,
              heroTitle,
              heroDescription,
              promptPlaceholder,
              generateButtonLabel,
              canvasColor,
              barColor,
              accentColor,
              accentInkColor,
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
        <ProOverviewSection
          kicker="Gooey SVG Bridge + AI Studio Hero"
          title="Liquid Metaball Nav — React & Tailwind CSS Connected Pod Header"
          description="Pairs an SVG metaball-bridged charcoal header bar with right-pivot logo rotation, desktop horizontal expansion, compact mobile drawer collapse, and a warm-linen AI video prompt workspace."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-8">
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Customize Liquid Metaball Nav</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Configure logo emblem, palette tokens, hero prompt copy, navigation links, and TSX export scope.
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground">
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
            </div>

            <div className="rounded-lg border border-border bg-neutral-900/60 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-white">Code Export Scope</p>
                <p className="text-[11px] text-zinc-400">Synced with Code tab — choose Navbar Only or Hero + Navbar.</p>
              </div>
              {exportToggleBar}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Brand Name</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Navbar CTA Label</Label>
                <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Generate Clip CTA</Label>
                <Input value={generateButtonLabel} onChange={(e) => setGenerateButtonLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Prompt Placeholder</Label>
                <Input value={promptPlaceholder} onChange={(e) => setPromptPlaceholder(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-xs text-zinc-300">Hero Title</Label>
                <Input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-xs text-zinc-300">Hero Description</Label>
                <Input value={heroDescription} onChange={(e) => setHeroDescription(e.target.value)} className="h-9 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="space-y-1.5">
                <Label className="text-[11px] text-muted-foreground">Canvas Bg</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={canvasColor} onChange={(e) => setCanvasColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={canvasColor} onChange={(e) => setCanvasColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] text-muted-foreground">Bar Capsule</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={barColor} onChange={(e) => setBarColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={barColor} onChange={(e) => setBarColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] text-muted-foreground">Amber Accent</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] text-muted-foreground">CTA Text Ink</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={accentInkColor} onChange={(e) => setAccentInkColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={accentInkColor} onChange={(e) => setAccentInkColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-5 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div className="space-y-2 rounded-lg">
                <Label className="text-xs font-medium text-white">Circular Pod Logo Image</Label>
                <div className="flex items-center gap-2">
                  <Input value={logoUrl.startsWith("data:") ? "" : logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="Paste logo image URL or upload..." className="h-8 text-xs" />
                  <input ref={logoUploadRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0])} />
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

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium text-white">Logo Diameter</Label>
                  <span className="text-xs font-mono tabular-nums text-primary">{logoSize}px</span>
                </div>
                <Slider
                  value={[logoSize]}
                  onValueChange={([v]) => setLogoSize(v)}
                  min={22}
                  max={44}
                  step={1}
                />
                <p className="text-[11px] text-zinc-400">
                  Defaults to 38px to balance with the circular amber CTA arrow button.
                </p>
              </div>
            </div>

            <div className="border-t border-border pt-5 space-y-2.5">
              <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-300">Navigation Menu Items</h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {links.map((l, idx) => (
                  <Input
                    key={l.href}
                    value={l.label}
                    onChange={(e) =>
                      setLinks((prev) => prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)))
                    }
                    className="h-8 text-xs"
                  />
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
          className="fixed inset-0 z-50 bg-[#F4F0EC] flex flex-col overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen liquid metaball nav preview"
        >
          <div className="fixed bottom-4 right-4 z-50">
            <Button variant="secondary" size="sm" onClick={() => setIsFullscreen(false)} className="bg-neutral-900 hover:bg-neutral-800 text-white border border-black/10 shadow-lg gap-1.5 text-xs">
              <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
            </Button>
          </div>
          <div className={viewportMode === "mobile" ? "flex-1 flex items-center justify-center min-h-screen w-full p-4 sm:p-6 bg-[#111216]" : "flex-1 flex items-stretch justify-center min-h-screen w-full"}>
            <LiquidMetaballNav
              brandName={brandName}
              logoUrl={logoUrl}
              logoSize={logoSize}
              ctaLabel={ctaLabel}
              heroTitle={heroTitle}
              heroDescription={heroDescription}
              promptPlaceholder={promptPlaceholder}
              generateButtonLabel={generateButtonLabel}
              canvasColor={canvasColor}
              barColor={barColor}
              accentColor={accentColor}
              accentInkColor={accentInkColor}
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

export default LiquidMetaballNavPage;
