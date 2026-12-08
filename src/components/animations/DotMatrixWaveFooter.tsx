import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import CircleFloodButton from "@/components/animations/CircleFloodButton";

export interface DotMatrixFooterLink {
  label: string;
  href: string;
}

export interface DotMatrixWaveFooterProps {
  headline?: string;
  ctaLabel?: string;
  ctaHref?: string;
  emailLabel?: string;
  email?: string;
  menuHeading?: string;
  menuLinks?: DotMatrixFooterLink[];
  hoursTitle?: string;
  hoursValue?: string;
  socialLinks?: DotMatrixFooterLink[];
  taglineLine1?: string;
  taglineLine2?: string;
  locationLine1?: string;
  locationLine2?: string;
  copyrightText?: string;
  bigWordmark?: string;
  bgColor?: string;
  gridColor?: string;
  dotColor?: string;
  waveLightColor?: string;
  ctaBgColor?: string;
  dotSize?: number;
  dotGap?: number;
  waveIntensity?: number;
  showScrollLeadIn?: boolean;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  onCtaClick?: () => void;
  onLinkClick?: (href: string, label: string) => void;
  className?: string;
}

export const DEFAULT_DOT_FOOTER_MENU_LINKS: DotMatrixFooterLink[] = [
  { label: "Components", href: "#components" },
  { label: "Pro Blocks", href: "#pro" },
];

export const DEFAULT_DOT_FOOTER_SOCIAL_LINKS: DotMatrixFooterLink[] = [
  { label: "GitHub", href: "#github" },
  { label: "X", href: "#x" },
];

interface MatrixDot {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phaseOffset: number;
}

const parseHexRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return [255, 158, 0];
};

const SpiralFooterMark = ({ color = "#F4F0EC" }: { color?: string }) => (
  <svg viewBox="0 0 28 28" fill="none" className="w-7 h-7 shrink-0 block" aria-hidden="true">
    <path
      d="M14 4.2C17.4 4.2 20.1 6.3 20.8 9.2M23.8 14C23.8 17.4 21.7 20.1 18.8 20.8M14 23.8C10.6 23.8 7.9 21.7 7.2 18.8M4.2 14C4.2 10.6 6.3 7.9 9.2 7.2"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M16.9 7.8C18.8 8.9 19.7 11 19.3 13M20.2 16.9C19.1 18.8 17 19.7 15 19.3M11.1 20.2C9.2 19.1 8.3 17 8.7 15M7.8 11.1C8.9 9.2 11 8.3 13 8.7"
      stroke={color}
      strokeWidth="2.0"
      strokeLinecap="round"
    />
    <circle cx="14" cy="14" r="2.0" fill={color} />
  </svg>
);

