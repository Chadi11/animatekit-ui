import { useState, useEffect } from "react";
import LiquidToolkitScroller, {
  DEFAULT_LIQUID_TOOLKIT_ROLES,
  ToolkitRoleItem,
} from "@/components/animations/LiquidToolkitScroller";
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

const serializeRolesForExport = (roles: ToolkitRoleItem[]) =>
  roles.map((r, i) => ({
    label: r.label,
    image:
      r.image.startsWith("http://") || r.image.startsWith("https://")
        ? r.image
        : `/images/role-${i + 1}.jpg`,
  }));

const generateLiquidToolkitScrollerCode = (params: {
  prefixLabel: string;
  bgColor: string;
  activeTextColor: string;
  inactiveTextColor: string;
  elasticity: number;
  runwayVh: number;
  roles: ToolkitRoleItem[];
}) => `import { useState, useEffect, useRef, useCallback } from "react";

export interface ToolkitRoleItem {
  label: string;
  image: string;
}

export interface LiquidToolkitScrollerProps {
  prefixLabel?: string;
  roles?: ToolkitRoleItem[];
  bgColor?: string;
  activeTextColor?: string;
  inactiveTextColor?: string;
  elasticity?: number;
  runwayVh?: number;
  className?: string;
}

const DEFAULT_ROLES: ToolkitRoleItem[] = ${JSON.stringify(serializeRolesForExport(params.roles), null, 2)};

export const LiquidToolkitScroller = ({
  prefixLabel = ${JSON.stringify(params.prefixLabel)},
  roles = DEFAULT_ROLES,
  bgColor = ${JSON.stringify(params.bgColor)},
  activeTextColor = ${JSON.stringify(params.activeTextColor)},
  inactiveTextColor = ${JSON.stringify(params.inactiveTextColor)},
  elasticity = ${params.elasticity},
  runwayVh = ${params.runwayVh},
  className = "",
}: LiquidToolkitScrollerProps) => {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [stageWidth, setStageWidth] = useState(1080);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const sEl = stageRef.current;
    if (!sEl) return;
    const measure = () => { if (sEl.clientWidth > 0) setStageWidth(sEl.clientWidth); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sEl);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const runwayEl = runwayRef.current;
    if (!runwayEl) return;
    let rafId = 0;

    const updateScroll = () => {
      const rEl = runwayRef.current;
      if (!rEl || roles.length === 0) return;
      const viewHeight = Math.max(240, window.innerHeight);
      const runwayRect = rEl.getBoundingClientRect();
      const maxTravel = Math.max(1, rEl.offsetHeight - viewHeight);
      const clamped = Math.max(0, Math.min(1, -runwayRect.top / maxTravel));
      setActiveIndex(Math.min(roles.length - 1, Math.floor(clamped * roles.length * 0.999)));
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
  }, [roles.length]);

  const jumpToRole = useCallback(
    (idx: number) => {
      const rEl = runwayRef.current;
      if (!rEl || roles.length <= 1) { setActiveIndex(idx); return; }
      const maxTravel = Math.max(1, rEl.offsetHeight - window.innerHeight);
      const deltaY = rEl.getBoundingClientRect().top + maxTravel * ((idx + 0.35) / roles.length);
      window.scrollBy({ top: deltaY, behavior: reducedMotion ? "auto" : "smooth" });
      setActiveIndex(idx);
    },
    [roles.length, reducedMotion]
  );

  const isMobile = stageWidth < 760;
  const rowSpacing = isMobile ? 40 : 56;
  const activeRole = roles[activeIndex] ?? roles[0];

  return (
    <section
      ref={runwayRef}
      style={{
        height: \`\${Math.round(900 * (runwayVh / 100))}px\`,
        backgroundColor: bgColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={\`relative w-full select-none \${className}\`}
    >
      <style>{\`
        @keyframes chadi-lts-liquid-pop {
          0% { transform: translate3d(0, 14px, 0) scaleY(\${(1 + 0.16 * elasticity).toFixed(3)}) scaleX(\${Math.max(0.82, 1 - 0.11 * elasticity).toFixed(3)}); }
          52% { transform: translate3d(0, -3px, 0) scaleY(\${Math.max(0.84, 1 - 0.09 * elasticity).toFixed(3)}) scaleX(\${(1 + 0.08 * elasticity).toFixed(3)}); }
          100% { transform: translate3d(0, 0, 0) scaleY(1) scaleX(1); }
        }
        @keyframes chadi-lts-photo-pop {
          0% { opacity: 0; transform: translate3d(0, 28px, 0) scale(0.76) rotate(-3.5deg); }
          55% { opacity: 1; transform: translate3d(0, -6px, 0) scale(1.05) rotate(1.5deg); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
        }
      \`}</style>

      <div ref={stageRef} className="sticky top-0 w-full h-screen overflow-hidden flex items-center justify-center px-5 sm:px-10 lg:px-16">
        <div className={\`w-full max-w-[1220px] mx-auto \${isMobile ? "flex flex-col items-center justify-center gap-4" : "grid grid-cols-[1.28fr_0.72fr] items-center gap-8"}\`}>
          <div className={\`relative flex \${isMobile ? "flex-col items-center justify-center w-full" : "items-center justify-start gap-6 lg:gap-10"}\`}>
            <span className={\`\${isMobile ? "mb-2 text-[12px]" : "text-[13px] lg:text-[14px]"} font-medium text-white/90 whitespace-nowrap shrink-0\`}>
              {prefixLabel}
            </span>
            <div className="relative flex items-center justify-start" style={{ height: isMobile ? "226px" : "390px", width: isMobile ? "100%" : "480px" }}>
              {roles.map((role, idx) => {
                const dist = idx - activeIndex;
                const absDist = Math.abs(dist);
                const isActive = dist === 0;
                const yPx = dist * rowSpacing;
                const xArcPx = isMobile ? -Math.round(Math.pow(absDist, 1.35) * 6) : Math.round(14 - Math.pow(absDist, 1.45) * 16);
                const fadeOpacity = absDist === 0 ? 1 : absDist === 1 ? 0.42 : absDist === 2 ? 0.28 : absDist === 3 ? 0.16 : absDist === 4 ? 0.08 : 0;

                return (
                  <button
                    key={role.label}
                    type="button"
                    onClick={() => jumpToRole(idx)}
                    style={{
                      top: "50%",
                      left: isMobile ? "50%" : "0px",
                      opacity: fadeOpacity,
                      color: isActive ? activeTextColor : inactiveTextColor,
                      transform: isMobile
                        ? \`translate3d(calc(-50% + \${xArcPx}px), calc(-50% + \${yPx}px), 0)\`
                        : \`translate3d(\${xArcPx}px, calc(-50% + \${yPx}px), 0)\`,
                      transition: reducedMotion ? "opacity 160ms ease" : "transform 520ms cubic-bezier(0.32, 1.28, 0.56, 1), opacity 320ms ease, color 260ms ease",
                    }}
                    className={\`absolute whitespace-nowrap font-medium tracking-[-0.03em] cursor-pointer \${isMobile ? "text-[25px]" : "text-[34px] lg:text-[42px]"}\`}
                  >
                    <span
                      key={isActive ? \`pop-\${activeIndex}\` : \`idle-\${idx}\`}
                      style={{
                        display: "inline-block",
                        animation: isActive && !reducedMotion ? "chadi-lts-liquid-pop 520ms cubic-bezier(0.22, 1, 0.36, 1) both" : "none",
                      }}
                    >
                      {role.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={\`relative flex items-center justify-center \${isMobile ? "order-first min-h-[176px]" : "min-h-[300px]"}\`}>
            {activeRole && (
              <div
                key={\`photo-\${activeIndex}-\${activeRole.label}\`}
                style={{ animation: reducedMotion ? "none" : "chadi-lts-photo-pop 620ms cubic-bezier(0.22, 1, 0.36, 1) both" }}
                className={\`relative overflow-hidden border border-white/15 shadow-2xl bg-neutral-900 \${isMobile ? "w-[170px] h-[194px] rounded-[22px]" : "w-[250px] h-[296px] lg:w-[276px] lg:h-[326px] rounded-[28px]"}\`}
              >
                <img src={activeRole.image} alt={activeRole.label} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LiquidToolkitScroller;`;

