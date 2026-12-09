import { useState, useEffect } from "react";
import ElasticStepList, {
  DEFAULT_ELASTIC_STEPS,
  ElasticStepItem,
} from "@/components/animations/ElasticStepList";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import MediaSlotsEditor from "@/components/MediaSlotsEditor";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw } from "lucide-react";

const generateElasticStepListCode = (params: {
  headerTitle: string;
  headerDescription: string;
  bgColor: string;
  textColor: string;
  mutedColor: string;
  leadColor: string;
  fillColor: string;
  hoverTextColor: string;
  elasticity: number;
  items: ElasticStepItem[];
}) => `import { useState, useEffect, useRef } from "react";

export interface ElasticStepItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  image: string;
}

export interface ElasticStepListProps {
  items?: ElasticStepItem[];
  headerTitle?: string;
  headerDescription?: string;
  bgColor?: string;
  textColor?: string;
  mutedColor?: string;
  leadColor?: string;
  fillColor?: string;
  hoverTextColor?: string;
  elasticity?: number;
  className?: string;
}

const DEFAULT_STEPS: ElasticStepItem[] = ${JSON.stringify(params.items, null, 2)};

export const ElasticStepList = ({
  items = DEFAULT_STEPS,
  headerTitle = ${JSON.stringify(params.headerTitle)},
  headerDescription = ${JSON.stringify(params.headerDescription)},
  bgColor = ${JSON.stringify(params.bgColor)},
  textColor = ${JSON.stringify(params.textColor)},
  mutedColor = ${JSON.stringify(params.mutedColor)},
  leadColor = ${JSON.stringify(params.leadColor)},
  fillColor = ${JSON.stringify(params.fillColor)},
  hoverTextColor = ${JSON.stringify(params.hoverTextColor)},
  elasticity = ${params.elasticity},
  className = "",
}: ElasticStepListProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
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
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setContainerWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isMobile = containerWidth < 720;
  const overshoot = Math.min(1.42, 1.12 + 0.18 * elasticity).toFixed(2);
  const elasticCurve = \`cubic-bezier(0.32, \${overshoot}, 0.52, 1)\`;
  const fastEase = "cubic-bezier(0.22, 1, 0.36, 1)";

  return (
    <section
      ref={containerRef}
      style={{ backgroundColor: bgColor, color: textColor, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
      className={\`w-full select-none \${isMobile ? "px-4 py-10" : "px-8 md:px-14 py-14 md:py-20"} \${className}\`}
    >
      <div className="max-w-[1180px] mx-auto">
        <div className={\`flex \${isMobile ? "flex-col gap-3 pb-7" : "flex-row items-end justify-between gap-10 pb-10"} border-b border-black/12\`}>
          <h2 className={\`\${isMobile ? "text-2xl" : "text-3xl md:text-4xl lg:text-[42px]"} font-bold tracking-[-0.03em] leading-[1.08] max-w-md\`}>
            {headerTitle}
          </h2>
          <p style={{ color: mutedColor }} className={\`\${isMobile ? "text-xs" : "text-sm md:text-[15px] max-w-md"} leading-relaxed\`}>
            {headerDescription}
          </p>
        </div>

        <div className="divide-y divide-black/12 border-b border-black/12">
          {items.map((item, idx) => {
            const hovered = activeIdx === idx;
            const numLabel = item.stepNumber || String(idx + 1).padStart(2, "0");
            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx((cur) => (cur === idx ? null : cur))}
                onFocus={() => setActiveIdx(idx)}
                onBlur={() => setActiveIdx((cur) => (cur === idx ? null : cur))}
                onClick={() => setActiveIdx((cur) => (cur === idx ? null : idx))}
                className={\`relative overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9E00] \${isMobile ? "px-3 py-5" : "px-5 md:px-7 py-6 md:py-7"}\`}
              >
                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: leadColor,
                    transform: hovered ? "translate3d(0%, 0, 0)" : "translate3d(-102%, 0, 0)",
                    transition: reducedMotion ? "opacity 120ms ease" : hovered ? \`transform 460ms \${elasticCurve} 0ms\` : \`transform 380ms \${fastEase} 65ms\`,
                    opacity: reducedMotion ? (hovered ? 1 : 0) : 1,
                  }}
                  className="pointer-events-none absolute inset-0 will-change-transform"
                />
                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: fillColor,
                    transform: hovered ? "translate3d(0%, 0, 0)" : "translate3d(-102%, 0, 0)",
                    transition: reducedMotion ? "opacity 120ms ease" : hovered ? \`transform 490ms \${elasticCurve} 70ms\` : \`transform 360ms \${fastEase} 0ms\`,
                    opacity: reducedMotion ? (hovered ? 1 : 0) : 1,
                  }}
                  className="pointer-events-none absolute inset-0 will-change-transform"
                />
                <div className={\`relative z-10 grid \${isMobile ? "grid-cols-1 gap-1.5" : "grid-cols-12 items-center gap-6"}\`}>
                  <div className={isMobile ? "flex items-center gap-3" : "col-span-6 flex items-center gap-6"}>
                    <span style={{ color: hovered ? leadColor : mutedColor, transition: "color 220ms ease" }} className="text-xs font-mono font-semibold tracking-wider tabular-nums shrink-0">{numLabel}</span>
                    <h3 style={{ color: hovered ? hoverTextColor : textColor, transform: hovered && !reducedMotion ? "translate3d(6px, 0, 0)" : "translate3d(0, 0, 0)", transition: "color 220ms ease, transform 340ms cubic-bezier(0.22, 1, 0.36, 1)" }} className={\`\${isMobile ? "text-base" : "text-lg md:text-xl"} font-bold tracking-tight leading-snug\`}>{item.title}</h3>
                  </div>
                  <div className={isMobile ? "pl-7" : "col-span-6 flex justify-end"}>
                    <p style={{ color: hovered ? hoverTextColor : mutedColor, opacity: hovered ? 0.92 : 1, transform: hovered && !reducedMotion ? "translate3d(-4px, 0, 0)" : "translate3d(0, 0, 0)", transition: "color 220ms ease, transform 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease" }} className={\`\${isMobile ? "text-xs" : "text-[13px] md:text-sm max-w-[440px]"} leading-relaxed\`}>{item.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ElasticStepList;`;

