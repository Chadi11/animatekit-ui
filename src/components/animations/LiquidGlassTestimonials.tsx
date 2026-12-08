import { useState, useEffect, useRef } from "react";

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
  showScrollLeadIn?: boolean;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_LIQUID_GLASS_TESTIMONIALS: TestimonialCardItem[] = [
  {
    quote:
      "Working with Chadi was an absolute game-changer for our brand. He took our vision and elevated it with sleek web design, thoughtful branding, and a seamless ecommerce experience.",
    author: "Sarah Mitchell",
    role: "FOUNDER, LUMIERE SKINCARE",
  },
  {
    quote:
      "We needed high-quality 3D modeling for our client presentations, and Chadi delivered beyond expectations. His attention to detail and technical skills brought our ideas to life.",
    author: "James Chen",
    role: "CREATIVE DIRECTOR, APEX STUDIOS",
  },
  {
    quote:
      "The interactive web experience Chadi created for us increased our engagement by 60%. His understanding of both design and development is truly impressive.",
    author: "Emily Rodriguez",
    role: "MARKETING LEAD, TECHFLOW",
  },
  {
    quote:
      "Chadi's motion design work added a whole new dimension to our brand. The animations are smooth, purposeful, and effortlessly capture our company's tone across every screen.",
    author: "Marcus Vance",
    role: "HEAD OF PRODUCT, KINETIC LABS",
  },
  {
    quote:
      "From strategy to deployment, Chadi guided us through every step. His holistic approach to digital craft and engineering precision made all the difference at launch.",
    author: "Claire Dubois",
    role: "VP DESIGN, ATELIER NORD",
  },
  {
    quote:
      "The custom interactive showcase Chadi built for our flagship release became our top converting funnel overnight. Visitors immediately noticed the craft and responsiveness.",
    author: "Daniel Okafor",
    role: "CO-FOUNDER, MONOLITH AI",
  },
];

