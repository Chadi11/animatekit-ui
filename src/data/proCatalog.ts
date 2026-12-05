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
];

export const PRO_COMPONENT_PATHS = new Set(PRO_COMPONENTS.map((item) => item.path));

export const isProPath = (path: string) => PRO_COMPONENT_PATHS.has(path);
