export type ComponentTier = "free" | "pro";

/**
 * Future billing intervals supported by the Pro catalog structure.
 * Billing is intentionally disabled right now — all Pro components
 * remain unlocked for every visitor until payment plans are activated.
 */
export type ProBillingInterval = "monthly" | "quarterly-3m" | "quadrimester-4m" | "lifetime";

export interface ProComponentMeta {
  id: string;
  name: string;
  category: "Navigations" | "Sections" | "Buttons";
  path: string;
  tier: ComponentTier;
  unlockedForFree: boolean;
  tagline: string;
  description: string;
  highlights: string[];
}

export const PRO_ACCESS_STATUS = {
  billingEnabled: false,
  plannedIntervals: ["monthly", "quarterly-3m", "quadrimester-4m", "lifetime"] as ProBillingInterval[],
  bannerHeadline: "Early Pro Access — Free for Everyone Right Now",
  bannerCopy:
    "All Pro components are currently unlocked to preview, customize, and copy with no account or payment required while Pro membership plans are being prepared.",
};

export const PRO_COMPONENTS: ProComponentMeta[] = [
  {
    id: "mega-menu-navbar",
    name: "Mega Menu Navbar",
    category: "Navigations",
    path: "/navigations/mega-menu-navbar",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Split floating header with portrait mega-menus and 3-card drawer",
    description:
      "Floating dual-pill navigation system featuring hover-intent editorial portrait mega-menus, a circular showcase trigger, custom brand/CTA media inputs, and a responsive mobile accordion drawer.",
    highlights: ["Hover-intent mega menus", "3-card showcase trigger", "Responsive mobile drawer"],
  },
  {
    id: "audience-deck-showcase",
    name: "Audience Deck Showcase",
    category: "Sections",
    path: "/sections/audience-deck-showcase",
    tier: "pro",
    unlockedForFree: true,
    tagline: "5-card notched stack with edge-wrap transitions and 360° satellites",
    description:
      "Full-width feature section pairing a sequential top/bottom wrap-around card stack with four delayed spinning satellite cards and a tactile floating switcher bar.",
    highlights: ["Edge-wrap card stack", "360° spinning satellites", "Dot-grid editorial stage"],
  },
  {
    id: "liquid-arrow-button",
    name: "Liquid Arrow Button",
    category: "Buttons",
    path: "/buttons/liquid-arrow",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Water-smooth metaball pill button with traversing liquid arrow orb",
    description:
      "High-craft interactive CTA where a touching arrow circle merges into the stationary pill like liquid water on hover, emerges first as a leading droplet on the opposite side, and snaps cleanly into place.",
    highlights: ["SVG metaball liquid bridge", "Staggered droplet follow-through", "Zero-gap pill attachment"],
  },
  {
    id: "bouncy-button",
    name: "Bouncy Button",
    category: "Buttons",
    path: "/buttons/bouncy-button",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Two-block CTA where the label tilts and the arrow hops sides on a live spring",
    description:
      "Geometric two-piece button pairing a bold uppercase label block with a square arrow tile that trades sides and tilts playfully using damped harmonic spring physics.",
    highlights: ["Damped spring physics", "Playful label tilt", "Zero-dependency motion"],
  },
  {
    id: "arrow-shift-button",
    name: "Arrow Shift Button",
    category: "Buttons",
    path: "/buttons/arrow-shift",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Frosted-glass capsule where the arrow clips out right and enters smoothly left",
    description:
      "Translucent backdrop-blurred CTA where hovering slides the right arrow cleanly past the curved edge while a twin arrow enters from the opposite rim, nudging the label over.",
    highlights: ["Frosted backdrop blur", "Edge-clipped arrow wrap", "Reversible GPU glide"],
  },
  {
    id: "arrow-reveal-button",
    name: "Arrow Reveal Button",
    category: "Buttons",
    path: "/buttons/arrow-reveal",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Volume-conserving pill that tapers as a round arrow buds out and tucks back in",
    description:
      "Minimalist dark pill button that contracts its height and padding proportionally while budding a circular arrow out of its right edge via an SVG gooey meniscus.",
    highlights: ["Proportional pill contraction", "Gooey bud pinch-off", "Smooth tuck-back leave"],
  },
  {
    id: "dock-button",
    name: "Dock Button",
    category: "Buttons",
    path: "/buttons/dock-button",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Liquid cream capsule where the arrow circle glides inside and docks cleanly",
    description:
      "Warm espresso-inspired CTA where a touching outer circle slides smoothly inside the extending pill on hover, while the circular mask shoots the arrow out right and brings it back in from behind.",
    highlights: ["Liquid rim extension", "Masked internal arrow replay", "Clean docked padding"],
  },
  {
    id: "circle-morph-button",
    name: "Circle Morph Button",
    category: "Buttons",
    path: "/buttons/circle-morph",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Coral CTA where the trailing circle shrinks away as a twin circle blooms left",
    description:
      "Geometric coral-salmon button whose white chevron circle smoothly scales down on hover while the label glides over to make room for a fresh circle blooming smoothly on the left edge.",
    highlights: ["Shrink-and-bloom circle swap", "Mirror-symmetric glide", "Zero layout shift"],
  },
  {
    id: "morphing-navigation",
    name: "Morphing Navigation",
    category: "Navigations",
    path: "/navigations/morphing-navigation",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Borderless photographic header where clicking links morphs in new studio imagery",
    description:
      "Full-bleed architectural hero navigation triggered exclusively via the right Menu circle, morphing open a discipline drawer where every clicked link re-morphs in fresh gallery photographs live.",
    highlights: ["Circle-only menu trigger", "Per-link image morph", "Navbar Only / Full Hero export"],
  },
  {
    id: "top-morphing-navigation",
    name: "Top Morphing Navigation",
    category: "Navigations",
    path: "/navigations/top-morphing-navigation",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Top-center floating pill that grows downward with a bounce around a fixed wordmark",
    description:
      "Compact floating navigation capsule anchored over an architectural studio hero with symmetrical corner spacing and a bare three-line trigger that grows the menu downward on a spring bounce.",
    highlights: ["Fixed-center text lockup", "Spring-bounce growth", "Navbar Only / Full Hero export"],
  },
  {
    id: "bottom-morphing-navigation",
    name: "Bottom Morphing Navigation",
    category: "Navigations",
    path: "/navigations/bottom-morphing-navigation",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Bottom-anchored floating capsule growing upward into a studio menu with a circle X close",
    description:
      "Thumb-friendly navigation bar pinned along the bottom edge that expands smoothly upward into an editorial drawer while converting the trigger circle in place into an X dismiss button.",
    highlights: ["Upward drawer morph", "In-place circle X close", "Navbar Only / Full Hero export"],
  },
  {
    id: "diagonal-full-screen",
    name: "Diagonal Full Screen",
    category: "Navigations",
    path: "/navigations/diagonal-full-screen",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Two-plane diagonal website glide with logo image-to-text morph and live photo card swap",
    description:
      "Coordinated full-viewport diagonal transition where hovering Menu slides the hero away diagonally, morphs the corner logo mark into text, staggers stacked links, sweeps underlines, and swaps the featured photo live.",
    highlights: ["Diagonal hero + menu glide", "Logo mark-to-text morph", "Staggered link photo swap"],
  },
  {
    id: "push-down-drawer",
    name: "Push-Down Drawer",
    category: "Navigations",
    path: "/navigations/push-down-drawer",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Top reveal sliding the entire website downward to expose 3 staggered columns & orange hover squares",
    description:
      "Signature top-drawer architecture pushing the whole website downward smoothly to reveal two primary link columns, a utility column with language toggle and socials, and expanding orange squares that nudge hovered links right.",
    highlights: ["Full-website push-down", "Expanding orange square hover", "3-column + En/Es utility"],
  },
  {
    id: "page-drop-navigation",
    name: "Page Drop Navigation",
    category: "Navigations",
    path: "/navigations/page-drop-navigation",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Studio light theme where the whole website shrinks to the bottom above 4 cascading cards",
    description:
      "Architectural portfolio navigation where opening shrinks the full page smoothly into a bottom miniature dock while four vertical colored destination cards cascade sequentially above it.",
    highlights: ["Bottom miniature page dock", "4 vertical staggered cards", "Studio light aesthetic"],
  },
  {
    id: "minimal-top-morph",
    name: "Minimal Top Morph",
    category: "Navigations",
    path: "/navigations/minimal-top-morph",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Fixed compact top pill with Light/Dark toggle inside an expanding frosted glass dropdown",
    description:
      "Crisp editorial header centering a compact obsidian pill with Light/Dark switcher inside an expanding frosted glass sheet that reveals staggered links with solid black hover squares.",
    highlights: ["Fixed pill + glass wrapper", "Solid black square hover", "Live Light/Dark theme switch"],
  },
];

export const PRO_COMPONENT_PATHS = new Set(PRO_COMPONENTS.map((item) => item.path));

export const isProPath = (path: string) => PRO_COMPONENT_PATHS.has(path);