const propsData = [
  { name: "prefixLabel", type: "string", default: '"The creative toolkit for:"', description: "Anchored left label aligned cleanly with the spotlighted active role" },
  { name: "roles", type: "ToolkitRoleItem[]", default: "9 creative roles", description: "Stepped role list paired with curated studio photography URLs" },
  { name: "bgColor", type: "string", default: '"#151516"', description: "Deep charcoal matte studio background" },
  { name: "activeTextColor", type: "string", default: '"#FFFFFF"', description: "Pure crisp white highlight applied to the centered active role" },
  { name: "inactiveTextColor", type: "string", default: '"#424247"', description: "Muted slate tone for roles curving above and below the spotlight" },
  { name: "elasticity", type: "number", default: "1.18", description: "Controls liquid pop stretch and squash rebound on text and photographic cards" },
  { name: "runwayVh", type: "number", default: "420", description: "Sticky scroll runway distance allocated across all creative role steps" },
  { name: "forceMobile", type: "boolean", default: "false", description: "Locks layout into vertical mobile spotlight stack" },
];

const FAQ_ITEMS = [
  {
    q: "How does the curved stepped list stay aligned while scrolling?",
    a: "Each role calculates its radial offset dynamically from distance to the active index, keeping the focused role centered beside The creative toolkit for: as preceding and upcoming items arc away cleanly.",
  },
  {
    q: "Can visitors jump directly to a specific role without scrolling step by step?",
    a: "Yes. Clicking or tapping any visible role smoothly scrolls the sticky runway straight to that step and pops both the label and its matching studio photograph into spotlight.",
  },
  {
    q: "Are the white Scroll down and Scroll up cue screens exported in the Code tab?",
    a: "No. Like Liquid Rise Footer, those white boundary screens exist only in the interactive preview so you can scrub cleanly into and out of the sticky section.",
  },
  {
    q: "Can I supply my own image URLs per role?",
    a: "Yes. Each item in the roles array accepts any image path or remote photography URL alongside custom labels while keeping the elastic pop entrance synchronized.",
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

const LiquidToolkitScrollerPage = () => {
  const [prefixLabel, setPrefixLabel] = useState("The creative toolkit for:");
  const [bgColor, setBgColor] = useState("#151516");
  const [activeTextColor, setActiveTextColor] = useState("#FFFFFF");
  const [inactiveTextColor, setInactiveTextColor] = useState("#424247");
  const [elasticity, setElasticity] = useState(1.18);
  const [runwayVh, setRunwayVh] = useState(420);
  const [roles, setRoles] = useState<ToolkitRoleItem[]>(DEFAULT_LIQUID_TOOLKIT_ROLES);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Liquid Toolkit Scroller — Curved Scroll Role Stack & Photo Liquid Pop | AnimateKit";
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
    setPrefixLabel("The creative toolkit for:");
    setBgColor("#151516");
    setActiveTextColor("#FFFFFF");
    setInactiveTextColor("#424247");
    setElasticity(1.18);
    setRunwayVh(420);
    setRoles(DEFAULT_LIQUID_TOOLKIT_ROLES);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Sections</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Liquid Toolkit Scroller</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Sticky scroll-choreographed creative audience showcase pairing a curved stepped typography stack with curated studio photography cards that pop with liquid elasticity on every step.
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
                <LiquidToolkitScroller
                  key={`${key}-mobile`}
                  prefixLabel={prefixLabel}
                  bgColor={bgColor}
                  activeTextColor={activeTextColor}
                  inactiveTextColor={inactiveTextColor}
                  elasticity={elasticity}
                  runwayVh={runwayVh}
                  roles={roles}
                  forceMobile
                  className="rounded-none border-0"
                />
              </div>
            ) : (
              <LiquidToolkitScroller
                key={`${key}-desktop`}
                prefixLabel={prefixLabel}
                bgColor={bgColor}
                activeTextColor={activeTextColor}
                inactiveTextColor={inactiveTextColor}
                elasticity={elasticity}
                runwayVh={runwayVh}
                roles={roles}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateLiquidToolkitScrollerCode({
              prefixLabel,
              bgColor,
              activeTextColor,
              inactiveTextColor,
              elasticity,
              runwayVh,
              roles,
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
                Curved Scroll Audience Matrix
              </p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Liquid Toolkit Scroller — Curved Typography Stack &amp; Photo Liquid Pop
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Built for product landing pages and creative platform showcases, Liquid Toolkit Scroller locks an anchored audience intro beside a parabolic vertical typography dial—highlighting each craft from Agencies through Freelancers and You! while popping in curated editorial studio photography.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Parabolic Arc Alignment</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Distance-based horizontal curvature gently recesses surrounding roles while pushing the spotlighted role cleanly to the focal edge.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Liquid Pop Text &amp; Studio Photos</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Every step pairs buoyant squash-and-rebound label entry with a framed photographic card that springs into place synchronously.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Bidirectional Scroll &amp; Click</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Scrub forward to reveal the Scroll up outro or scroll backward smoothly—and click any visible role label to glide straight to that step.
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
                Customize Liquid Toolkit Scroller
              </h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Left Prefix Label</Label>
                <Input value={prefixLabel} onChange={(e) => setPrefixLabel(e.target.value)} maxLength={40} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Liquid Pop Elasticity <span className="text-primary ml-1 tabular-nums">{elasticity.toFixed(2)}×</span>
                </Label>
                <Slider value={[elasticity]} onValueChange={([v]) => setElasticity(v)} min={0.6} max={1.8} step={0.05} />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Scroll Runway Depth <span className="text-primary ml-1 tabular-nums">{runwayVh}vh</span>
                </Label>
                <Slider value={[runwayVh]} onValueChange={([v]) => setRunwayVh(v)} min={260} max={600} step={20} />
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
                  <Label className="text-[11px] text-muted-foreground">Active Text</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={activeTextColor} onChange={(e) => setActiveTextColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={activeTextColor} onChange={(e) => setActiveTextColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Dimmed Text</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={inactiveTextColor} onChange={(e) => setInactiveTextColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={inactiveTextColor} onChange={(e) => setInactiveTextColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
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
          aria-label="Liquid Toolkit Scroller full screen preview"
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
              <LiquidToolkitScroller
                key={`${key}-fs-mobile`}
                prefixLabel={prefixLabel}
                bgColor={bgColor}
                activeTextColor={activeTextColor}
                inactiveTextColor={inactiveTextColor}
                elasticity={elasticity}
                runwayVh={runwayVh}
                roles={roles}
                forceMobile
                useViewportScroll
              />
            </div>
          ) : (
            <LiquidToolkitScroller
              key={`${key}-fs-desktop`}
              prefixLabel={prefixLabel}
              bgColor={bgColor}
              activeTextColor={activeTextColor}
              inactiveTextColor={inactiveTextColor}
              elasticity={elasticity}
              runwayVh={runwayVh}
              roles={roles}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default LiquidToolkitScrollerPage;