const propsData = [
  { name: "items", type: "ElasticStepItem[]", default: "5 steps", description: "Five numbered horizontal steps with titles and right-aligned descriptions" },
  { name: "headerTitle", type: "string", default: '"How We Ship Flagship Interfaces"', description: "Left column headline above the horizontal rows" },
  { name: "headerDescription", type: "string", default: "Lead overview copy", description: "Right column overview paragraph aligned beside the header title" },
  { name: "bgColor", type: "string", default: '"#F4F0EC"', description: "Section canvas background color" },
  { name: "leadColor", type: "string", default: '"#FF9E00"', description: "Leading elastic flash fill color racing ahead across hovered rows" },
  { name: "fillColor", type: "string", default: '"#38190B"', description: "Main espresso hover fill color settling behind the amber leading wave" },
  { name: "hoverTextColor", type: "string", default: '"#F4F0EC"', description: "High-contrast ink color applied to titles and copy on hover" },
  { name: "elasticity", type: "number", default: "1.0", description: "Overshoot spring bounce multiplier matching Elastic Morph Navbar feel (0.2 – 1.6)" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "Pure React + Tailwind CSS utilities; zero third-party animation dependencies.",
  tailwind: "Works cleanly across Tailwind CSS v3.4+ and v4 utility projects.",
  fontsAndAliases: "Designed for Plus Jakarta Sans geometric display headings paired with tabular-nums indices.",
  frameworks: "Supports pointer hover, keyboard focus, and tap interaction across mobile and desktop.",
};

const OVERVIEW_FAQS = [
  {
    question: "How does the two-color elastic hover movement work?",
    answer:
      "When hovering a row, Warm Amber (#FF9E00) sweeps left-to-right across the entire strip ahead of Deep Espresso (#38190B) using an overshoot Bezier curve modeled on Elastic Morph Navbar—then retracts smoothly in inverse order on leave.",
  },
  {
    question: "Can I customize the two wipe colors, header copy, and all five steps?",
    answer:
      "Yes. Switch to the Customize tab below to edit the headline, overview, lead/fill colors, elasticity, and every step title and description before copying the updated TSX.",
  },
  {
    question: "Is Elastic Step List free?",
    answer:
      "No — Elastic Step List is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const ElasticStepListPage = () => {
  const [headerTitle, setHeaderTitle] = useState("How We Ship Flagship Interfaces");
  const [headerDescription, setHeaderDescription] = useState(
    "Every build follows a clear five-step progression pairing disciplined frontend architecture with signature tactile motion."
  );
  const [bgColor, setBgColor] = useState("#F4F0EC");
  const [textColor, setTextColor] = useState("#141210");
  const [mutedColor, setMutedColor] = useState("#665C55");
  const [leadColor, setLeadColor] = useState("#FF9E00");
  const [fillColor, setFillColor] = useState("#38190B");
  const [hoverTextColor, setHoverTextColor] = useState("#F4F0EC");
  const [elasticity, setElasticity] = useState(1.0);
  const [items, setItems] = useState<ElasticStepItem[]>(DEFAULT_ELASTIC_STEPS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Elastic Step List — Two-Color Elastic Hover Steps | AnimateKit";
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
    setHeaderTitle("How We Ship Flagship Interfaces");
    setHeaderDescription(
      "Every build follows a clear five-step progression pairing disciplined frontend architecture with signature tactile motion."
    );
    setBgColor("#F4F0EC");
    setTextColor("#141210");
    setMutedColor("#665C55");
    setLeadColor("#FF9E00");
    setFillColor("#38190B");
    setHoverTextColor("#F4F0EC");
    setElasticity(1.0);
    setItems(DEFAULT_ELASTIC_STEPS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Sections</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Elastic Step List</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Split-header section above five full-width horizontal steps where hovering sweeps Warm Amber ahead of Deep Espresso across each row using Elastic Morph Navbar physics.
        </p>
      </div>

      <div className="px-4 sm:px-6 md:px-8 pb-4 flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as "preview" | "code")} className="bg-secondary rounded-lg p-1 w-fit">
          <ToggleGroupItem value="preview" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5">
            <Eye className="h-3.5 w-3.5" /> Preview
          </ToggleGroupItem>
          <ToggleGroupItem value="code" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5">
            <Code className="h-3.5 w-3.5" /> Code
          </ToggleGroupItem>
        </ToggleGroup>

        {view === "preview" && (
          <div className="flex items-center gap-2">
            <ToggleGroup type="single" value={viewportMode} onValueChange={(v) => v && setViewportMode(v as "desktop" | "mobile")} className="bg-secondary rounded-lg p-1">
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
        )}
      </div>

      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame flush={viewportMode === "desktop"} onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#F4F0EC]">
                <ElasticStepList
                  key={`${key}-mobile`}
                  items={items}
                  headerTitle={headerTitle}
                  headerDescription={headerDescription}
                  bgColor={bgColor}
                  textColor={textColor}
                  mutedColor={mutedColor}
                  leadColor={leadColor}
                  fillColor={fillColor}
                  hoverTextColor={hoverTextColor}
                  elasticity={elasticity}
                  forceMobile
                />
              </div>
            ) : (
              <ElasticStepList
                key={`${key}-desktop`}
                items={items}
                headerTitle={headerTitle}
                headerDescription={headerDescription}
                bgColor={bgColor}
                textColor={textColor}
                mutedColor={mutedColor}
                leadColor={leadColor}
                fillColor={fillColor}
                hoverTextColor={hoverTextColor}
                elasticity={elasticity}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateElasticStepListCode({
              headerTitle,
              headerDescription,
              bgColor,
              textColor,
              mutedColor,
              leadColor,
              fillColor,
              hoverTextColor,
              elasticity,
              items,
            })}
            language="tsx"
          />
        )}
      </div>

      <div className="px-4 sm:px-6 md:px-8 pb-6 flex justify-center">
        <div role="tablist" aria-label="Component overview and customization" className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-lg shadow-black/20">
          <button type="button" role="tab" aria-selected={lowerTab === "overview"} onClick={() => setLowerTab("overview")} className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors ${lowerTab === "overview" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
            Overview
          </button>
          <button type="button" role="tab" aria-selected={lowerTab === "customize"} onClick={() => setLowerTab("customize")} className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors ${lowerTab === "customize" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
            Customize
          </button>
        </div>
      </div>

      {lowerTab === "overview" ? (
        <ProOverviewSection
          kicker="Elastic Hover Choreography"
          title="Elastic Step List — React & Tailwind CSS Two-Color Wipe Process Section"
          description="Five-step horizontal row section uniting asymmetric split editorial headings with staggered Warm Amber leading Deep Espresso elastic hover sweeps."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Elastic Step List</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Header Title</Label>
                <Input value={headerTitle} onChange={(e) => setHeaderTitle(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Header Description</Label>
                <Input value={headerDescription} onChange={(e) => setHeaderDescription(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Section Canvas</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Leading Wipe (#FF9E00)</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={leadColor} onChange={(e) => setLeadColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={leadColor} onChange={(e) => setLeadColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Main Fill (#38190B)</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={fillColor} onChange={(e) => setFillColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={fillColor} onChange={(e) => setFillColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Elasticity <span className="text-primary ml-1 tabular-nums">{elasticity.toFixed(1)}x</span>
                </Label>
                <Slider value={[elasticity]} onValueChange={([v]) => setElasticity(v)} min={0.2} max={1.6} step={0.1} />
              </div>
            </div>

            <MediaSlotsEditor
              heading="Edit Five Step Rows — Titles & Descriptions"
              items={items}
              defaultItems={DEFAULT_ELASTIC_STEPS}
              showImage={false}
              showTitle
              showDescription
              onChange={setItems}
            />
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
          aria-label="Elastic Step List full screen preview"
          className="fixed inset-0 z-50 bg-[#F4F0EC] flex items-center justify-center p-4 overflow-y-auto"
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="fixed top-4 right-4 z-[60] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
          >
            <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
          </button>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] mx-auto my-4 bg-[#F4F0EC] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
              <ElasticStepList
                key={`${key}-fs-mobile`}
                items={items}
                headerTitle={headerTitle}
                headerDescription={headerDescription}
                bgColor={bgColor}
                textColor={textColor}
                mutedColor={mutedColor}
                leadColor={leadColor}
                fillColor={fillColor}
                hoverTextColor={hoverTextColor}
                elasticity={elasticity}
                forceMobile
              />
            </div>
          ) : (
            <div className="w-full">
              <ElasticStepList
                key={`${key}-fs-desktop`}
                items={items}
                headerTitle={headerTitle}
                headerDescription={headerDescription}
                bgColor={bgColor}
                textColor={textColor}
                mutedColor={mutedColor}
                leadColor={leadColor}
                fillColor={fillColor}
                hoverTextColor={hoverTextColor}
                elasticity={elasticity}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ElasticStepListPage;
