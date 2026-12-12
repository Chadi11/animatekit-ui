import { useState, useEffect } from "react";
import KineticLetterScroll from "@/components/animations/KineticLetterScroll";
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
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw } from "lucide-react";

const generateKineticLetterScrollCode = (params: {
  eyebrow: string;
  statement: string;
  scrollDownLabel: string;
  scrollUpTitle: string;
  scrollUpSubtitle: string;
  bgColor: string;
  unrevealedColor: string;
  activeOrangeColor: string;
  settledColor: string;
  popHeightPx: number;
  runwayVh: number;
}) => `import { useState, useEffect, useRef } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

export interface KineticLetterScrollProps {
  eyebrow?: string;
  statement?: string;
  scrollDownLabel?: string;
  scrollUpTitle?: string;
  scrollUpSubtitle?: string;
  bgColor?: string;
  unrevealedColor?: string;
  activeOrangeColor?: string;
  settledColor?: string;
  popHeightPx?: number;
  runwayVh?: number;
  className?: string;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const parseHexRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return [255, 85, 0];
};

const mixRgb = (a: [number, number, number], b: [number, number, number], t: number) => {
  const f = clamp01(t);
  return \`rgb(\${Math.round(a[0] + (b[0] - a[0]) * f)}, \${Math.round(a[1] + (b[1] - a[1]) * f)}, \${Math.round(a[2] + (b[2] - a[2]) * f)})\`;
};

export const KineticLetterScroll = ({
  eyebrow = ${JSON.stringify(params.eyebrow)},
  statement = ${JSON.stringify(params.statement)},
  scrollDownLabel = ${JSON.stringify(params.scrollDownLabel)},
  scrollUpTitle = ${JSON.stringify(params.scrollUpTitle)},
  scrollUpSubtitle = ${JSON.stringify(params.scrollUpSubtitle)},
  bgColor = ${JSON.stringify(params.bgColor)},
  unrevealedColor = ${JSON.stringify(params.unrevealedColor)},
  activeOrangeColor = ${JSON.stringify(params.activeOrangeColor)},
  settledColor = ${JSON.stringify(params.settledColor)},
  popHeightPx = ${params.popHeightPx},
  runwayVh = ${params.runwayVh},
  className = "",
}: KineticLetterScrollProps) => {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = runwayRef.current;
    if (!el) return;
    let cur = el.parentElement;
    let root: HTMLElement | null = null;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const oy = window.getComputedStyle(cur).overflowY;
      if ((oy === "auto" || oy === "scroll" || oy === "overlay") && cur.scrollHeight > cur.clientHeight + 2) {
        root = cur;
        break;
      }
      cur = cur.parentElement;
    }
    const target: HTMLElement | Window = root ?? window;
    const onScroll = () => {
      const rRect = el.getBoundingClientRect();
      if (target === window) {
        const maxTravel = Math.max(1, el.offsetHeight - window.innerHeight);
        setProgress(clamp01(-rRect.top / maxTravel));
      } else {
        const pRect = (target as HTMLElement).getBoundingClientRect();
        const maxTravel = Math.max(1, el.offsetHeight - pRect.height);
        setProgress(clamp01((pRect.top - rRect.top) / maxTravel));
      }
    };
    onScroll();
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const unrevealedRgb = parseHexRgb(unrevealedColor);
  const orangeRgb = parseHexRgb(activeOrangeColor);
  const settledRgb = parseHexRgb(settledColor);
  const emberRgb: [number, number, number] = [
    Math.round(orangeRgb[0] * 0.45),
    Math.round(orangeRgb[1] * 0.42),
    Math.round(orangeRgb[2] * 0.25),
  ];

  const words = statement.split(/(\\s+)/);
  let totalChars = 0;
  for (const w of words) if (!/^\\s+$/.test(w)) totalChars += w.length;

  const windowSpan = 0.2;
  const travelSpan = 1 - windowSpan;
  let globalIdx = 0;

  return (
    <div style={{ backgroundColor: bgColor }} className={\`w-full select-none \${className}\`}>
      <section ref={runwayRef} style={{ height: \`\${runwayVh}vh\` }} className="relative w-full">
        <div className="sticky top-0 w-full h-screen flex flex-col items-center justify-center px-6 md:px-14">
          <div className="w-full max-w-[1040px] mx-auto text-center">
            <p style={{ color: settledColor }} className="text-xs font-bold uppercase tracking-[0.2em] mb-6">
              {eyebrow}
            </p>
            <h2
              style={{ fontFamily: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif" }}
              className="text-3xl sm:text-4xl lg:text-[54px] font-bold tracking-[-0.03em] leading-[1.08]"
            >
              {words.map((token, tokenIdx) => {
                if (/^\\s+$/.test(token)) return <span key={\`sp-\${tokenIdx}\`}>{" "}</span>;
                return (
                  <span key={\`w-\${tokenIdx}\`} className="inline-block whitespace-nowrap">
                    {Array.from(token).map((ch, charPos) => {
                      const idx = globalIdx++;
                      const normStart = totalChars > 1 ? (idx / (totalChars - 1)) * travelSpan : 0;
                      const localT = clamp01((progress - normStart) / windowSpan);

                      let color = unrevealedColor;
                      let liftY = 0;
                      let scale = 1;

                      if (localT > 0 && localT < 1) {
                        if (localT <= 0.42) {
                          const easeOut = 1 - Math.pow(1 - localT / 0.42, 2.4);
                          color = mixRgb(unrevealedRgb, orangeRgb, easeOut);
                          liftY = -popHeightPx * easeOut;
                          scale = 1 + 0.08 * easeOut;
                        } else if (localT <= 0.72) {
                          const holdT = (localT - 0.42) / 0.3;
                          color = mixRgb(orangeRgb, emberRgb, holdT);
                          liftY = -popHeightPx * (1 - holdT * 0.45);
                          scale = 1 + 0.08 * (1 - holdT * 0.45);
                        } else {
                          const settleT = (localT - 0.72) / 0.28;
                          const easeSettle = settleT * settleT * (3 - 2 * settleT);
                          color = mixRgb(emberRgb, settledRgb, easeSettle);
                          liftY = -popHeightPx * 0.55 * (1 - easeSettle);
                          scale = 1 + 0.044 * (1 - easeSettle);
                        }
                      } else if (localT >= 1) {
                        color = settledColor;
                      }

                      return (
                        <span
                          key={\`c-\${tokenIdx}-\${charPos}\`}
                          style={{
                            display: "inline-block",
                            color,
                            transform: \`translate3d(0, \${liftY.toFixed(2)}px, 0) scale(\${scale.toFixed(4)})\`,
                          }}
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </span>
                );
              })}
            </h2>
          </div>

          <div
            style={{ opacity: progress < 0.05 ? 1 : Math.max(0, 1 - (progress - 0.05) * 14) }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#7A6356]"
          >
            <span>{scrollDownLabel}</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </div>
        </div>
      </section>

      <section
        style={{ backgroundColor: settledColor, color: bgColor, fontFamily: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif" }}
        className="w-full h-screen px-6 flex items-center justify-center text-center"
      >
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="inline-flex items-center gap-3 text-current hover:text-[#FF5500] transition-colors"
        >
          <ArrowUp className="w-6 h-6" />
          <span className="text-3xl md:text-4xl font-bold tracking-[-0.025em]">{scrollUpTitle}</span>
        </button>
      </section>
    </div>
  );
};

export default KineticLetterScroll;`;