export const DotMatrixWaveFooter = ({
  headline = "Lightweight React & Tailwind CSS Animated UI",
  ctaLabel = "Explore Pro",
  ctaHref = "#pro",
  emailLabel = "Email us",
  email = "hello@animateui.xyz",
  menuHeading = "Main Menu",
  menuLinks = DEFAULT_DOT_FOOTER_MENU_LINKS,
  hoursTitle = "Monday–Friday",
  hoursValue = "10:00 – 17:00",
  socialLinks = DEFAULT_DOT_FOOTER_SOCIAL_LINKS,
  taglineLine1 = "Handmade for web.",
  taglineLine2 = "Built with liquid motion",
  locationLine1 = "Animate UI",
  locationLine2 = "Worldwide",
  copyrightText = "© Copyright 2026 - Animate UI",
  bigWordmark = "PRO UI",
  bgColor = "#0A0A0B",
  gridColor = "#F4F0EC",
  dotColor = "#F4F0EC",
  waveLightColor = "#FF9E00",
  ctaBgColor = "#FF9E00",
  dotSize = 3.1,
  dotGap = 8.4,
  waveIntensity = 1.0,
  showScrollLeadIn = true,
  useViewportScroll = false,
  forceMobile = false,
  onCtaClick,
  onLinkClick,
  className = "",
}: DotMatrixWaveFooterProps) => {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [footerWidth, setFooterWidth] = useState(1080);

  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const dotsRef = useRef<MatrixDot[]>([]);
  const canvasDimsRef = useRef({ width: 1000, height: 260 });
  const pointerRef = useRef({
    targetX: -9999,
    targetY: -9999,
    x: -9999,
    y: -9999,
    active: false,
    strength: 0,
    vx: 0,
    vy: 0,
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    const updateWidth = () => {
      if (el.clientWidth > 0) setFooterWidth(el.clientWidth);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isMobile = forceMobile || footerWidth < 720;

  // Build crisp dot-matrix grid sampled from the full-width wordmark silhouette
  const buildDotMatrix = useCallback(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const width = Math.max(280, Math.round(wrap.clientWidth));
    const displayText = (bigWordmark || "PRO UI").trim() || "PRO UI";
    const step = isMobile
      ? Math.max(4.6, Math.min(7.5, dotGap * 0.66))
      : Math.max(5.5, Math.min(13, dotGap));
    const height = isMobile
      ? Math.max(118, Math.round(width * 0.34))
      : Math.max(190, Math.min(310, Math.round(width * 0.235)));

    canvasDimsRef.current = { width, height };

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const offscreen = document.createElement("canvas");
    offscreen.width = width;
    offscreen.height = height;
    const octx = offscreen.getContext("2d");
    if (!octx) return;

    octx.clearRect(0, 0, width, height);
    octx.fillStyle = "#FFFFFF";
    octx.textAlign = "center";
    octx.textBaseline = "middle";

    // Fit bold uppercase typography edge-to-edge cleanly
    let fontPx = Math.round(height * 0.94);
    const maxAllowedW = width * 0.96;
    const family = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
    octx.font = `800 ${fontPx}px ${family}`;
    let measured = octx.measureText(displayText).width;
    if (measured > maxAllowedW && measured > 0) {
      fontPx = Math.max(32, Math.floor(fontPx * (maxAllowedW / measured)));
      octx.font = `800 ${fontPx}px ${family}`;
      measured = octx.measureText(displayText).width;
    }

    // Subtle horizontal squeeze check for tall narrow viewports
    const yMid = height * 0.54;
    octx.fillText(displayText, width / 2, yMid);

    const imgData = octx.getImageData(0, 0, width, height).data;
    const nextDots: MatrixDot[] = [];
    const cols = Math.floor(width / step);
    const rows = Math.floor(height / step);
    const xPad = (width - cols * step) * 0.5 + step * 0.5;
    const yPad = (height - rows * step) * 0.5 + step * 0.5;

    for (let r = 0; r < rows; r++) {
      const py = Math.round(yPad + r * step);
      if (py < 0 || py >= height) continue;
      for (let c = 0; c < cols; c++) {
        const px = Math.round(xPad + c * step);
        if (px < 0 || px >= width) continue;
        const alpha = imgData[(py * width + px) * 4 + 3];
        if (alpha > 118) {
          nextDots.push({
            hx: px,
            hy: py,
            x: px,
            y: py,
            vx: 0,
            vy: 0,
            phaseOffset: c * 0.14 + r * 0.08,
          });
        }
      }
    }

    dotsRef.current = nextDots;
  }, [bigWordmark, dotGap, isMobile]);

  useEffect(() => {
    let mounted = true;
    const runBuild = () => {
      if (mounted) buildDotMatrix();
    };
    runBuild();
    if (document.fonts?.ready) {
      document.fonts.ready.then(runBuild).catch(() => {});
    }
    const wrap = canvasWrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(runBuild);
    ro.observe(wrap);
    return () => {
      mounted = false;
      ro.disconnect();
    };
  }, [buildDotMatrix]);

  // Smooth ocean-wave ripple + Warm Amber cursor wave light loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const baseRgb = parseHexRgb(dotColor);
    const lightRgb = parseHexRgb(waveLightColor);
    let rafId = 0;
    const startTime = performance.now();

    const renderFrame = (now: number) => {
      const t = (now - startTime) * 0.001;
      const { width, height } = canvasDimsRef.current;
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const ptr = pointerRef.current;
      const targetStrength = ptr.active ? 1 : 0;
      ptr.strength += (targetStrength - ptr.strength) * 0.11;

      if (ptr.active) {
        const prevX = ptr.x < -500 ? ptr.targetX : ptr.x;
        const prevY = ptr.y < -500 ? ptr.targetY : ptr.y;
        ptr.x = prevX + (ptr.targetX - prevX) * 0.18;
        ptr.y = prevY + (ptr.targetY - prevY) * 0.18;
        ptr.vx = (ptr.targetX - prevX) * 0.18;
        ptr.vy = (ptr.targetY - prevY) * 0.18;
      } else {
        ptr.vx *= 0.88;
        ptr.vy *= 0.88;
      }

      const radius = (isMobile ? 96 : 148) * Math.max(0.75, Math.min(1.4, waveIntensity));
      const baseRadius = isMobile ? Math.max(1.6, dotSize * 0.62) : dotSize;
      const dots = dotsRef.current;

      // Soft localized backlight bloom beneath glowing wave dots
      if (ptr.strength > 0.02 && ptr.x > -400) {
        const aura = ctx.createRadialGradient(ptr.x, ptr.y, 4, ptr.x, ptr.y, radius * 0.92);
        aura.addColorStop(
          0,
          `rgba(${lightRgb[0]}, ${lightRgb[1]}, ${lightRgb[2]}, ${(0.22 * ptr.strength).toFixed(3)})`
        );
        aura.addColorStop(
          0.5,
          `rgba(${lightRgb[0]}, ${lightRgb[1]}, ${lightRgb[2]}, ${(0.08 * ptr.strength).toFixed(3)})`
        );
        aura.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);
      }

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        let targetX = dot.hx;
        let targetY = dot.hy;
        let heat = 0;
        let rScale = 1;

        if (!reducedMotion && ptr.strength > 0.008 && ptr.x > -400) {
          const dx = dot.hx - ptr.x;
          const dy = dot.hy - ptr.y;
          const dist = Math.hypot(dx, dy);

          if (dist < radius) {
            const norm = 1 - dist / radius;
            const envelope = norm * norm * (3 - 2 * norm) * ptr.strength;

            // Smooth ocean ripple wave + buoyant liquid parting displacement
            const oceanWave = Math.sin(dist * 0.055 - t * 4.4 + dot.phaseOffset * 0.15);
            const swell = Math.cos(dot.hx * 0.024 - t * 2.3) * 0.45 + 0.55;
            const nx = dist > 0.001 ? dx / dist : 0;
            const ny = dist > 0.001 ? dy / dist : 0;

            const pushDist =
              envelope *
              waveIntensity *
              ((isMobile ? 11 : 18) * (0.45 + 0.55 * swell) + oceanWave * (isMobile ? 5.5 : 8.5));

            const tangentialLift =
              envelope * waveIntensity * Math.sin(t * 3.1 + dot.phaseOffset) * (isMobile ? 2.4 : 4.2);

            targetX = dot.hx + nx * pushDist + ptr.vx * envelope * 0.45;
            targetY = dot.hy + ny * pushDist + tangentialLift + ptr.vy * envelope * 0.45;

            const waveLightFactor = 0.72 + 0.28 * (oceanWave * 0.5 + 0.5);
            heat = Math.min(1, envelope * waveLightFactor * 1.18);
            rScale = 1 + envelope * (0.28 + 0.18 * oceanWave);
          }
        } else if (reducedMotion && ptr.strength > 0.05 && ptr.x > -400) {
          const dist = Math.hypot(dot.hx - ptr.x, dot.hy - ptr.y);
          if (dist < radius) {
            const norm = 1 - dist / radius;
            heat = norm * norm * ptr.strength;
          }
        }

        // Smooth spring-damped motion so dots flow seamlessly like liquid ocean water
        dot.x += (targetX - dot.x) * 0.14;
        dot.y += (targetY - dot.y) * 0.14;

        const r = Math.round(baseRgb[0] + (lightRgb[0] - baseRgb[0]) * heat);
        const g = Math.round(baseRgb[1] + (lightRgb[1] - baseRgb[1]) * heat);
        const b = Math.round(baseRgb[2] + (lightRgb[2] - baseRgb[2]) * heat);

        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, baseRadius * rScale, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [dotColor, dotSize, isMobile, reducedMotion, waveIntensity, waveLightColor]);

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = canvasWrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerRef.current.targetX = e.clientX - rect.left;
    pointerRef.current.targetY = e.clientY - rect.top;
    pointerRef.current.active = true;
  };

  const handleCanvasPointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handleBackToTop = () => {
    if (showScrollLeadIn && !useViewportScroll && scrollBoxRef.current) {
      scrollBoxRef.current.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const footerEl = footerRef.current;
    let cur = footerEl?.parentElement ?? null;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const oy = window.getComputedStyle(cur).overflowY;
      if (oy === "auto" || oy === "scroll" || oy === "overlay") {
        cur.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      cur = cur.parentElement;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const gridLineRgba = (() => {
    const [r, g, b] = parseHexRgb(gridColor);
    return `rgba(${r}, ${g}, ${b}, 0.085)`;
  })();
  const dividerLineRgba = (() => {
    const [r, g, b] = parseHexRgb(gridColor);
    return `rgba(${r}, ${g}, ${b}, 0.22)`;
  })();

  const footerContent = (
    <footer
      ref={footerRef}
      style={{
        backgroundColor: bgColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
        backgroundImage: `linear-gradient(to right, ${gridLineRgba} 1px, transparent 1px), linear-gradient(to bottom, ${gridLineRgba} 1px, transparent 1px)`,
        backgroundSize: isMobile ? "56px 56px" : "84px 84px",
      }}
      className={`relative w-full overflow-hidden text-white select-none ${
        isMobile ? "px-5 pt-9 pb-5" : "px-8 sm:px-12 pt-11 sm:pt-14 pb-6"
      }`}
    >
      <div className="relative z-10 max-w-[1380px] mx-auto">
        <div
          className={
            isMobile
              ? "flex flex-col gap-9"
              : "grid grid-cols-12 gap-8 items-start"
          }
        >
          {/* Left Column: Spiral Mark + Headline + Circle Flood CTA + Email (matching LiquidRiseFooter brand & copy) */}
          <div className={isMobile ? "space-y-6" : "col-span-6 space-y-10"}>
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <SpiralFooterMark color={gridColor} />
                <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#F4F0EC]/70">
                  {locationLine1} · {locationLine2}
                </span>
              </div>

              <h2
                className={`${
                  isMobile
                    ? "text-[30px] leading-[1.06] max-w-[310px]"
                    : "text-[40px] lg:text-[46px] leading-[1.03] max-w-[460px]"
                } font-semibold tracking-[-0.03em] text-white`}
              >
                {headline}
              </h2>

              <CircleFloodButton
                label={ctaLabel}
                buttonColor={ctaBgColor}
                floodColor="#F4F0EC"
                textColor="#0A0A0B"
                hoverTextColor="#0A0A0B"
                borderColor={ctaBgColor}
                size="sm"
                durationMs={850}
                onClick={() => {
                  onCtaClick?.();
                  onLinkClick?.(ctaHref, ctaLabel);
                }}
              />
            </div>

            <div className="space-y-0.5">
              <p className="text-[12px] text-[#F4F0EC]/65 font-normal">{emailLabel}</p>
              <a
                href={`mailto:${email}`}
                onClick={(e) => {
                  e.preventDefault();
                  onLinkClick?.(`mailto:${email}`, email);
                }}
                className="inline-block text-[14px] sm:text-[15px] font-medium text-white tracking-[-0.01em] hover:text-[#FF9E00] transition-colors"
              >
                {email}
              </a>
            </div>
          </div>

          {/* Right Side Columns: Main Menu + Working Hours + Socials + Tagline/Location */}
          <div className={isMobile ? "space-y-8" : "col-span-6 flex flex-col justify-between min-h-[270px]"}>
            <div className={isMobile ? "grid grid-cols-2 gap-6" : "grid grid-cols-3 gap-6"}>
              {/* Main Menu */}
              <div className="space-y-3">
                <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#F4F0EC]/55">
                  {menuHeading}
                </p>
                <ul className="space-y-1.5">
                  {menuLinks.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        onClick={(e) => {
                          if (link.href.startsWith("#")) e.preventDefault();
                          onLinkClick?.(link.href, link.label);
                        }}
                        className="inline-block text-[14px] font-semibold text-white tracking-[-0.01em] hover:translate-x-1 hover:text-[#FF9E00] transition-all duration-200"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Working Hours */}
              <div className="text-[12px] font-medium text-[#F4F0EC]/75 leading-[1.5]">
                <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#F4F0EC]/55 mb-2.5">
                  Studio Hours
                </p>
                <p>{hoursTitle}</p>
                <p className="tabular-nums text-white">{hoursValue}</p>
              </div>

              {/* Socials */}
              <div className={isMobile ? "col-span-2 flex flex-wrap gap-6" : "space-y-2 justify-self-end text-left"}>
                <p className="w-full text-[11px] font-mono uppercase tracking-[0.14em] text-[#F4F0EC]/55 mb-1">
                  Connect
                </p>
                {socialLinks.map((soc) => (
                  <div key={soc.label}>
                    <a
                      href={soc.href}
                      onClick={(e) => {
                        if (soc.href.startsWith("#")) e.preventDefault();
                        onLinkClick?.(soc.href, soc.label);
                      }}
                      className="group inline-flex items-center gap-1.5 text-[14px] font-semibold text-white tracking-[-0.01em] hover:text-[#FF9E00] transition-colors"
                    >
                      <span>{soc.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom-Right Tagline */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 items-end pt-2">
              <div className="sm:col-span-2 text-[12px] sm:text-[13px] font-medium text-[#F4F0EC]/85 leading-[1.4]">
                <p>{taglineLine1}</p>
                <p>{taglineLine2}</p>
              </div>
              <div className="text-[12px] sm:text-[13px] font-medium text-[#F4F0EC]/85 leading-[1.4] sm:justify-self-end">
                <p>{locationLine1}</p>
                <p>{locationLine2}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Hairline #F4F0EC Divider + Copyright & Back-to-Top Bar */}
        <div
          style={{ borderColor: dividerLineRgba }}
          className={`${isMobile ? "mt-10 pt-4" : "mt-12 pt-4"} border-t flex items-center justify-between gap-4`}
        >
          <p className="text-[11px] font-mono tracking-[0.06em] text-[#F4F0EC]/70">
            {copyrightText}
          </p>

          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#F4F0EC]/75 hover:text-[#FF9E00] transition-colors cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>

        {/* Interactive Ocean-Wave Dot-Matrix Wordmark */}
        <div
          ref={canvasWrapRef}
          onPointerMove={handleCanvasPointerMove}
          onPointerDown={handleCanvasPointerMove}
          onPointerLeave={handleCanvasPointerLeave}
          onPointerCancel={handleCanvasPointerLeave}
          aria-label={`${bigWordmark || "PRO UI"} interactive dot matrix typography`}
          className="relative w-full mt-5 sm:mt-7 cursor-crosshair touch-pan-y"
        >
          <canvas ref={canvasRef} className="block w-full" />
        </div>
      </div>
    </footer>
  );

  if (!showScrollLeadIn) {
    return <div className={`relative w-full ${className}`}>{footerContent}</div>;
  }

  const leadInSection = (
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={`relative w-full ${
        useViewportScroll ? "min-h-screen" : "h-full min-h-full"
      } bg-[#F4F0EC] flex flex-col items-center justify-center px-6 text-center select-none`}
    >
      <p className="text-sm sm:text-base font-medium text-[#5E5751] tracking-tight">
        Scroll down and hover the dotted letters
      </p>
      <svg
        viewBox="0 0 24 38"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mt-4 w-5 h-8 text-[#8C837A]"
      >
        <path d="M12 2v32" />
        <path d="M6 28l6 6 6-6" />
      </svg>
    </div>
  );

  if (useViewportScroll) {
    return (
      <div className={`relative w-full ${className}`}>
        {leadInSection}
        {footerContent}
      </div>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      className={`relative w-full ${
        isMobile ? "h-[560px]" : "h-[560px] sm:h-[620px]"
      } overflow-y-auto overscroll-contain rounded-2xl bg-[#F4F0EC] border border-black/10 ${className}`}
    >
      {leadInSection}
      {footerContent}
    </div>
  );
};

export default DotMatrixWaveFooter;
