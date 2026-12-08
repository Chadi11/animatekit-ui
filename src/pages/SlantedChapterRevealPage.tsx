import { useState, useEffect, useRef } from "react";
import SlantedChapterReveal, { DEFAULT_SLANTED_STORIES } from "@/components/animations/SlantedChapterReveal";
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

const generateSlantedChapterRevealCode = (params: {
  brandMarkLabel: string;
  logoUrl: string;
  cardAuthor: string;
  cardTitle: string;
  cardBody: string;
  cardLinkLabel: string;
  chapter1HeadlineTop: string;
  chapter1HeadlineBottom: string;
  chapter1LeftCopy: string;
  chapter1RightCopy: string;
  chapter2HeadlineTop: string;
  chapter2HeadlineBottom: string;
  chapter2Subtitle: string;
  chapter3Prompt: string;
  ctaLabel: string;
  lavenderStartColor: string;
  lavenderEndColor: string;
  cardBgColor: string;
  inkColor: string;
  runwayVh: number;
}) => `import { useState, useEffect, useLayoutEffect, useRef } from "react";

export interface SlantedChapterStory {
  number: string;
  kicker: string;
  title: string;
  note: string;
  image: string;
}

export interface SlantedChapterRevealProps {
  brandMarkLabel?: string;
  logoUrl?: string;
  cardAuthor?: string;
  cardTitle?: string;
  cardBody?: string;
  cardLinkLabel?: string;
  chapter1Kicker?: string;
  chapter1Tag?: string;
  chapter1HeadlineTop?: string;
  chapter1HeadlineBottom?: string;
  chapter1LeftCopy?: string;
  chapter1RightCopy?: string;
  chapter2Kicker?: string;
  chapter2Tag?: string;
  chapter2HeadlineTop?: string;
  chapter2HeadlineBottom?: string;
  chapter2Subtitle?: string;
  stories?: SlantedChapterStory[];
  chapter3Kicker?: string;
  chapter3Tag?: string;
  chapter3Prompt?: string;
  chapter3LeftCopy?: string;
  chapter3RightCopy?: string;
  ctaLabel?: string;
  lavenderStartColor?: string;
  lavenderEndColor?: string;
  cardBgColor?: string;
  inkColor?: string;
  runwayVh?: number;
  forceMobile?: boolean;
  onCtaClick?: () => void;
  onExploreClick?: () => void;
  className?: string;
}

const DEFAULT_STORIES: SlantedChapterStory[] = [
  { number: "01", kicker: "Sprint Moment", title: "Around a late candlelit table.", note: "You stepped away for dinner with your notebook; two hours of conversation reshaped your entire creative direction.", image: "/images/story-01.jpg" },
  { number: "02", kicker: "Night Walk", title: "Standing out by quiet midnight water.", note: "No feeds, no notifications—just coastal wind and a clear sixty-second voice note recorded before sleep.", image: "/images/story-02.jpg" },
  { number: "03", kicker: "Side Street", title: "A warm doorway you almost passed.", note: "Turning down one unfamiliar block gave your visual log its signature golden-hour texture study.", image: "/images/story-03.jpg" },
  { number: "04", kicker: "Quiet Horizon", title: "Four minutes out on the evening pier.", note: "Stepping outside with a timer broke weeks of creative hesitation before publishing your final sprint drop.", image: "/images/story-04.jpg" },
  { number: "05", kicker: "Sprint Wrap", title: "Coming back with a finished piece.", note: "Not another saved moodboard—an actual artifact built, documented, and shared in forty-eight hours.", image: "/images/story-05.jpg" },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const BrandEmblem = ({ logoUrl, brandName, size = "sm", tone = "plum" }: { logoUrl?: string; brandName: string; size?: "sm" | "lg"; tone?: "plum" | "amber" }) => {
  const boxClass = size === "lg" ? "w-9 h-9 sm:w-11 sm:h-11 rounded-xl p-1.5" : "w-7 h-7 rounded-lg p-1";
  if (logoUrl) {
    return (
      <span className={\`inline-flex items-center justify-center overflow-hidden border border-black/10 bg-white shadow-sm shrink-0 align-middle \${boxClass}\`}>
        <img src={logoUrl} alt={\`\${brandName} emblem\`} referrerPolicy="no-referrer" className="w-full h-full object-contain rounded" />
      </span>
    );
  }
  return (
    <span className={\`inline-flex items-center justify-center shrink-0 align-middle shadow-sm \${boxClass} \${tone === "amber" ? "bg-[#F5D66B] text-[#3B2608]" : "bg-[#E7CEFA] text-[#3A1B47]"}\`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
        <path d="M4 13.5h3.5l2.3-6.5 3.4 10 2.6-6.5 1.8 3H20" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
};

export const SlantedChapterReveal = ({
  brandMarkLabel = ${JSON.stringify(params.brandMarkLabel)},
  logoUrl = ${serializeAssetRef(params.logoUrl, "/images/brand-mark.png")},
  cardAuthor = ${JSON.stringify(params.cardAuthor)},
  cardTitle = ${JSON.stringify(params.cardTitle)},
  cardBody = ${JSON.stringify(params.cardBody)},
  cardLinkLabel = ${JSON.stringify(params.cardLinkLabel)},
  chapter1Kicker = "Sprint Timer",
  chapter1Tag = "Chapter 01",
  chapter1HeadlineTop = ${JSON.stringify(params.chapter1HeadlineTop)},
  chapter1HeadlineBottom = ${JSON.stringify(params.chapter1HeadlineBottom)},
  chapter1LeftCopy = ${JSON.stringify(params.chapter1LeftCopy)},
  chapter1RightCopy = ${JSON.stringify(params.chapter1RightCopy)},
  chapter2Kicker = "Visual Log",
  chapter2Tag = "Chapter 02",
  chapter2HeadlineTop = ${JSON.stringify(params.chapter2HeadlineTop)},
  chapter2HeadlineBottom = ${JSON.stringify(params.chapter2HeadlineBottom)},
  chapter2Subtitle = ${JSON.stringify(params.chapter2Subtitle)},
  stories = DEFAULT_STORIES,
  chapter3Kicker = "Voice Notes",
  chapter3Tag = "Chapter 03",
  chapter3Prompt = ${JSON.stringify(params.chapter3Prompt)},
  chapter3LeftCopy = "The sprint buzz fades by tomorrow morning. Saying what moved you right after finishing—thirty seconds or two minutes—keeps it intact.",
  chapter3RightCopy = "Hear reflections from past sessions before you begin, then drop your own voice memo when you wrap yours.",
  ctaLabel = ${JSON.stringify(params.ctaLabel)},
  lavenderStartColor = ${JSON.stringify(params.lavenderStartColor)},
  lavenderEndColor = ${JSON.stringify(params.lavenderEndColor)},
  cardBgColor = ${JSON.stringify(params.cardBgColor)},
  inkColor = ${JSON.stringify(params.inkColor)},
  runwayVh = ${params.runwayVh},
  forceMobile = false,
  onCtaClick,
  onExploreClick,
  className = "",
}: SlantedChapterRevealProps) => {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const listViewportRef = useRef<HTMLDivElement | null>(null);
  const listContentRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [progress, setProgress] = useState(0);
  const [stageWidth, setStageWidth] = useState(1120);
  const [listMetrics, setListMetrics] = useState({ maxTravel: 480, viewportHeight: 420, rowBounds: [] as { top: number; height: number }[] });
  const [voiceMode, setVoiceMode] = useState<"Brief" | "Focused" | "Deep">("Focused");
  const [ctaClicked, setCtaClicked] = useState(false);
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
  }, [forceMobile]);

  useLayoutEffect(() => {
    const vpEl = listViewportRef.current;
    const contentEl = listContentRef.current;
    if (!vpEl || !contentEl) return;
    const measureList = () => {
      const vpH = vpEl.clientHeight || 420;
      const contentH = contentEl.scrollHeight || 0;
      const maxTravel = Math.max(0, contentH - vpH + 16);
      const rowBounds = rowRefs.current.slice(0, stories.length).map((el) => ({
        top: el ? el.offsetTop : 0,
        height: el ? el.offsetHeight : 140,
      }));
      setListMetrics({ maxTravel, viewportHeight: vpH, rowBounds });
    };
    measureList();
    const ro = new ResizeObserver(measureList);
    ro.observe(vpEl);
    ro.observe(contentEl);
    return () => ro.disconnect();
  }, [stories, forceMobile, stageWidth]);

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

  const isMobile = forceMobile || stageWidth < 760;
  const p = reducedMotion ? 1 : progress;
  const enterT = smoothstep((p - 0.1) / 0.18);
  const listT = clamp01((p - 0.28) / 0.46);
  const exitT = smoothstep((p - 0.74) / 0.2);

  const cardTranslateY = p < 0.74 ? (1 - enterT) * 106 : -exitT * 108;
  const cardRotate = p < 0.74 ? (1 - enterT) * -3.2 : -exitT * 2.8;
  const cardScale = p < 0.74 ? lerp(0.91, 1, enterT) : lerp(1, 0.91, exitT);
  const cardRadius = p < 0.74 ? lerp(28, 0, enterT) : lerp(0, 28, exitT);
  const showChapter3Base = p >= 0.52;
  const baseScale = p < 0.52 ? lerp(1, 0.96, enterT) : lerp(0.96, 1, exitT);
  const baseDim = p < 0.52 ? enterT * 0.12 : (1 - exitT) * 0.12;
  const secRemainder = Math.max(10, 48 - Math.round(clamp01(p / 0.28) * 18));
  const timerString = \`47:58:\${secRemainder.toString().padStart(2, "0")}\`;
  const currentListScrollPx = listT * listMetrics.maxTravel;

  const handleActionClick = () => {
    setCtaClicked(true);
    window.setTimeout(() => setCtaClicked(false), 1200);
    onCtaClick?.();
  };

  const handleCardExplore = () => {
    if (onExploreClick) { onExploreClick(); return; }
    const rEl = runwayRef.current;
    if (!rEl) return;
    const runwayTop = window.scrollY + rEl.getBoundingClientRect().top;
    window.scrollTo({ top: runwayTop + Math.max(240, (rEl.offsetHeight - window.innerHeight) * 0.34), behavior: "smooth" });
  };

  const renderActionCta = (darkOnWhite: boolean) => (
    <button
      type="button"
      onClick={handleActionClick}
      className={\`inline-flex items-center gap-2 rounded-full p-1 pr-1.5 backdrop-blur-md transition-all cursor-pointer \${darkOnWhite ? "bg-white/95 border border-black/10 shadow-md" : "bg-black/10 border border-white/25"}\`}
    >
      <span className={\`rounded-full px-4 py-1.5 text-xs font-semibold tracking-tight \${darkOnWhite ? "bg-[#19161D] text-white" : "bg-white text-[#3A1B47]"}\`}>
        {ctaClicked ? "Sprint Ready" : ctaLabel}
      </span>
    </button>
  );

  return (
    <section
      ref={runwayRef}
      style={{ height: \`\${runwayVh}vh\`, backgroundColor: lavenderStartColor, fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={\`relative w-full select-none \${className}\`}
    >
      <div ref={stageRef} className="sticky top-0 w-full h-screen overflow-hidden">
        <div style={{ transform: \`scale(\${baseScale.toFixed(4)})\`, background: \`linear-gradient(155deg, \${lavenderStartColor} 0%, \${lavenderEndColor} 100%)\`, color: inkColor }} className="relative z-10 w-full h-full flex flex-col justify-between overflow-hidden">
          {!showChapter3Base ? (
            <>
              <div className="flex items-center justify-between px-6 sm:px-8 pt-6 text-[11px] font-medium opacity-85"><span>{chapter1Kicker}</span><span>{chapter1Tag}</span></div>
              <h2 style={{ fontFamily: "'Fraunces', Georgia, serif" }} className={\`text-center uppercase tracking-[-0.025em] leading-[0.98] px-4 \${isMobile ? "text-[26px]" : "text-[34px] sm:text-[42px]"}\`}>
                <span className="block">{chapter1HeadlineTop}</span>
                <span className="block">{chapter1HeadlineBottom}</span>
              </h2>
              <div className="relative flex-1 flex items-center justify-center px-4">
                <span aria-hidden="true" style={{ fontFamily: "'Fraunces', Georgia, serif" }} className={\`pointer-events-none select-none absolute inset-x-0 text-center leading-none opacity-[0.16] tabular-nums \${isMobile ? "text-[90px]" : "text-[168px] lg:text-[216px]"}\`}>{timerString}</span>
                <div className="relative z-10 w-[268px] rounded-2xl bg-white border border-black/[0.06] p-4 sm:p-5 text-neutral-900 shadow-2xl space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <BrandEmblem logoUrl={logoUrl} brandName={brandMarkLabel} size="sm" tone="plum" />
                      <span className="text-[11px] font-bold tracking-tight truncate">{brandMarkLabel}</span>
                    </div>
                    <span className="text-[10px] font-medium text-neutral-400 truncate">{cardAuthor}</span>
                  </div>
                  <p className="text-[14px] font-bold leading-snug">{cardTitle}</p>
                  <p className="text-[11px] text-neutral-500 leading-relaxed">{cardBody}</p>
                  <div className="pt-1 border-t border-black/[0.06]">
                    <button type="button" onClick={handleCardExplore} className="text-[11px] font-semibold text-[#3A1B47] hover:underline">{cardLinkLabel}</button>
                  </div>
                </div>
              </div>
              <div className="px-6 sm:px-8 pb-5 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-[1fr_1.05fr_1fr] items-end gap-6 text-xs">
                  <p className="font-semibold">{chapter1LeftCopy}</p>
                  <div className="hidden md:block" />
                  <p className="opacity-85">{chapter1RightCopy}</p>
                </div>
                <div className="flex justify-center sm:justify-start sm:pl-[20%]">{renderActionCta(false)}</div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between px-6 sm:px-8 pt-6 text-[11px] font-medium opacity-85"><span>{chapter3Kicker}</span><span>{chapter3Tag}</span></div>
              <div className="flex-1 flex items-center justify-center px-4">
                <div className="w-[244px] rounded-[26px] border border-white/15 bg-[#232226] text-white px-4 py-5 flex flex-col items-center text-center gap-4 shadow-2xl">
                  <p style={{ fontFamily: "'Fraunces', Georgia, serif" }} className="text-xs leading-snug">{chapter3Prompt}</p>
                  <div className="inline-flex rounded-full bg-white/10 p-0.5 text-[10px]">
                    {(["Brief", "Focused", "Deep"] as const).map((lvl) => (
                      <button key={lvl} type="button" onClick={() => setVoiceMode(lvl)} className={\`px-2.5 py-1 rounded-full \${voiceMode === lvl ? "bg-white/25 text-white font-semibold" : "text-white/60"}\`}>{lvl}</button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="px-6 sm:px-8 pb-5 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-[1fr_0.9fr_1fr] items-end gap-6 text-xs">
                  <p className="opacity-90">{chapter3LeftCopy}</p>
                  <div className="hidden md:block" />
                  <p className="opacity-90">{chapter3RightCopy}</p>
                </div>
                <div className="flex justify-center">{renderActionCta(false)}</div>
              </div>
            </>
          )}
          <div aria-hidden="true" style={{ opacity: baseDim }} className="pointer-events-none absolute inset-0 bg-[#1B0D24]" />
        </div>

        <div
          style={{
            backgroundColor: cardBgColor,
            transform: \`translate3d(0, \${cardTranslateY.toFixed(2)}%, 0) rotate(\${cardRotate.toFixed(2)}deg) scale(\${cardScale.toFixed(4)})\`,
            borderRadius: \`\${cardRadius.toFixed(1)}px\`,
            boxShadow: cardRadius > 1 ? "0 32px 72px -18px rgba(32, 16, 42, 0.34)" : "none",
          }}
          className="absolute inset-0 z-20 overflow-hidden flex flex-col justify-between text-[#111111]"
        >
          <div className="flex items-center justify-between px-6 sm:px-8 pt-6 pb-2 text-[11px] font-medium text-neutral-700"><span>{chapter2Kicker}</span><span>{chapter2Tag}</span></div>
          <div ref={listViewportRef} className="flex-1 overflow-hidden px-6 sm:px-8">
            <div ref={listContentRef} style={{ transform: \`translate3d(0, \${(-currentListScrollPx).toFixed(1)}px, 0)\` }}>
              <div className="pt-2 pb-5">
                <h2 style={{ fontFamily: "'Fraunces', Georgia, serif" }} className={\`uppercase tracking-[-0.025em] leading-[0.98] \${isMobile ? "text-[26px]" : "text-[40px] lg:text-[52px]"}\`}>
                  <span className="inline-flex flex-wrap items-center gap-2 sm:gap-3">
                    <span>{chapter2HeadlineTop}</span>
                    <BrandEmblem logoUrl={logoUrl} brandName={brandMarkLabel} size="lg" tone={listT > 0.18 ? "amber" : "plum"} />
                  </span>
                  <span className="block">{chapter2HeadlineBottom}</span>
                </h2>
                <p className="mt-2.5 text-xs text-neutral-500">{chapter2Subtitle}</p>
              </div>
              <div className="border-t border-black/10">
                {stories.map((story, idx) => {
                  const bound = listMetrics.rowBounds[idx];
                  const vpH = Math.max(240, listMetrics.viewportHeight);
                  let enterClarity = 1;
                  if (bound && !reducedMotion) {
                    const rowTopInVp = bound.top - currentListScrollPx;
                    const triggerStart = vpH * 0.98;
                    const triggerEnd = vpH * 0.56;
                    if (rowTopInVp > triggerEnd) {
                      enterClarity = clamp01((triggerStart - rowTopInVp) / Math.max(40, triggerStart - triggerEnd));
                    }
                  }
                  const blurPx = (1 - smoothstep(enterClarity)) * 5;
                  const rowOpacity = lerp(0.32, 1, smoothstep(enterClarity));
                  return (
                    <div
                      key={story.number}
                      ref={(el) => { rowRefs.current[idx] = el; }}
                      style={{ opacity: rowOpacity.toFixed(3), filter: blurPx > 0.08 ? \`blur(\${blurPx.toFixed(2)}px)\` : "none" }}
                      className={\`py-5 border-b border-black/10 grid \${isMobile ? "grid-cols-1 gap-3" : "grid-cols-[1fr_auto_1fr] items-center gap-6"}\`}
                    >
                      <div><p className="text-[11px] text-neutral-400">{story.kicker}</p><p className="text-sm font-semibold">{story.title}</p><span className="text-[11px] font-mono text-neutral-400">{story.number}</span></div>
                      <img src={story.image} alt={story.title} referrerPolicy="no-referrer" className={\`\${isMobile ? "w-full h-36" : "w-[172px] h-[116px]"} rounded-lg object-cover\`} />
                      <p className="text-xs text-neutral-500 max-w-[280px]">{story.note}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="flex justify-center pb-4 pt-2">{renderActionCta(true)}</div>
        </div>
      </div>
    </section>
  );
};`;

