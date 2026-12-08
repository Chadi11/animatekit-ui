import { useEffect, useRef, useState } from "react";

interface HighlightTextProps {
  text: string;
  highlightColor?: string;
  textColor?: string;
  duration?: number;
  delay?: number;
  highlightHeight?: number;
  fontSize?: number;
  repeat?: boolean;
  showDotGrid?: boolean;
  backdropColor?: string;
  className?: string;
}

const HighlightText = ({
  text,
  highlightColor = "#f97316",
  textColor = "#38190B",
  duration = 1,
  delay = 0.2,
  highlightHeight = 40,
  fontSize = 32,
  repeat = false,
  showDotGrid = true,
  backdropColor = "#FAF8F5",
  className = "",
}: HighlightTextProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          if (!repeat) observer.disconnect();
        } else if (repeat) {
          setActive(false);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [repeat]);

  const highlightSpan = (
    <span
      ref={ref}
      className={`relative inline font-bold font-['Space_Grotesk',sans-serif] ${className}`}
      style={{ fontSize, color: textColor }}
    >
      <span
        className="absolute bottom-0 left-0 rounded-sm"
        style={{
          height: `${highlightHeight}%`,
          width: active ? "100%" : "0%",
          background: highlightColor,
          zIndex: 0,
          transition: `width ${duration}s ease-out ${delay}s`,
        }}
      />
      <span className="relative z-[1]">{text}</span>
    </span>
  );

  if (!showDotGrid) {
    return highlightSpan;
  }

  return (
    <div
      className="w-full min-h-[260px] rounded-xl border border-black/10 flex items-center justify-center p-8"
      style={{
        backgroundColor: backdropColor,
        backgroundImage: "radial-gradient(circle, rgba(56, 25, 11, 0.14) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }}
    >
      {highlightSpan}
    </div>
  );
};

export default HighlightText;
export type { HighlightTextProps };
