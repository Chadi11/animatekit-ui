import { useState, useEffect } from "react";
import DarkObsidianWaveTransition, {
  DEFAULT_OBSIDIAN_STATEMENTS,
} from "@/components/animations/DarkObsidianWaveTransition";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import {
  MINIMAL_TOP_MORPH_COMPANION_CODE,
  CIRCLE_FLOOD_BUTTON_COMPANION_CODE,
} from "@/data/companionCodeSnippets";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw } from "lucide-react";

const generateObsidianWaveCode = (params: {
  brandName: string;
  heroHeadline: string;
  heroSubheadline: string;
  ctaLabel: string;
  sectionKicker: string;
  statements: string[];
  obsidianBgColor: string;
  goldInkColor: string;
  ivoryInkColor: string;
  runwayVh: number;
}) => `import { useState, useEffect, useRef } from "react";
import MinimalTopMorphNavigation from "@/components/animations/MinimalTopMorphNavigation";
import CircleFloodButton from "@/components/animations/CircleFloodButton";

export interface DarkObsidianWaveTransitionProps {
  brandName?: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  ctaLabel?: string;
  heroImageUrl?: string;
  heroContent?: React.ReactNode;
  sectionKicker?: string;
  statements?: string[];
  obsidianBgColor?: string;
  mutedInkColor?: string;
  goldInkColor?: string;
  ivoryInkColor?: string;
  runwayVh?: number;
  className?: string;
}

const DEFAULT_STATEMENTS: string[] = ${JSON.stringify(params.statements, null, 2)};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const parseHexRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return [232, 185, 56];
};

const mixRgb = (a: [number, number, number], b: [number, number, number], t: number) => {
  const f = clamp01(t);
  return \`rgb(\${Math.round(a[0] + (b[0] - a[0]) * f)}, \${Math.round(a[1] + (b[1] - a[1]) * f)}, \${Math.round(a[2] + (b[2] - a[2]) * f)})\`;
};

const sampleCubic = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
};

const buildObsidianWaveMask = (sidePct: number, peakPct: number) => {
  const pts: string[] = [];
  const halfSteps = 28;
  for (let i = 0; i <= halfSteps; i++) {
    const t = i / halfSteps;
    const x = sampleCubic(0, 22, 35, 50, t);
    const y = sampleCubic(sidePct, sidePct, peakPct, peakPct, t);
    pts.push(\`\${x.toFixed(2)}% \${y.toFixed(2)}%\`);
  }
  for (let i = 1; i <= halfSteps; i++) {
    const t = i / halfSteps;
    const x = sampleCubic(50, 65, 78, 100, t);
    const y = sampleCubic(peakPct, peakPct, sidePct, sidePct, t);
    pts.push(\`\${x.toFixed(2)}% \${y.toFixed(2)}%\`);
  }
  pts.push("100% 104%", "0% 104%");
  const s = sidePct.toFixed(2);
  const k = peakPct.toFixed(2);
  return {
    clipPolygon: \`polygon(\${pts.join(", ")})\`,
    strokePath: \`M 0 \${s} C 22 \${s}, 35 \${k}, 50 \${k} C 65 \${k}, 78 \${s}, 100 \${s}\`,
  };
};

export const DarkObsidianWaveTransition = ({
  brandName = ${JSON.stringify(params.brandName)},
  heroHeadline = ${JSON.stringify(params.heroHeadline)},
  heroSubheadline = ${JSON.stringify(params.heroSubheadline)},
  ctaLabel = ${JSON.stringify(params.ctaLabel)},
  heroImageUrl = "/images/hero-arch-studio.jpg",
  heroContent,
  sectionKicker = ${JSON.stringify(params.sectionKicker)},
  statements = DEFAULT_STATEMENTS,
  obsidianBgColor = ${JSON.stringify(params.obsidianBgColor)},
  mutedInkColor = "#3A3E4A",
  goldInkColor = ${JSON.stringify(params.goldInkColor)},
  ivoryInkColor = ${JSON.stringify(params.ivoryInkColor)},
  runwayVh = ${params.runwayVh},
  className = "",
}: DarkObsidianWaveTransitionProps) => {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const runwayEl = runwayRef.current;
    if (!runwayEl) return;
    let rafId = 0;

    const updateScroll = () => {
      const rEl = runwayRef.current;
      if (!rEl) return;
      const viewHeight = Math.max(240, window.innerHeight);
      const runwayRect = rEl.getBoundingClientRect();
      const maxTravel = Math.max(1, rEl.offsetHeight - viewHeight);
      setProgress(clamp01(-runwayRect.top / maxTravel));
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const p = reducedMotion ? 1 : progress;
  const waveT = clamp01(p / 0.48);
  const easedWave = waveT < 0.5 ? 2 * waveT * waveT : 1 - Math.pow(-2 * waveT + 2, 2) / 2;
  const crestLiftPct = Math.sin(Math.pow(waveT, 0.76) * Math.PI) * 24;

  const sidePct = Math.max(-2, 102 - easedWave * 104);
  const peakPct = Math.max(-2, sidePct - crestLiftPct);
  const waveActive = waveT > 0.004;
  const fullyCovered = waveT >= 0.992;
  const { clipPolygon, strokePath } = buildObsidianWaveMask(sidePct, peakPct);

  const inkPhase = clamp01((p - 0.4) / 0.54);
  const mutedRgb = parseHexRgb(mutedInkColor);
  const goldRgb = parseHexRgb(goldInkColor);
  const ivoryRgb = parseHexRgb(ivoryInkColor);
  const offsets = statements.reduce<number[]>((acc, _, idx) => (idx === 0 ? [0] : [...acc, acc[idx - 1] + statements[idx - 1].length + 4]), []);
  const totalUnits = statements.reduce((sum, text, idx) => sum + text.length + (idx < statements.length - 1 ? 4 : 0), 0);

  return (
    <section
      ref={runwayRef}
      style={{ height: \`\${runwayVh}vh\`, backgroundColor: "#121110", fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={\`relative w-full select-none \${className}\`}
    >
      <div className="sticky top-0 w-full h-screen overflow-hidden">
        <div style={{ transform: \`scale(\${(1 - easedWave * 0.04).toFixed(4)})\`, transformOrigin: "center top" }} className="relative z-10 w-full h-full flex flex-col justify-between bg-[#121110]">
          {heroContent ? (
            <div className="w-full h-full">{heroContent}</div>
          ) : (
            <>
              <img src={heroImageUrl} alt="Studio backdrop" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover opacity-55" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/48 to-black/65" />
              <div className="relative z-30">
                <MinimalTopMorphNavigation brandName={brandName} includeHero={false} transparentBg defaultTheme="dark" headerCtaLabel={ctaLabel} />
              </div>
              <div className="relative z-20 px-6 sm:px-14 pb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="max-w-xl">
                  <h1 className="text-[32px] sm:text-[46px] lg:text-[54px] font-extrabold uppercase tracking-[-0.035em] leading-[0.98] text-white">{heroHeadline}</h1>
                  <p style={{ fontFamily: "'Fraunces', Georgia, serif", color: goldInkColor }} className="mt-3 italic text-[20px] sm:text-[24px] leading-[1.2] max-w-md">{heroSubheadline}</p>
                </div>
                <CircleFloodButton label={ctaLabel} buttonColor="#0A0A0A" floodColor="#A16207" textColor="#FFFFFF" borderColor="rgba(232, 185, 56, 0.35)" size="lg" durationMs={900} />
              </div>
            </>
          )}
        </div>

        {waveActive && !fullyCovered && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 w-full h-full z-30">
            <path d={strokePath} fill="none" stroke={goldInkColor} strokeOpacity="0.65" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
          </svg>
        )}

        <div
          style={{
            visibility: waveActive ? "visible" : "hidden",
            clipPath: !waveActive ? "polygon(0% 102%, 100% 102%, 100% 102%, 0% 102%)" : fullyCovered ? "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" : clipPolygon,
            backgroundColor: obsidianBgColor,
            pointerEvents: waveT > 0.25 ? "auto" : "none",
          }}
          className="absolute inset-0 z-20 flex flex-col justify-between overflow-hidden"
        >
          <div aria-hidden="true" style={{ borderColor: "rgba(232, 185, 56, 0.14)" }} className="pointer-events-none absolute inset-y-0 left-4 right-4 md:left-16 md:right-16 border-x">
            <div style={{ borderColor: "rgba(232, 185, 56, 0.14)" }} className="absolute inset-x-0 top-[76px] md:top-[104px] border-t">
              <span style={{ color: goldInkColor }} className="absolute -left-[5px] -top-[7px] text-[13px] font-mono opacity-75">+</span>
              <span style={{ color: goldInkColor }} className="absolute -right-[5px] -top-[7px] text-[13px] font-mono opacity-75">+</span>
            </div>
          </div>
          <div style={{ opacity: clamp01((waveT - 0.55) / 0.35) }} className="relative z-10 flex items-center justify-between px-8 md:px-24 pt-7 md:pt-9">
            <span style={{ color: ivoryInkColor }} className="text-[19px] sm:text-[21px] font-extrabold tracking-[-0.04em]">{brandName}</span>
            <span style={{ color: goldInkColor }} className="text-[11px] font-mono uppercase tracking-[0.16em] opacity-85">{sectionKicker}</span>
          </div>
          <div className="relative z-10 flex-1 flex flex-col justify-center px-8 md:px-24 py-8">
            <div className="w-full max-w-[620px] mx-auto space-y-5 sm:space-y-7">
              {statements.map((statement, pIdx) => {
                const startOffset = offsets[pIdx] ?? 0;
                const targetRgb = pIdx === 1 ? goldRgb : ivoryRgb;
                return (
                  <p key={pIdx} style={{ fontFamily: "'Fraunces', Georgia, serif" }} className="text-[19px] sm:text-[29px] lg:text-[32px] leading-[1.26] tracking-[-0.015em]">
                    {statement.split("").map((char, cIdx) => {
                      const threshold = (startOffset + cIdx) / Math.max(1, totalUnits);
                      const lit = clamp01((inkPhase - threshold) / (4 / Math.max(1, totalUnits)));
                      return <span key={cIdx} style={{ color: mixRgb(mutedRgb, targetRgb, lit) }}>{char}</span>;
                    })}
                  </p>
                );
              })}
            </div>
          </div>
          <div className="h-8" />
        </div>
      </div>
    </section>
  );
};`;