const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export const LiquidGlassTestimonials = ({
  headlineLine1 = "TRUSTED",
  headlineLine2 = "FEEDBACK",
  testimonials = DEFAULT_LIQUID_GLASS_TESTIMONIALS,
  bgColor = "#000000",
  textColor = "#FFFFFF",
  accentColor = "#E85020",
  glassOpacity = 0.56,
  blurPx = 22,
  runwayVh = 320,
  showScrollLeadIn = true,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: LiquidGlassTestimonialsProps) => {
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardsTrackRef = useRef<HTMLDivElement | null>(null);

  const [progress, setProgress] = useState(0);
  const [titleActive, setTitleActive] = useState(!showScrollLeadIn);
  const [decryptedLines, setDecryptedLines] = useState<[string, string]>([
    headlineLine1,
    headlineLine2,
  ]);
  const [stageWidth, setStageWidth] = useState(1080);
  const [stageHeight, setStageHeight] = useState(600);
  const [cardsHeight, setCardsHeight] = useState(540);
  const [reducedMotion, setReducedMotion] = useState(false);

  const wasTitleActiveRef = useRef(!showScrollLeadIn);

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
  }, [testimonials, forceMobile, useViewportScroll]);

  useEffect(() => {
    const runwayEl = runwayRef.current;
    if (!runwayEl) return;

    const findScrollParent = (el: HTMLElement | null): HTMLElement | null => {
      let cur = el?.parentElement ?? null;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        const oy = window.getComputedStyle(cur).overflowY;
        if (
          (oy === "auto" || oy === "scroll" || oy === "overlay") &&
          cur.scrollHeight > cur.clientHeight + 2
        ) {
          return cur;
        }
        cur = cur.parentElement;
      }
      return null;
    };

    const scrollRoot =
      showScrollLeadIn && !useViewportScroll
        ? scrollBoxRef.current
        : findScrollParent(runwayEl);

    let rafId = 0;

    const updateScroll = () => {
      const rEl = runwayRef.current;
      if (!rEl) return;

      const rootRect = scrollRoot
        ? scrollRoot.getBoundingClientRect()
        : { top: 0, bottom: window.innerHeight };
      const viewHeight = Math.max(240, rootRect.bottom - rootRect.top);
      const runwayRect = rEl.getBoundingClientRect();
      const maxTravel = Math.max(1, rEl.offsetHeight - viewHeight);

      // Normalized 0 -> 1 scroll runway progress once runway top pins to viewport top
      const raw = (rootRect.top - runwayRect.top) / maxTravel;
      const clamped = Math.max(0, Math.min(1, raw));
      setProgress(clamped);

      // Decrypt triggers smoothly as black section enters view; resets if user scrolls fully back above
      const entered = runwayRect.top <= rootRect.bottom - Math.min(120, viewHeight * 0.22);
      const exitedAbove = runwayRect.top >= rootRect.bottom - 20;

      if (!wasTitleActiveRef.current && entered) {
        wasTitleActiveRef.current = true;
        setTitleActive(true);
      } else if (wasTitleActiveRef.current && showScrollLeadIn && exitedAbove) {
        wasTitleActiveRef.current = false;
        setTitleActive(false);
      }
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    const target: EventTarget = scrollRoot ?? window;
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [showScrollLeadIn, useViewportScroll, forceMobile, runwayVh]);

  // Smooth decrypted text animation when center title enters view
  useEffect(() => {
    const l1 = headlineLine1.toUpperCase();
    const l2 = headlineLine2.toUpperCase();

    if (reducedMotion || !titleActive) {
      setDecryptedLines([l1, l2]);
      return;
    }

    const combined = `${l1}\n${l2}`;
    const startTime = performance.now();
    const totalDuration = 760;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / totalDuration);

      const renderStr = (target: string, offsetFraction: number) =>
        target
          .split("")
          .map((ch, idx) => {
            if (ch === " ") return " ";
            const charThreshold =
              offsetFraction + (idx / Math.max(1, target.length)) * 0.62;
            if (ratio >= charThreshold) return ch;
            const scrambleIdx = Math.floor(
              (now / 36 + idx * 7 + offsetFraction * 19) % SCRAMBLE_GLYPHS.length
            );
            return SCRAMBLE_GLYPHS[scrambleIdx];
          })
          .join("");

      setDecryptedLines([renderStr(l1, 0.14), renderStr(l2, 0.28)]);

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDecryptedLines([l1, l2]);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      void combined;
    };
  }, [titleActive, headlineLine1, headlineLine2, reducedMotion]);

  const isMobile = forceMobile || stageWidth < 760;
  const stickyHeightClass =
    showScrollLeadIn && !useViewportScroll
      ? "h-[560px] sm:h-[620px]"
      : "h-screen";

  const runwayHeightPx = Math.round(
    (useViewportScroll || !showScrollLeadIn ? 900 : 620) *
      (runwayVh / 100) *
      (isMobile ? 1.28 : 1)
  );

  // Cards enter from right below bottom of viewport and smoothly sweep upward past the centered title
  const cardProgress = Math.max(0, Math.min(1, (progress - 0.04) / 0.92));
  const startY = stageHeight + 48;
  const endY = -(cardsHeight + 56);
  const translateY = reducedMotion
    ? Math.round((stageHeight - cardsHeight) / 2)
    : startY + (endY - startY) * cardProgress;

  const titleFontPx = isMobile
    ? Math.max(44, Math.min(64, Math.round(stageWidth * 0.16)))
    : Math.max(82, Math.min(168, Math.round(stageWidth * 0.125)));

  const stickySection = (
    <section
      ref={runwayRef}
      style={{
        height: `${runwayHeightPx}px`,
        backgroundColor: bgColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative w-full select-none ${className}`}
    >
      <style>{`
        @keyframes chadi-lgt-cue-bob {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, 6px, 0); }
        }
      `}</style>

      {/* Pinned Sticky Frame */}
      <div
        ref={stageRef}
        className={`sticky top-0 w-full ${stickyHeightClass} overflow-hidden flex items-center justify-center`}
      >
        {/* Fixed Centered Display Heading with Decrypted Entrance */}
        <div
          aria-label={`${headlineLine1} ${headlineLine2}`}
          style={{
            color: textColor,
            fontSize: `${titleFontPx}px`,
            lineHeight: 0.91,
            opacity: titleActive || reducedMotion ? 1 : 0,
            transform: titleActive || reducedMotion
              ? "translate3d(0, 0, 0) scale(1)"
              : "translate3d(0, 18px, 0) scale(0.96)",
            transition: reducedMotion
              ? "none"
              : "opacity 480ms ease, transform 620ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="relative z-0 px-4 text-center font-extrabold uppercase tracking-[-0.04em] pointer-events-none select-none"
        >
          <span className="block">{decryptedLines[0]}</span>
          <span className="block">{decryptedLines[1]}</span>
        </div>

        {/* Scrolling Liquid Glass Cards Passing Over Centered Title */}
        <div
          ref={cardsTrackRef}
          style={{
            transform: `translate3d(0, ${translateY.toFixed(1)}px, 0)`,
            willChange: "transform",
          }}
          className="absolute top-0 inset-x-0 z-10 px-4 sm:px-8 lg:px-10"
        >
          <div
            className={`max-w-[1260px] mx-auto grid ${
              isMobile ? "grid-cols-1 gap-4" : "grid-cols-3 gap-5"
            }`}
          >
            {testimonials.map((item, idx) => (
              <article
                key={`${item.author}-${idx}`}
                style={{
                  backgroundColor: `rgba(18, 18, 21, ${glassOpacity})`,
                  backdropFilter: `blur(${blurPx}px) saturate(135%)`,
                  WebkitBackdropFilter: `blur(${blurPx}px) saturate(135%)`,
                  boxShadow:
                    "inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 18px 42px rgba(0, 0, 0, 0.45)",
                }}
                className="rounded-[18px] border border-white/[0.09] p-6 sm:p-7 flex flex-col justify-between min-h-[238px] sm:min-h-[268px]"
              >
                <div>
                  {/* Crisp Red-Orange Double-Bar Quote Mark */}
                  <svg
                    width="14"
                    height="12"
                    viewBox="0 0 14 12"
                    fill={accentColor}
                    aria-hidden="true"
                    className="mb-5"
                  >
                    <rect x="0.5" y="1" width="3.4" height="10" rx="1" />
                    <rect x="7" y="1" width="3.4" height="10" rx="1" />
                  </svg>

                  <p className="text-[13.5px] sm:text-[14.5px] leading-[1.54] text-white/95 font-normal tracking-[-0.008em]">
                    {item.quote}
                  </p>
                </div>

                <div className="pt-6">
                  <p className="text-[13.5px] font-semibold text-white tracking-[-0.01em]">
                    {item.author}
                  </p>
                  <p className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#7E7E87] mt-0.5">
                    {item.role}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );

  if (!showScrollLeadIn) {
    return stickySection;
  }

  const cueHeightClass = useViewportScroll ? "min-h-screen" : "h-full min-h-full";

  const scrollDownCue = (
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={`relative w-full ${cueHeightClass} bg-white flex flex-col items-center justify-center px-6 text-center select-none`}
    >
      <p className="text-sm sm:text-base font-medium text-[#71717A] tracking-tight">
        Scroll down to see testimonials
      </p>
      <svg
        viewBox="0 0 24 38"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mt-4 w-5 h-8 text-[#A1A1AA]"
        style={{
          animation: reducedMotion ? "none" : "chadi-lgt-cue-bob 1.8s ease-in-out infinite",
        }}
      >
        <path d="M12 2v32" />
        <path d="M6 28l6 6 6-6" />
      </svg>
    </div>
  );

  const scrollUpCue = (
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={`relative w-full ${cueHeightClass} bg-white flex flex-col items-center justify-center px-6 text-center select-none`}
    >
      <svg
        viewBox="0 0 24 38"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mb-4 w-5 h-8 text-[#A1A1AA]"
        style={{
          animation: reducedMotion ? "none" : "chadi-lgt-cue-bob 1.8s ease-in-out infinite",
        }}
      >
        <path d="M12 36V4" />
        <path d="M6 10l6-6 6 6" />
      </svg>
      <p className="text-sm sm:text-base font-medium text-[#71717A] tracking-tight">
        Scroll up
      </p>
    </div>
  );

  if (useViewportScroll) {
    return (
      <div className="relative w-full bg-white">
        {scrollDownCue}
        {stickySection}
        {scrollUpCue}
      </div>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      className={`relative w-full ${
        isMobile ? "h-[560px]" : "h-[560px] sm:h-[620px]"
      } overflow-y-auto overscroll-contain rounded-2xl bg-white border border-black/10`}
    >
      {scrollDownCue}
      {stickySection}
      {scrollUpCue}
    </div>
  );
};

export default LiquidGlassTestimonials;
