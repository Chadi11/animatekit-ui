import { useState, useEffect } from "react";
import LiquidGlassTestimonials, {
  DEFAULT_LIQUID_GLASS_TESTIMONIALS,
  TestimonialCardItem,
} from "@/components/animations/LiquidGlassTestimonials";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw } from "lucide-react";

const generateLiquidGlassTestimonialsCode = (params: {
  headlineLine1: string;
  headlineLine2: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  glassOpacity: number;
  blurPx: number;
  runwayVh: number;
  testimonials: TestimonialCardItem[];
}) => `import { useState, useEffect, useRef } from "react";

export interface TestimonialCardItem {
  quote: string;
  author: string;
  role: string;
}

export interface LiquidGlassTestimonialsProps {
  headlineLine1?: string;
  headlineLine2?: string;
  testimonials?: TestimonialCardItem[];
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  glassOpacity?: number;
  blurPx?: number;
  runwayVh?: number;
  className?: string;
}

const DEFAULT_TESTIMONIALS: TestimonialCardItem[] = ${JSON.stringify(params.testimonials, null, 2)};
const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export const LiquidGlassTestimonials = ({
  headlineLine1 = ${JSON.stringify(params.headlineLine1)},
  headlineLine2 = ${JSON.stringify(params.headlineLine2)},
  testimonials = DEFAULT_TESTIMONIALS,
  bgColor = ${JSON.stringify(params.bgColor)},
  textColor = ${JSON.stringify(params.textColor)},
  accentColor = ${JSON.stringify(params.accentColor)},
  glassOpacity = ${params.glassOpacity},
  blurPx = ${params.blurPx},
  runwayVh = ${params.runwayVh},
  className = "",
}: LiquidGlassTestimonialsProps) => {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardsTrackRef = useRef<HTMLDivElement | null>(null);

  const [progress, setProgress] = useState(0);
  const [titleActive, setTitleActive] = useState(false);
  const [decryptedLines, setDecryptedLines] = useState<[string, string]>([headlineLine1, headlineLine2]);
  const [stageWidth, setStageWidth] = useState(1080);
  const [stageHeight, setStageHeight] = useState(720);
  const [cardsHeight, setCardsHeight] = useState(540);
  const [reducedMotion, setReducedMotion] = useState(false);
  const wasTitleActiveRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const sEl = stageRef.current;
    const cEl = cardsTrackRef.current;
    if (!sEl) return;
    const measure = () => {
      if (sEl.clientWidth > 0) setStageWidth(sEl.clientWidth);
      if (sEl.clientHeight > 0) setStageHeight(sEl.clientHeight);
      if (cEl && cEl.scrollHeight > 0) setCardsHeight(cEl.scrollHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sEl);
    if (cEl) ro.observe(cEl);
    return () => ro.disconnect();
  }, [testimonials]);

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
      const raw = -runwayRect.top / maxTravel;
      setProgress(Math.max(0, Math.min(1, raw)));

      const entered = runwayRect.top <= viewHeight * 0.78;
      const exitedAbove = runwayRect.top >= viewHeight - 20;
      if (!wasTitleActiveRef.current && entered) {
        wasTitleActiveRef.current = true;
        setTitleActive(true);
      } else if (wasTitleActiveRef.current && exitedAbove) {
        wasTitleActiveRef.current = false;
        setTitleActive(false);
      }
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

  useEffect(() => {
    const l1 = headlineLine1.toUpperCase();
    const l2 = headlineLine2.toUpperCase();
    if (reducedMotion || !titleActive) {
      setDecryptedLines([l1, l2]);
      return;
    }
    const startTime = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const ratio = Math.min(1, (now - startTime) / 760);
      const renderStr = (target: string, offset: number) =>
        target
          .split("")
          .map((ch, idx) => {
            if (ch === " ") return " ";
            if (ratio >= offset + (idx / Math.max(1, target.length)) * 0.62) return ch;
            return SCRAMBLE_GLYPHS[Math.floor((now / 36 + idx * 7 + offset * 19) % SCRAMBLE_GLYPHS.length)];
          })
          .join("");
      setDecryptedLines([renderStr(l1, 0.14), renderStr(l2, 0.28)]);
      if (ratio < 1) rafId = requestAnimationFrame(tick);
      else setDecryptedLines([l1, l2]);
    };
    rafId = requestAnimationFrame(tick);
    return () => { if (rafId) cancelAnimationFrame(rafId); };
  }, [titleActive, headlineLine1, headlineLine2, reducedMotion]);

  const isMobile = stageWidth < 760;
  const cardProgress = Math.max(0, Math.min(1, (progress - 0.04) / 0.92));
  const startY = stageHeight + 48;
  const endY = -(cardsHeight + 56);
  const translateY = reducedMotion ? Math.round((stageHeight - cardsHeight) / 2) : startY + (endY - startY) * cardProgress;
  const titleFontPx = isMobile
    ? Math.max(44, Math.min(64, Math.round(stageWidth * 0.16)))
    : Math.max(82, Math.min(168, Math.round(stageWidth * 0.125)));

  return (
    <section
      ref={runwayRef}
      style={{
        height: \`\${Math.round(900 * (runwayVh / 100) * (isMobile ? 1.28 : 1))}px\`,
        backgroundColor: bgColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={\`relative w-full select-none \${className}\`}
    >
      <div ref={stageRef} className="sticky top-0 w-full h-screen overflow-hidden flex items-center justify-center">
        <div
          style={{
            color: textColor,
            fontSize: \`\${titleFontPx}px\`,
            lineHeight: 0.91,
            opacity: titleActive || reducedMotion ? 1 : 0,
            transform: titleActive || reducedMotion ? "translate3d(0,0,0) scale(1)" : "translate3d(0,18px,0) scale(0.96)",
            transition: reducedMotion ? "none" : "opacity 480ms ease, transform 620ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="relative z-0 px-4 text-center font-extrabold uppercase tracking-[-0.04em] pointer-events-none"
        >
          <span className="block">{decryptedLines[0]}</span>
          <span className="block">{decryptedLines[1]}</span>
        </div>

        <div
          ref={cardsTrackRef}
          style={{ transform: \`translate3d(0, \${translateY.toFixed(1)}px, 0)\`, willChange: "transform" }}
          className="absolute top-0 inset-x-0 z-10 px-4 sm:px-8 lg:px-10"
        >
          <div className={\`max-w-[1260px] mx-auto grid \${isMobile ? "grid-cols-1 gap-4" : "grid-cols-3 gap-5"}\`}>
            {testimonials.map((item, idx) => (
              <article
                key={\`\${item.author}-\${idx}\`}
                style={{
                  backgroundColor: \`rgba(18, 18, 21, \${glassOpacity})\`,
                  backdropFilter: \`blur(\${blurPx}px) saturate(135%)\`,
                  WebkitBackdropFilter: \`blur(\${blurPx}px) saturate(135%)\`,
                  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 18px 42px rgba(0, 0, 0, 0.45)",
                }}
                className="rounded-[18px] border border-white/[0.09] p-6 sm:p-7 flex flex-col justify-between min-h-[238px] sm:min-h-[268px]"
              >
                <div>
                  <svg width="14" height="12" viewBox="0 0 14 12" fill={accentColor} aria-hidden="true" className="mb-5">
                    <rect x="0.5" y="1" width="3.4" height="10" rx="1" />
                    <rect x="7" y="1" width="3.4" height="10" rx="1" />
                  </svg>
                  <p className="text-[13.5px] sm:text-[14.5px] leading-[1.54] text-white/95">{item.quote}</p>
                </div>
                <div className="pt-6">
                  <p className="text-[13.5px] font-semibold text-white">{item.author}</p>
                  <p className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#7E7E87] mt-0.5">{item.role}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LiquidGlassTestimonials;`;