const propsData = [
  { name: "brandName", type: "string", default: '"ChaDi Studio"', description: "Brand wordmark inside Minimal Top Morph bar and revealed manifesto header" },
  { name: "heroHeadline", type: "string", default: '"ARCHITECTURAL MOTION SYSTEMS"', description: "Bold geometric hero headline displayed over the scrimmed studio photograph" },
  { name: "heroSubheadline", type: "string", default: '"Where obsidian depth..."', description: "Fraunces italic subtitle accented in warm gold" },
  { name: "ctaLabel", type: "string", default: '"Start a Project"', description: "Label rendered inside the Circle Flood hero action pill" },
  { name: "heroContent", type: "ReactNode", default: "undefined", description: "Optional custom hero slot overriding the built-in Minimal Top Morph & Circle Flood hero" },
  { name: "sectionKicker", type: "string", default: '"Studio Manifesto"', description: "Right corner editorial caption inside the gold-crosshair obsidian grid" },
  { name: "statements", type: "string[]", default: "3 manifesto lines", description: "Spaced editorial paragraphs that illuminate letter-by-letter into ivory and gold" },
  { name: "obsidianBgColor", type: "string", default: '"#090A0C"', description: "Deep obsidian canvas swept upward by the curved wave crest" },
  { name: "goldInkColor", type: "string", default: '"#E8B938"', description: "Warm studio gold used for the crest highlight rim and centerpiece reveal" },
  { name: "ivoryInkColor", type: "string", default: '"#F4F3EF"', description: "High-contrast warm ivory ink for lead and closing manifesto lines" },
  { name: "runwayVh", type: "number", default: "420", description: "Sticky scroll runway distance controlling wave ascent and ink progression" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for the Minimal Top Morph companion header icons; zero external animation or scroll libraries.",
  tailwind: "Works out of the box with Tailwind CSS v3.4+ and v4 utility classes including backdrop-blur and CSS clip-path.",
  fontsAndAliases: "Load Plus Jakarta Sans and Fraunces (Google Fonts). Save companion imports under @/components/animations/ (or adjust the import paths).",
  frameworks: "Built for React 18/19 + TypeScript. The continuous 56-point cubic-bezier wave geometry ports cleanly to Vue 3 or vanilla scroll listeners.",
};

const OVERVIEW_FAQS = [
  {
    question: "Can I customize this without editing code?",
    answer:
      "Yes. Open the Customize tab below to edit Studio Brand, Manifesto Kicker, Hero Headline, Hero Subheadline, all three Statements (including the gold highlight line), Scroll Runway Depth (vh), and live colors for Obsidian Bg, Gold Ink, and Ivory Ink before copying your TSX code.",
  },
  {
    question: "Do I need extra dependencies or specific framework versions?",
    answer:
      "Copy DarkObsidianWaveTransition alongside the two bundled companion files below (MinimalTopMorphNavigation and CircleFloodButton) or pass your own JSX into the heroContent prop. Only React 18+, Tailwind CSS, and lucide-react are needed.",
  },
  {
    question: "Is Dark Obsidian Wave free?",
    answer:
      "No — Dark Obsidian Wave is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
  {
    question: "How is the fine gold highlight line synchronized without navbar overlap?",
    answer:
      "The wave mask and gold stroke share one continuous inline CSS polygon() calculation driven straight from sticky scroll progress, preventing browser clipPath coordinate snap-jumps while reversing smoothly upward.",
  },
];

const DarkObsidianWaveTransitionPage = () => {
  const [brandName, setBrandName] = useState("ChaDi Studio");
  const [heroHeadline, setHeroHeadline] = useState("ARCHITECTURAL MOTION SYSTEMS");
  const [heroSubheadline, setHeroSubheadline] = useState("Where obsidian depth meets luminous gold ink craft");
  const [ctaLabel, setCtaLabel] = useState("Start a Project");
  const [sectionKicker, setSectionKicker] = useState("Studio Manifesto");
  const [line1, setLine1] = useState(DEFAULT_OBSIDIAN_STATEMENTS[0]);
  const [line2, setLine2] = useState(DEFAULT_OBSIDIAN_STATEMENTS[1]);
  const [line3, setLine3] = useState(DEFAULT_OBSIDIAN_STATEMENTS[2]);
  const [obsidianBgColor, setObsidianBgColor] = useState("#090A0C");
  const [goldInkColor, setGoldInkColor] = useState("#E8B938");
  const [ivoryInkColor, setIvoryInkColor] = useState("#F4F3EF");
  const [runwayVh, setRunwayVh] = useState(420);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  const statements = [line1, line2, line3].filter(Boolean);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Dark Obsidian Wave — Obsidian Crest & Gold Ink Scroll Reveal | AnimateKit";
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

  const resetDefaults = () => {
    setBrandName("ChaDi Studio");
    setHeroHeadline("ARCHITECTURAL MOTION SYSTEMS");
    setHeroSubheadline("Where obsidian depth meets luminous gold ink craft");
    setCtaLabel("Start a Project");
    setSectionKicker("Studio Manifesto");
    setLine1(DEFAULT_OBSIDIAN_STATEMENTS[0]);
    setLine2(DEFAULT_OBSIDIAN_STATEMENTS[1]);
    setLine3(DEFAULT_OBSIDIAN_STATEMENTS[2]);
    setObsidianBgColor("#090A0C");
    setGoldInkColor("#E8B938");
    setIvoryInkColor("#F4F3EF");
    setRunwayVh(420);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">
          Section Transitions
        </p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Dark Obsidian Wave</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Nocturnal companion transition pairing a dark studio hero with a gold-rimmed rising obsidian crest and bidirectional ivory-and-gold letter-by-letter reveal.
        </p>
      </div>

      {/* Toolbar */}
      <div className="px-4 sm:px-6 md:px-8 pb-4 flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(v) => v && setView(v as "preview" | "code")}
          className="bg-secondary rounded-lg p-1 w-fit"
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

      {/* Preview / Code */}
      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-white">
                <DarkObsidianWaveTransition
                  key={`${key}-mobile`}
                  brandName={brandName}
                  heroHeadline={heroHeadline}
                  heroSubheadline={heroSubheadline}
                  ctaLabel={ctaLabel}
                  sectionKicker={sectionKicker}
                  statements={statements}
                  obsidianBgColor={obsidianBgColor}
                  goldInkColor={goldInkColor}
                  ivoryInkColor={ivoryInkColor}
                  runwayVh={runwayVh}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <DarkObsidianWaveTransition
                key={`${key}-desktop`}
                brandName={brandName}
                heroHeadline={heroHeadline}
                heroSubheadline={heroSubheadline}
                ctaLabel={ctaLabel}
                sectionKicker={sectionKicker}
                statements={statements}
                obsidianBgColor={obsidianBgColor}
                goldInkColor={goldInkColor}
                ivoryInkColor={ivoryInkColor}
                runwayVh={runwayVh}
              />
            )}
          </PreviewFrame>
        ) : (
          <div className="space-y-6">
            <CodeBlock
              code={generateObsidianWaveCode({
                brandName,
                heroHeadline,
                heroSubheadline,
                ctaLabel,
                sectionKicker,
                statements,
                obsidianBgColor,
                goldInkColor,
                ivoryInkColor,
                runwayVh,
              })}
              language="tsx"
            />

            <div className="space-y-4 pt-2">
              <div className="space-y-1">
                <p className="text-[10px] font-mono uppercase tracking-widest text-primary">
                  Companion Sub-Components (Required Unless Passing heroContent)
                </p>
                <p className="text-xs text-[#B5B5BD] max-w-2xl leading-relaxed">
                  Save these two companion modules at the exact paths imported above, or pass your own custom hero JSX via the <code className="text-foreground">heroContent</code> prop.
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-mono text-zinc-300">src/components/animations/MinimalTopMorphNavigation.tsx</p>
                <CodeBlock code={MINIMAL_TOP_MORPH_COMPANION_CODE} language="tsx" />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-mono text-zinc-300">src/components/animations/CircleFloodButton.tsx</p>
                <CodeBlock code={CIRCLE_FLOOD_BUTTON_COMPANION_CODE} language="tsx" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Overview / Customize Switcher */}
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
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              lowerTab === "overview"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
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
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            }`}
          >
            Customize
          </button>
        </div>
      </div>

      {lowerTab === "overview" ? (
        <ProOverviewSection
          kicker="Obsidian Crest + Gold Ink Sweep"
          title="Dark Obsidian Wave — Nocturnal Studio Transition"
          description="Pairs an atmospheric architectural hero featuring Minimal Top Morph and Circle Flood Button with a gold-lined rising obsidian crest and spaced manifesto typography illuminated letter by letter in warm gold and ivory."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Customize Dark Obsidian Wave
              </h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Studio Brand</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} maxLength={24} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Manifesto Kicker</Label>
                <Input value={sectionKicker} onChange={(e) => setSectionKicker(e.target.value)} maxLength={32} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero Headline</Label>
                <Input value={heroHeadline} onChange={(e) => setHeroHeadline(e.target.value)} maxLength={60} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero Subheadline</Label>
                <Input value={heroSubheadline} onChange={(e) => setHeroSubheadline(e.target.value)} maxLength={90} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Statement 1</Label>
                <Input value={line1} onChange={(e) => setLine1(e.target.value)} maxLength={140} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Statement 2 (Gold Highlight)</Label>
                <Input value={line2} onChange={(e) => setLine2(e.target.value)} maxLength={140} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Statement 3</Label>
                <Input value={line3} onChange={(e) => setLine3(e.target.value)} maxLength={140} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Scroll Runway Depth <span className="text-primary ml-1 tabular-nums">{runwayVh}vh</span>
                </Label>
                <Slider value={[runwayVh]} onValueChange={([v]) => setRunwayVh(v)} min={280} max={600} step={20} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Obsidian Bg</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={obsidianBgColor} onChange={(e) => setObsidianBgColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={obsidianBgColor} onChange={(e) => setObsidianBgColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Gold Ink</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={goldInkColor} onChange={(e) => setGoldInkColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={goldInkColor} onChange={(e) => setGoldInkColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Ivory Ink</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={ivoryInkColor} onChange={(e) => setIvoryInkColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={ivoryInkColor} onChange={(e) => setIvoryInkColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-12">
        <PropsTable props={propsData} />
      </div>

      {/* Full Screen Overlay */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dark Obsidian Wave full screen preview"
          className={`fixed inset-0 z-50 overflow-y-auto flex flex-col ${
            viewportMode === "mobile" ? "bg-neutral-950 items-center" : "bg-white"
          }`}
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="fixed top-4 right-4 z-[60] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Exit Full Screen
          </button>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] mx-auto bg-white sm:border-x-[6px] sm:border-neutral-800 shadow-2xl overflow-x-clip shrink-0">
              <DarkObsidianWaveTransition
                key={`${key}-fs-mobile`}
                brandName={brandName}
                heroHeadline={heroHeadline}
                heroSubheadline={heroSubheadline}
                ctaLabel={ctaLabel}
                sectionKicker={sectionKicker}
                statements={statements}
                obsidianBgColor={obsidianBgColor}
                goldInkColor={goldInkColor}
                ivoryInkColor={ivoryInkColor}
                runwayVh={runwayVh}
                forceMobile
                useViewportScroll
              />
            </div>
          ) : (
            <DarkObsidianWaveTransition
              key={`${key}-fs-desktop`}
              brandName={brandName}
              heroHeadline={heroHeadline}
              heroSubheadline={heroSubheadline}
              ctaLabel={ctaLabel}
              sectionKicker={sectionKicker}
              statements={statements}
              obsidianBgColor={obsidianBgColor}
              goldInkColor={goldInkColor}
              ivoryInkColor={ivoryInkColor}
              runwayVh={runwayVh}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default DarkObsidianWaveTransitionPage;
