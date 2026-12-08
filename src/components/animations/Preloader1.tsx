import { useState, useEffect, useRef } from "react";

export interface SplitCurtainRevealProps {
  onComplete?: () => void;
  greetings?: { text: string; lang: string }[];
  intervalMs?: number;
  stripColor?: string;
  stripCount?: number;
  landingContent?: React.ReactNode;
  contained?: boolean;
  forceMobile?: boolean;
  className?: string;
}

const DEFAULT_GREETINGS = [
  { text: "Hello", lang: "en" },
  { text: "你好", lang: "zh" },
  { text: "مرحبًا", lang: "ar" },
  { text: "Hola", lang: "es" },
  { text: "こんにちは", lang: "ja" },
];

const Preloader1 = ({
  onComplete,
  greetings = DEFAULT_GREETINGS,
  intervalMs = 700,
  stripColor = "#f97316",
  stripCount = 8,
  landingContent,
  contained = false,
  forceMobile = false,
  className = "",
}: SplitCurtainRevealProps) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealing, setIsRevealing] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [containerWidth, setContainerWidth] = useState(960);

  useEffect(() => {
    const el = rootRef.current;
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

  useEffect(() => {
    let revealDoneTimer: number | undefined;
    if (currentIndex < greetings.length - 1) {
      const t = window.setTimeout(() => setCurrentIndex((p) => p + 1), intervalMs);
      return () => window.clearTimeout(t);
    } else {
      const t = window.setTimeout(() => {
        setIsRevealing(true);
        revealDoneTimer = window.setTimeout(() => {
          setIsDone(true);
          onComplete?.();
        }, 1400);
      }, 800);
      return () => {
        window.clearTimeout(t);
        if (revealDoneTimer !== undefined) window.clearTimeout(revealDoneTimer);
      };
    }
  }, [currentIndex, greetings.length, intervalMs, onComplete]);

  const isMobile = forceMobile || containerWidth < 640;

  return (
    <div
      ref={rootRef}
      className={`${
        contained ? "relative isolate z-0 w-full min-h-[540px] sm:min-h-[600px] rounded-2xl" : "fixed inset-0 z-[100]"
      } overflow-hidden select-none ${className}`}
    >
      {/* Revealed Landing Surface */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center z-[1]"
        style={{
          background: "#FAF8F5",
          opacity: isDone ? 1 : isRevealing ? 1 : 0,
          transition: "opacity 0.45s ease 0.2s",
        }}
      >
        {landingContent ?? (
          <div className="max-w-lg space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#38190B]/55">
              Welcome Inside
            </p>
            <h2
              className={`${
                isMobile ? "text-[26px]" : "text-[34px] sm:text-[42px]"
              } font-bold text-[#1A1411] tracking-[-0.03em] leading-[1.08]`}
            >
              Your experience begins here
            </h2>
            <p className="text-sm text-[#57534E] leading-relaxed">
              Multi-strip vertical curtain transition tailored for clean editorial launches.
            </p>
          </div>
        )}
      </div>

      {/* Strip Curtain Overlay */}
      {!isDone && (
        <div className="absolute inset-0 z-50 pointer-events-none">
          {Array.from({ length: stripCount }).map((_, i) => (
            <div
              key={i}
              className="absolute inset-0"
              style={{
                backgroundColor: stripColor,
                clipPath: `polygon(${i * (100 / stripCount)}% 0%, ${(i + 1) * (100 / stripCount)}% 0%, ${(i + 1) * (100 / stripCount)}% 100%, ${i * (100 / stripCount)}% 100%)`,
                transform: isRevealing ? "translateY(-100%)" : "translateY(0)",
                transition: "transform 0.72s cubic-bezier(0.76,0,0.24,1)",
                transitionDelay: isRevealing ? `${i * 75}ms` : "0ms",
              }}
            />
          ))}
        </div>
      )}

      {/* Greeting Sequence */}
      {!isDone && (
        <div
          className="absolute inset-0 z-[60] flex items-center justify-center pointer-events-none"
          style={{
            opacity: isRevealing ? 0 : 1,
            transition: "opacity 0.48s ease",
          }}
        >
          {greetings.map((greeting, index) => (
            <div
              key={index}
              className="absolute inset-0 flex items-center justify-center px-4 text-center"
              style={{
                opacity: index === currentIndex ? 1 : 0,
                transform:
                  index === currentIndex
                    ? "scale(1) translateY(0)"
                    : index < currentIndex
                      ? "scale(0.92) translateY(-16px)"
                      : "scale(1.08) translateY(16px)",
                transition: "opacity 0.48s ease, transform 0.48s ease",
                fontFamily:
                  greeting.lang === "ar"
                    ? "Arial, sans-serif"
                    : greeting.lang === "zh" || greeting.lang === "ja"
                      ? "system-ui, sans-serif"
                      : "inherit",
              }}
            >
              <h1
                className="font-black m-0 text-white"
                style={{
                  fontSize: isMobile ? "44px" : "clamp(54px, 9vw, 96px)",
                  letterSpacing: "-2px",
                  textShadow: "0 4px 30px rgba(0,0,0,0.12)",
                }}
              >
                {greeting.text}
              </h1>
            </div>
          ))}

          {/* Progress Dots */}
          <div className="absolute bottom-14 sm:bottom-20 left-1/2 -translate-x-1/2 flex items-center gap-2.5">
            {greetings.map((_, i) => (
              <div
                key={i}
                className="h-1.5 rounded-sm"
                style={{
                  width: i === currentIndex ? (isMobile ? 28 : 40) : 8,
                  background: i === currentIndex ? "#fff" : "rgba(255,255,255,0.32)",
                  transition: "width 0.3s ease, background 0.3s ease",
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Preloader1;