const propsData = [
  { name: "headlineLine1", type: "string", default: '"TRUSTED"', description: "First display line centered behind the frosted glass cards" },
  { name: "headlineLine2", type: "string", default: '"FEEDBACK"', description: "Second display line decrypted cleanly on scroll entrance" },
  { name: "testimonials", type: "TestimonialCardItem[]", default: "6 client reviews", description: "Array of quotes, client names, and role strings scrolling across the backdrop" },
  { name: "bgColor", type: "string", default: '"#000000"', description: "Deep obsidian section canvas behind the pinned display headline" },
  { name: "textColor", type: "string", default: '"#FFFFFF"', description: "High-contrast white color for the centerpiece TRUSTED FEEDBACK heading" },
  { name: "accentColor", type: "string", default: '"#E85020"', description: "Vermilion color for the top-left double-bar quote emblem inside each card" },
  { name: "glassOpacity", type: "number", default: "0.56", description: "Translucent surface opacity of the frosted dark glass cards (0.25 – 0.85)" },
  { name: "blurPx", type: "number", default: "22", description: "Backdrop blur radius blurring the centered headline behind passing cards" },
  { name: "runwayVh", type: "number", default: "320", description: "Sticky scroll runway length controlling how gradually cards traverse the screen" },
  { name: "forceMobile", type: "boolean", default: "false", description: "Locks layout into single-column 390px mobile card stream" },
];