const propsData = [
  { name: "brandMarkLabel", type: "string", default: '"Pulse"', description: "Brand identifier displayed inside Chapter 01's floating UI card alongside the logo crest" },
  { name: "logoUrl", type: "string", default: '""', description: "Custom brand logo rendered inside both Chapter 01's card and Chapter 02's editorial headline" },
  { name: "cardAuthor", type: "string", default: '"Pulse Journal"', description: "Right-aligned subtle label inside Chapter 01's standalone card" },
  { name: "cardTitle", type: "string", default: '"Build one quiet..."', description: "Primary prompt title inside Chapter 01's centered editorial card" },
  { name: "cardBody", type: "string", default: '"Pick a prompt..."', description: "Concise descriptive copy inside Chapter 01's centered card" },
  { name: "cardLinkLabel", type: "string", default: '"Explore more →"', description: "Interactive footer link inside Chapter 01's card that jumps directly to Chapter 02" },
  { name: "chapter1HeadlineTop", type: "string", default: '"SPRINT STARTED."', description: "First display line above the oversized Chapter 01 countdown numerals" },
  { name: "chapter1HeadlineBottom", type: "string", default: '"CLOCK\'S LIVE."', description: "Second display line in Chapter 01" },
  { name: "chapter2HeadlineTop", type: "string", default: '"ONE PROMPT."', description: "Lead headline line paired cleanly beside your customizable logo crest in Chapter 02" },
  { name: "chapter2HeadlineBottom", type: "string", default: '"FIVE UNEXPECTED CHAPTERS."', description: "Second display headline row inside Chapter 02" },
  { name: "stories", type: "SlantedChapterStory[]", default: "5 photographic rows", description: "Numbered 01–05 visual story items with progressive enter-only bottom blur clarification" },
  { name: "chapter3Prompt", type: "string", default: '"Record a voice note..."', description: "Prompt displayed inside the Chapter 03 voice reflection deck" },
  { name: "ctaLabel", type: "string", default: '"Start Free Sprint"', description: "Interactive pill button label pinned cleanly at the base of each chapter" },
  { name: "lavenderStartColor", type: "string", default: '"#F0DBF9"', description: "Top-left lavender gradient start for Chapter 01 and Chapter 03" },
  { name: "lavenderEndColor", type: "string", default: '"#E3BAE9"', description: "Bottom-right lavender gradient end for Chapter 01 and Chapter 03" },
  { name: "cardBgColor", type: "string", default: '"#F7F6F3"', description: "Warm stone-white surface color of the slanted zooming Chapter 02 card" },
  { name: "inkColor", type: "string", default: '"#3A1B47"', description: "Deep plum-eggplant ink over the lavender chapter backgrounds" },
  { name: "runwayVh", type: "number", default: "640", description: "Total sticky runway depth driving slant-in, measured story reading, and slant-out" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "Zero third-party motion or scroll packages — pure React 18+ hooks, ResizeObserver, and GPU transform math.",
  tailwind: "Works directly with Tailwind CSS v3.4+ and v4 utility classes including will-change-transform and gradients.",
  fontsAndAliases: "Load Fraunces and Plus Jakarta Sans from Google Fonts. The default story items reference local assets under /images/story-01.jpg through /images/story-05.jpg—swap those paths or pass custom image URLs via the stories prop.",
  frameworks: "Ready for React 18/19 + TypeScript. Easily adaptable to Next.js client components or Vue 3.",
};

const OVERVIEW_FAQS = [
  {
    question: "Can I customize this without editing code?",
    answer:
      "Yes. Switch to the Customize tab below to upload or paste your Brand Logo (shared across Chapter 01 and Chapter 02), edit Brand Name, Chapter 01 Card Copy & Explore Link, Chapter 01 & 02 Headlines, Subtitles, Chapter 03 Voice Prompt, CTA Label, Scroll Runway Depth (vh), and live color pickers for Lavender Start, Lavender End, Card Bg, and Plum Ink before copying your TSX code.",
  },
  {
    question: "What assets or dependencies do I need when copying the exported code?",
    answer:
      "No extra animation packages are required—only React 18+ and Tailwind CSS. The five default story thumbnails point to /images/story-01.jpg through /images/story-05.jpg (or any hosted/public image URLs you pass via the stories array).",
  },
  {
    question: "Is Slanted Chapter Reveal free?",
    answer:
      "No — Slanted Chapter Reveal is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
  {
    question: "How does the Chapter 02 card measure row scrolling and enter-only blur?",
    answer:
      "ResizeObserver continuously measures both the inner story list height and its card viewport across desktop and 390px mobile, eliminating excess trailing space while letting rows 01–05 enter softly blurred from the bottom edge and stay permanently sharp once revealed above.",
  },
];

const SlantedChapterRevealPage = () => {
  const [brandMarkLabel, setBrandMarkLabel] = useState("Pulse");
  const [logoUrl, setLogoUrl] = useState("");
  const [cardAuthor, setCardAuthor] = useState("Pulse Journal");
  const [cardTitle, setCardTitle] = useState("Build one quiet artifact in forty-eight focused hours.");
  const [cardBody, setCardBody] = useState(
    "Pick a prompt, step away from endless feeds, and capture what catches your eye before the sprint clock closes."
  );
  const [cardLinkLabel, setCardLinkLabel] = useState("Explore more →");
  const [chapter1HeadlineTop, setChapter1HeadlineTop] = useState("SPRINT STARTED.");
  const [chapter1HeadlineBottom, setChapter1HeadlineBottom] = useState("CLOCK'S LIVE.");
  const [chapter1LeftCopy, setChapter1LeftCopy] = useState(
    "Now there’s a real window on it. Forty-eight hours to ship your piece—because “later” is how good ideas stay drafts."
  );
  const [chapter1RightCopy, setChapter1RightCopy] = useState(
    "Two full days gives you breathing room around work and daylight, while keeping the arc sharp enough to finish cleanly."
  );
  const [chapter2HeadlineTop, setChapter2HeadlineTop] = useState("ONE PROMPT.");
  const [chapter2HeadlineBottom, setChapter2HeadlineBottom] = useState("FIVE UNEXPECTED CHAPTERS.");
  const [chapter2Subtitle, setChapter2Subtitle] = useState(
    "What tends to unfold when you carry your sprint out into the day."
  );
  const [chapter3Prompt, setChapter3Prompt] = useState("Record a voice note for your next creative sprint");
  const [ctaLabel, setCtaLabel] = useState("Start Free Sprint");
  const [lavenderStartColor, setLavenderStartColor] = useState("#F0DBF9");
  const [lavenderEndColor, setLavenderEndColor] = useState("#E3BAE9");
  const [cardBgColor, setCardBgColor] = useState("#F7F6F3");
  const [inkColor, setInkColor] = useState("#3A1B47");
  const [runwayVh, setRunwayVh] = useState(640);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  const logoUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Slanted Chapter Reveal — Multi-Chapter Card Zoom Transition | AnimateKit";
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

  const handleLogoUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setLogoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const resetDefaults = () => {
    setBrandMarkLabel("Pulse");
    setLogoUrl("");
    setCardAuthor("Pulse Journal");
    setCardTitle("Build one quiet artifact in forty-eight focused hours.");
    setCardBody(
      "Pick a prompt, step away from endless feeds, and capture what catches your eye before the sprint clock closes."
    );
    setCardLinkLabel("Explore more →");
    setChapter1HeadlineTop("SPRINT STARTED.");
    setChapter1HeadlineBottom("CLOCK'S LIVE.");
    setChapter1LeftCopy(
      "Now there’s a real window on it. Forty-eight hours to ship your piece—because “later” is how good ideas stay drafts."
    );
    setChapter1RightCopy(
      "Two full days gives you breathing room around work and daylight, while keeping the arc sharp enough to finish cleanly."
    );
    setChapter2HeadlineTop("ONE PROMPT.");
    setChapter2HeadlineBottom("FIVE UNEXPECTED CHAPTERS.");
    setChapter2Subtitle("What tends to unfold when you carry your sprint out into the day.");
    setChapter3Prompt("Record a voice note for your next creative sprint");
    setCtaLabel("Start Free Sprint");
    setLavenderStartColor("#F0DBF9");
    setLavenderEndColor("#E3BAE9");
    setCardBgColor("#F7F6F3");
    setInkColor("#3A1B47");
    setRunwayVh(640);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">
          Section Transitions
        </p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Slanted Chapter Reveal</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Three-chapter creative sprint reveal (Chapters 01–03) pairing a bezel-free timer card over oversized display numerals with a slanted white visual-log card featuring enter-only blur and a lavender voice reflection deck behind it.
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

      {/* Stage / Code */}
      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-white">
                <SlantedChapterReveal
                  key={`${key}-mobile`}
                  brandMarkLabel={brandMarkLabel}
                  logoUrl={logoUrl}
                  cardAuthor={cardAuthor}
                  cardTitle={cardTitle}
                  cardBody={cardBody}
                  cardLinkLabel={cardLinkLabel}
                  chapter1HeadlineTop={chapter1HeadlineTop}
                  chapter1HeadlineBottom={chapter1HeadlineBottom}
                  chapter1LeftCopy={chapter1LeftCopy}
                  chapter1RightCopy={chapter1RightCopy}
                  chapter2HeadlineTop={chapter2HeadlineTop}
                  chapter2HeadlineBottom={chapter2HeadlineBottom}
                  chapter2Subtitle={chapter2Subtitle}
                  stories={DEFAULT_SLANTED_STORIES}
                  chapter3Prompt={chapter3Prompt}
                  ctaLabel={ctaLabel}
                  lavenderStartColor={lavenderStartColor}
                  lavenderEndColor={lavenderEndColor}
                  cardBgColor={cardBgColor}
                  inkColor={inkColor}
                  runwayVh={runwayVh}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <SlantedChapterReveal
                key={`${key}-desktop`}
                brandMarkLabel={brandMarkLabel}
                logoUrl={logoUrl}
                cardAuthor={cardAuthor}
                cardTitle={cardTitle}
                cardBody={cardBody}
                cardLinkLabel={cardLinkLabel}
                chapter1HeadlineTop={chapter1HeadlineTop}
                chapter1HeadlineBottom={chapter1HeadlineBottom}
                chapter1LeftCopy={chapter1LeftCopy}
                chapter1RightCopy={chapter1RightCopy}
                chapter2HeadlineTop={chapter2HeadlineTop}
                chapter2HeadlineBottom={chapter2HeadlineBottom}
                chapter2Subtitle={chapter2Subtitle}
                stories={DEFAULT_SLANTED_STORIES}
                chapter3Prompt={chapter3Prompt}
                ctaLabel={ctaLabel}
                lavenderStartColor={lavenderStartColor}
                lavenderEndColor={lavenderEndColor}
                cardBgColor={cardBgColor}
                inkColor={inkColor}
                runwayVh={runwayVh}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateSlantedChapterRevealCode({
              brandMarkLabel,
              logoUrl,
              cardAuthor,
              cardTitle,
              cardBody,
              cardLinkLabel,
              chapter1HeadlineTop,
              chapter1HeadlineBottom,
              chapter1LeftCopy,
              chapter1RightCopy,
              chapter2HeadlineTop,
              chapter2HeadlineBottom,
              chapter2Subtitle,
              chapter3Prompt,
              ctaLabel,
              lavenderStartColor,
              lavenderEndColor,
              cardBgColor,
              inkColor,
              runwayVh,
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
        <ProOverviewSection
          kicker="Slanted Card Zoom + Multi-Chapter Stack"
          title="Slanted Chapter Reveal — Editorial Lavender & Full-Bleed Card Transitions"
          description="Pins Chapter 01 behind a tilted, rounded editorial card (Chapter 02) that straightens edge-to-edge across five visual story rows with enter-only blur, silently swaps to a lavender voice-note deck underneath (Chapter 03), and glides away in smooth bidirectional reverse."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Customize Slanted Chapter Reveal
              </h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Brand Mark Label</Label>
                <Input value={brandMarkLabel} onChange={(e) => setBrandMarkLabel(e.target.value)} maxLength={24} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">CTA Button Label</Label>
                <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} maxLength={28} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Shared Brand Logo (Chapter 01 Card + Chapter 02 Headline)</Label>
                <div className="flex items-center gap-2 max-w-xl">
                  <Input
                    value={logoUrl.startsWith("data:") ? "" : logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="Paste logo URL or upload image..."
                    className="h-8 text-xs"
                  />
                  <input
                    ref={logoUploadRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                  />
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
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Chapter 01 Headline Top</Label>
                <Input value={chapter1HeadlineTop} onChange={(e) => setChapter1HeadlineTop(e.target.value)} maxLength={42} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Chapter 01 Headline Bottom</Label>
                <Input value={chapter1HeadlineBottom} onChange={(e) => setChapter1HeadlineBottom(e.target.value)} maxLength={42} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Chapter 01 Card Subtitle</Label>
                <Input value={cardAuthor} onChange={(e) => setCardAuthor(e.target.value)} maxLength={32} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Chapter 01 Card Link Label</Label>
                <Input value={cardLinkLabel} onChange={(e) => setCardLinkLabel(e.target.value)} maxLength={32} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Chapter 01 Card Title</Label>
                <Input value={cardTitle} onChange={(e) => setCardTitle(e.target.value)} maxLength={120} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Chapter 01 Card Body</Label>
                <Input value={cardBody} onChange={(e) => setCardBody(e.target.value)} maxLength={200} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Chapter 01 Left Copy</Label>
                <Input value={chapter1LeftCopy} onChange={(e) => setChapter1LeftCopy(e.target.value)} maxLength={160} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Chapter 01 Right Copy</Label>
                <Input value={chapter1RightCopy} onChange={(e) => setChapter1RightCopy(e.target.value)} maxLength={220} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Chapter 02 Headline Top</Label>
                <Input value={chapter2HeadlineTop} onChange={(e) => setChapter2HeadlineTop(e.target.value)} maxLength={40} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Chapter 02 Headline Bottom</Label>
                <Input value={chapter2HeadlineBottom} onChange={(e) => setChapter2HeadlineBottom(e.target.value)} maxLength={48} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Chapter 02 Subtitle</Label>
                <Input value={chapter2Subtitle} onChange={(e) => setChapter2Subtitle(e.target.value)} maxLength={120} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Chapter 03 Voice Prompt</Label>
                <Input value={chapter3Prompt} onChange={(e) => setChapter3Prompt(e.target.value)} maxLength={90} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Scroll Runway Depth <span className="text-primary ml-1 tabular-nums">{runwayVh}vh</span>
                </Label>
                <Slider value={[runwayVh]} onValueChange={([v]) => setRunwayVh(v)} min={420} max={820} step={20} />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Lavender Start</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={lavenderStartColor} onChange={(e) => setLavenderStartColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={lavenderStartColor} onChange={(e) => setLavenderStartColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Lavender End</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={lavenderEndColor} onChange={(e) => setLavenderEndColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={lavenderEndColor} onChange={(e) => setLavenderEndColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Card Bg</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={cardBgColor} onChange={(e) => setCardBgColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={cardBgColor} onChange={(e) => setCardBgColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Plum Ink</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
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

      {/* Full Screen Overlay (Desktop or Mobile 390px Frame) */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Slanted Chapter Reveal full screen preview"
          className={`fixed inset-0 z-50 overflow-y-auto flex flex-col ${
            viewportMode === "mobile" ? "bg-neutral-950 items-center p-4 sm:p-6" : "bg-white"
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
            <div className="w-full max-w-[390px] mx-auto bg-white rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-x-clip shrink-0">
              <SlantedChapterReveal
                key={`${key}-fs-mobile`}
                brandMarkLabel={brandMarkLabel}
                logoUrl={logoUrl}
                cardAuthor={cardAuthor}
                cardTitle={cardTitle}
                cardBody={cardBody}
                cardLinkLabel={cardLinkLabel}
                chapter1HeadlineTop={chapter1HeadlineTop}
                chapter1HeadlineBottom={chapter1HeadlineBottom}
                chapter1LeftCopy={chapter1LeftCopy}
                chapter1RightCopy={chapter1RightCopy}
                chapter2HeadlineTop={chapter2HeadlineTop}
                chapter2HeadlineBottom={chapter2HeadlineBottom}
                chapter2Subtitle={chapter2Subtitle}
                chapter3Prompt={chapter3Prompt}
                ctaLabel={ctaLabel}
                lavenderStartColor={lavenderStartColor}
                lavenderEndColor={lavenderEndColor}
                cardBgColor={cardBgColor}
                inkColor={inkColor}
                runwayVh={runwayVh}
                forceMobile
                useViewportScroll
              />
            </div>
          ) : (
            <SlantedChapterReveal
              key={`${key}-fs-desktop`}
              brandMarkLabel={brandMarkLabel}
              logoUrl={logoUrl}
              cardAuthor={cardAuthor}
              cardTitle={cardTitle}
              cardBody={cardBody}
              cardLinkLabel={cardLinkLabel}
              chapter1HeadlineTop={chapter1HeadlineTop}
              chapter1HeadlineBottom={chapter1HeadlineBottom}
              chapter1LeftCopy={chapter1LeftCopy}
              chapter1RightCopy={chapter1RightCopy}
              chapter2HeadlineTop={chapter2HeadlineTop}
              chapter2HeadlineBottom={chapter2HeadlineBottom}
              chapter2Subtitle={chapter2Subtitle}
              chapter3Prompt={chapter3Prompt}
              ctaLabel={ctaLabel}
              lavenderStartColor={lavenderStartColor}
              lavenderEndColor={lavenderEndColor}
              cardBgColor={cardBgColor}
              inkColor={inkColor}
              runwayVh={runwayVh}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default SlantedChapterRevealPage;