const propsData = [
  { name: "eyebrow", type: "string", default: '"STUDIO MANIFESTO"', description: "Small uppercase header anchored cleanly above the statement." },
  { name: "statement", type: "string", default: '"We craft interfaces..."', description: "Primary passage split into per-character GPU-animated spans." },
  { name: "bgColor", type: "string", default: '"#FBF2EB"', description: "Warm cream editorial background surface color." },
  { name: "unrevealedColor", type: "string", default: '"#FBB08C"', description: "Soft peach resting ink before the scroll wave reaches each character." },
  { name: "activeOrangeColor", type: "string", default: '"#FF5500"', description: "Vivid orange ink peak while each character lifts upward." },
  { name: "settledColor", type: "string", default: '"#0D0D0F"', description: "Final deep obsidian black ink after each character settles down." },
  { name: "popHeightPx", type: "number", default: "11", description: "Vertical upward lift distance per letter at peak pop." },
  { name: "runwayVh", type: "number", default: "240", description: "Vertical scroll distance mapped across the full character sweep." },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "React 18+ and lucide-react for directional arrows — zero Framer Motion or GSAP.",
  tailwind: "Works directly with Tailwind CSS utility spacing and responsive type breakpoints.",
  fontsAndAliases: "Uses Bricolage Grotesque display face with Plus Jakarta Sans UI typography.",
  frameworks: "Compatible with Vite, Next.js App Router, and custom scrollable preview wrappers.",
};