const FAQ_ITEMS = [
  {
    q: "How do the Liquid Glass cards blur TRUSTED FEEDBACK live as you scroll?",
    a: "The sticky stage fixes TRUSTED FEEDBACK dead-center on a pure black canvas while scroll progress translates a layer of translucent backdrop-blurred cards upward in front of it, naturally refracting the giant white letterforms behind each card.",
  },
  {
    q: "What happens when the user scrolls back up?",
    a: "Because card vertical offset derives directly from normalized sticky scroll progress, scrolling upward immediately drives every frosted card smoothly back downward without snapping or resetting abruptly.",
  },
  {
    q: "Are the white Scroll down and Scroll up screens included in the copied code?",
    a: "No. Those white boundary screens exist only in the live preview so you can scroll into the sticky runway and out the other side; the Code tab exports only the standalone LiquidGlassTestimonials section.",
  },
  {
    q: "Does this require GSAP ScrollTrigger or Lenis?",
    a: "Zero external scroll libraries are needed. Everything runs on CSS position: sticky paired with a single requestAnimationFrame scroll progress listener that automatically binds to nested preview boxes, fullscreen modals, or window.",
  },
];

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

const LiquidGlassTestimonialsPage = () => {
  const [headlineLine1, setHeadlineLine1] = useState("TRUSTED");
  const [headlineLine2, setHeadlineLine2] = useState("FEEDBACK");
  const [bgColor, setBgColor] = useState("#000000");
  const [textColor, setTextColor] = useState("#FFFFFF");
  const [accentColor, setAccentColor] = useState("#E85020");
  const [glassOpacity, setGlassOpacity] = useState(0.56);
  const [blurPx, setBlurPx] = useState(22);
  const [runwayVh, setRunwayVh] = useState(320);
  const [testimonials, setTestimonials] = useState<TestimonialCardItem[]>(DEFAULT_LIQUID_GLASS_TESTIMONIALS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Liquid Glass Testimonials — Pinned Scroll & Decrypted Backdrop | AnimateKit";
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
    setHeadlineLine1("TRUSTED");
    setHeadlineLine2("FEEDBACK");
    setBgColor("#000000");
    setTextColor("#FFFFFF");
    setAccentColor("#E85020");
    setGlassOpacity(0.56);
    setBlurPx(22);
    setRunwayVh(320);
    setTestimonials(DEFAULT_LIQUID_GLASS_TESTIMONIALS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Sections</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Liquid Glass Testimonials</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Pinned black testimonial runway where TRUSTED FEEDBACK decrypts into focus while frosted glass review cards glide upward across it on scroll—reversing smoothly when scrolling back up before ending on a clean Scroll up exit.
        </p>
      </div>

      {/* Preview / Code + Viewport Switcher */}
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

      {/* Preview Canvas or Standalone Section Code Export */}
      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-white">
                <LiquidGlassTestimonials
                  key={`${key}-mobile`}
                  headlineLine1={headlineLine1}
                  headlineLine2={headlineLine2}
                  bgColor={bgColor}
                  textColor={textColor}
                  accentColor={accentColor}
                  glassOpacity={glassOpacity}
                  blurPx={blurPx}
                  runwayVh={runwayVh}
                  testimonials={testimonials}
                  forceMobile
                  className="rounded-none border-0"
                />
              </div>
            ) : (
              <LiquidGlassTestimonials
                key={`${key}-desktop`}
                headlineLine1={headlineLine1}
                headlineLine2={headlineLine2}
                bgColor={bgColor}
                textColor={textColor}
                accentColor={accentColor}
                glassOpacity={glassOpacity}
                blurPx={blurPx}
                runwayVh={runwayVh}
                testimonials={testimonials}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateLiquidGlassTestimonialsCode({
              headlineLine1,
              headlineLine2,
              bgColor,
              textColor,
              accentColor,
              glassOpacity,
              blurPx,
              runwayVh,
              testimonials,
            })}
            language="tsx"
          />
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
        <article className="px-4 sm:px-6 md:px-8 pb-6 space-y-6">
          <script type="application/ld+json">{JSON.stringify(FAQ_JSON_LD)}</script>

          <section className="rounded-xl border border-border bg-card p-6 space-y-5">
            <div className="space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-widest text-primary">
                Pinned Optical Glass Choreography
              </p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Liquid Glass Testimonials — Pinned Decrypt &amp; Frosted Scroll Stream
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Designed for high-contrast agencies and creative portfolios, Liquid Glass Testimonials locks a decrypted centerpiece display heading behind two staggered rows of frosted dark glass review cards that glide upward on scroll and reverse smoothly downward when scrolling back up.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Smooth Decrypted Title</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Entering the section triggers a smooth character-by-character decrypt settle into crisp TRUSTED FEEDBACK typography centered in the stage.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Real-Time Backdrop Refraction</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Translucent 22px blurred glass cards pass directly across the fixed white letters behind them, creating authentic frosted optical depth.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Reversible Sticky Runway</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Scrubbing downward reveals all 6 testimonials before unpinning to the next section, while scrolling upward smoothly guides every card back down.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">Technical Q&amp;A</p>
              <h3 className="text-lg font-semibold text-white">Frequently Asked Questions</h3>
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
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Customize Liquid Glass Testimonials
              </h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Center Heading Line 1</Label>
                <Input value={headlineLine1} onChange={(e) => setHeadlineLine1(e.target.value)} maxLength={16} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Center Heading Line 2</Label>
                <Input value={headlineLine2} onChange={(e) => setHeadlineLine2(e.target.value)} maxLength={16} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Backdrop Blur <span className="text-primary ml-1 tabular-nums">{blurPx}px</span>
                </Label>
                <Slider value={[blurPx]} onValueChange={([v]) => setBlurPx(v)} min={8} max={36} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Card Glass Density <span className="text-primary ml-1 tabular-nums">{Math.round(glassOpacity * 100)}%</span>
                </Label>
                <Slider value={[glassOpacity]} onValueChange={([v]) => setGlassOpacity(v)} min={0.25} max={0.85} step={0.02} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Scroll Runway Depth <span className="text-primary ml-1 tabular-nums">{runwayVh}vh</span>
                </Label>
                <Slider value={[runwayVh]} onValueChange={([v]) => setRunwayVh(v)} min={220} max={460} step={20} />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Canvas</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Title Ink</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={textColor} onChange={(e) => setTextColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Quote Mark</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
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

      {/* Full Screen Overlay (Desktop or Centered Mobile 390px Frame) */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Liquid Glass Testimonials full screen preview"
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
              <LiquidGlassTestimonials
                key={`${key}-fs-mobile`}
                headlineLine1={headlineLine1}
                headlineLine2={headlineLine2}
                bgColor={bgColor}
                textColor={textColor}
                accentColor={accentColor}
                glassOpacity={glassOpacity}
                blurPx={blurPx}
                runwayVh={runwayVh}
                testimonials={testimonials}
                forceMobile
                useViewportScroll
              />
            </div>
          ) : (
            <LiquidGlassTestimonials
              key={`${key}-fs-desktop`}
              headlineLine1={headlineLine1}
              headlineLine2={headlineLine2}
              bgColor={bgColor}
              textColor={textColor}
              accentColor={accentColor}
              glassOpacity={glassOpacity}
              blurPx={blurPx}
              runwayVh={runwayVh}
              testimonials={testimonials}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default LiquidGlassTestimonialsPage;