const OVERVIEW_FAQS = [
  {
    question: "How does each character pop up and return cleanly back down on scroll?",
    answer: "Each character derives a local 0-to-1 window from the overall scroll progress: the first half lifts upward in vivid orange, and the second half eases smoothly back to zero offset while settling into crisp obsidian black.",
  },
  {
    question: "Does scrolling back up reverse the wave smoothly?",
    answer: "Yes. Because every character offset and RGB color mixes continuously from scroll position with zero timers, scrolling up unwinds every letter smoothly in reverse.",
  },
];

const KineticLetterScrollPage = () => {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  const [eyebrow, setEyebrow] = useState("STUDIO MANIFESTO");
  const [statement, setStatement] = useState(
    "We craft interfaces built to feel alive in your hands. Every detail earns attention through rhythm, tactile pacing, and clean precision — turning ordinary products into unforgettable experiences."
  );
  const [scrollDownLabel, setScrollDownLabel] = useState("Scroll down");
  const [scrollUpTitle, setScrollUpTitle] = useState("Scroll up");
  const [scrollUpSubtitle, setScrollUpSubtitle] = useState(
    "Reverse smoothly through every letter back to the top"
  );
  const [bgColor, setBgColor] = useState("#FBF2EB");
  const [unrevealedColor, setUnrevealedColor] = useState("#FBB08C");
  const [activeOrangeColor, setActiveOrangeColor] = useState("#FF5500");
  const [settledColor, setSettledColor] = useState("#0D0D0F");
  const [popHeightPx, setPopHeightPx] = useState(11);
  const [runwayVh, setRunwayVh] = useState(240);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Kinetic Letter Scroll — Pro Sections | AnimateKit UI";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFullscreen]);

  const resetDefaults = () => {
    setEyebrow("STUDIO MANIFESTO");
    setStatement(
      "We craft interfaces built to feel alive in your hands. Every detail earns attention through rhythm, tactile pacing, and clean precision — turning ordinary products into unforgettable experiences."
    );
    setScrollDownLabel("Scroll down");
    setScrollUpTitle("Scroll up");
    setScrollUpSubtitle("Reverse smoothly through every letter back to the top");
    setBgColor("#FBF2EB");
    setUnrevealedColor("#FBB08C");
    setActiveOrangeColor("#FF5500");
    setSettledColor("#0D0D0F");
    setPopHeightPx(11);
    setRunwayVh(240);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">
          Sections
        </p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Kinetic Letter Scroll</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Editorial warm-cream scroll statement where each letter rises smoothly with vivid orange ink on scroll before cooling and settling back down into crisp black typography ahead of a Scroll up band.
        </p>
      </div>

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

      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame flush={viewportMode === "desktop"} onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#FBF2EB]">
                <KineticLetterScroll
                  key={`${key}-mobile`}
                  eyebrow={eyebrow}
                  statement={statement}
                  scrollDownLabel={scrollDownLabel}
                  scrollUpTitle={scrollUpTitle}
                  scrollUpSubtitle={scrollUpSubtitle}
                  bgColor={bgColor}
                  unrevealedColor={unrevealedColor}
                  activeOrangeColor={activeOrangeColor}
                  settledColor={settledColor}
                  popHeightPx={popHeightPx}
                  runwayVh={runwayVh}
                  forceMobile
                />
              </div>
            ) : (
              <KineticLetterScroll
                key={`${key}-desktop`}
                eyebrow={eyebrow}
                statement={statement}
                scrollDownLabel={scrollDownLabel}
                scrollUpTitle={scrollUpTitle}
                scrollUpSubtitle={scrollUpSubtitle}
                bgColor={bgColor}
                unrevealedColor={unrevealedColor}
                activeOrangeColor={activeOrangeColor}
                settledColor={settledColor}
                popHeightPx={popHeightPx}
                runwayVh={runwayVh}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateKineticLetterScrollCode({
              eyebrow,
              statement,
              scrollDownLabel,
              scrollUpTitle,
              scrollUpSubtitle,
              bgColor,
              unrevealedColor,
              activeOrangeColor,
              settledColor,
              popHeightPx,
              runwayVh,
            })}
            language="tsx"
          />
        )}
      </div>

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
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              lowerTab === "overview"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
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
              lowerTab === "customize"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Customize
          </button>
        </div>
      </div>

      {lowerTab === "overview" ? (
        <ProOverviewSection
          kicker="Per-Character Scroll Wave"
          title="Kinetic Letter Scroll — Orange Pop-Up & Black Ink Return"
          description="Opens cleanly on warm cream editorial copy with soft peach characters that rise letter by letter in vibrant orange during scroll before returning effortlessly into crisp obsidian black ink."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Customize Kinetic Letter Scroll
              </h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Eyebrow Title</Label>
                <Input value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} maxLength={40} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Closing Heading</Label>
                <Input value={scrollUpTitle} onChange={(e) => setScrollUpTitle(e.target.value)} maxLength={40} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Main Statement Copy</Label>
                <Input value={statement} onChange={(e) => setStatement(e.target.value)} maxLength={260} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Scroll Down Label</Label>
                <Input value={scrollDownLabel} onChange={(e) => setScrollDownLabel(e.target.value)} maxLength={32} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Scroll Up Subtitle</Label>
                <Input value={scrollUpSubtitle} onChange={(e) => setScrollUpSubtitle(e.target.value)} maxLength={120} className="h-8 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Background</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Soft Peach</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={unrevealedColor} onChange={(e) => setUnrevealedColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={unrevealedColor} onChange={(e) => setUnrevealedColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Pop Orange</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={activeOrangeColor} onChange={(e) => setActiveOrangeColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={activeOrangeColor} onChange={(e) => setActiveOrangeColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Settled Black</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={settledColor} onChange={(e) => setSettledColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={settledColor} onChange={(e) => setSettledColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Pop Lift <span className="text-primary ml-1 tabular-nums">{popHeightPx}px</span>
                </Label>
                <Slider value={[popHeightPx]} onValueChange={([v]) => setPopHeightPx(v)} min={4} max={20} step={1} />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-12">
        <PropsTable props={propsData} />
      </div>

      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Kinetic Letter Scroll full screen preview"
          className={`fixed inset-0 z-50 overflow-y-auto ${
            viewportMode === "mobile" ? "bg-neutral-950" : "bg-[#FBF2EB]"
          }`}
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="fixed top-4 right-4 z-[60] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
          >
            <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
          </button>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] mx-auto bg-[#FBF2EB] sm:border-x-[6px] sm:border-neutral-800 shadow-2xl overflow-x-clip">
              <KineticLetterScroll
                key={`${key}-fs-mobile`}
                eyebrow={eyebrow}
                statement={statement}
                scrollDownLabel={scrollDownLabel}
                scrollUpTitle={scrollUpTitle}
                scrollUpSubtitle={scrollUpSubtitle}
                bgColor={bgColor}
                unrevealedColor={unrevealedColor}
                activeOrangeColor={activeOrangeColor}
                settledColor={settledColor}
                popHeightPx={popHeightPx}
                runwayVh={runwayVh}
                forceMobile
                useViewportScroll
              />
            </div>
          ) : (
            <KineticLetterScroll
              key={`${key}-fs-desktop`}
              eyebrow={eyebrow}
              statement={statement}
              scrollDownLabel={scrollDownLabel}
              scrollUpTitle={scrollUpTitle}
              scrollUpSubtitle={scrollUpSubtitle}
              bgColor={bgColor}
              unrevealedColor={unrevealedColor}
              activeOrangeColor={activeOrangeColor}
              settledColor={settledColor}
              popHeightPx={popHeightPx}
              runwayVh={runwayVh}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default KineticLetterScrollPage;
