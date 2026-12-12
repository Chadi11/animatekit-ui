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
  category:
    | "Navigations"
    | "Sections"
    | "Section Transitions"
    | "Buttons"
    | "Preloaders"
    | "Interactive"
    | "Text Animations";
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
  {
    id: "elastic-morph-navbar",
    name: "Elastic Morph Navbar",
    category: "Navigations",
    path: "/navigations/elastic-morph-navbar",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Liquid edge dome pill bar with amber-led menu wipe, 4 hover strokes & ChaDi wordmark morph",
    description:
      "Warm editorial portfolio pill navigation combining a bottom-edge liquid dome Menu hover, an amber-leads-espresso elastic expansion, four non-repeating link underlines, and a kinetic ChaDi-to-Developer wordmark morph.",
    highlights: ["Liquid dome edge hover", "Amber-leads-espresso chase", "ChaDi ↔ Developer letter morph"],
  },
  {
    id: "detached-studio-navbar",
    name: "Detached Studio Navbar",
    category: "Navigations",
    path: "/navigations/detached-studio-navbar",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Dark floating studio bar detaching into a 3-column card with coral square slide hover",
    description:
      "Obsidian portfolio header where hovering CHADI or MENU glides the top actions inward into a floating matte charcoal bar above a detached menu card with sliding coral hover squares, clean contact info, and static ChaDi studio illustration.",
    highlights: ["Detached floating top bar", "Coral square link slide", "CHADI / MENU hover & click"],
  },
  {
    id: "liquid-metaball-nav",
    name: "Liquid Metaball Nav",
    category: "Navigations",
    path: "/navigations/liquid-metaball-nav",
    tier: "pro",
    unlockedForFree: true,
    tagline: "SVG gooey-bridged pod header with Warm Amber CTA & AI video prompt studio hero",
    description:
      "Dual-layer SVG metaball navigation bar connecting a right-pivot rotating logo pod, expanding menu links, and a Warm Amber action pill over a #F4F0EC linen AI video prompt workspace.",
    highlights: ["SVG metaball liquid necks", "Right-pivot logo turn", "AI video prompt bar"],
  },
  {
    id: "liquid-dome-button",
    name: "Liquid Dome Button",
    category: "Buttons",
    path: "/buttons/liquid-dome",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Warm espresso pill with rising bottom-edge liquid dome fill, rolling text & fluffy squash",
    description:
      "Signature Elastic Morph hero CTA extracted into a standalone pill button featuring a bottom-left rising liquid dome wipe, dual-layer vertical text roll, and customizable squash-and-rebound physics.",
    highlights: ["Rising liquid dome wipe", "Dual-layer text roll", "Fluffy squash & rebound"],
  },
  {
    id: "circle-flood-button",
    name: "Circle Flood Button",
    category: "Buttons",
    path: "/buttons/circle-flood",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Crisp obsidian pill whose inset orange circle floods smoothly across the button",
    description:
      "Tactile agency CTA pairing a matte black capsule and crisp outline with an inset vermilion circle that expands radially on hover to flood the entire button while keeping the arrow crisp.",
    highlights: ["Radial circle flood wipe", "Adaptive ResizeObserver fill", "Crisp 1px dark rim"],
  },
  {
    id: "liquid-rise-footer",
    name: "Liquid Rise Footer",
    category: "Sections",
    path: "/sections/liquid-rise-footer",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Vermilion studio footer with ribbon backdrop and scroll-triggered fluffy PRO UI rise",
    description:
      "Editorial orange footer section with a continuous SVG ribbon loop, asymmetric studio navigation and contact columns, Circle Flood CTA, and staggered liquid-elastic PRO UI bottom typography.",
    highlights: ["Scroll-triggered PRO UI rise", "Fluffy stretch & squash bounce", "Continuous SVG ribbon"],
  },
  {
    id: "dot-matrix-wave-footer",
    name: "Dot Matrix Wave Footer",
    category: "Sections",
    path: "/sections/dot-matrix-wave-footer",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Obsidian black & #F4F0EC gridded footer with ocean-ripple Warm Amber dot typography",
    description:
      "Black editorial studio footer with #F4F0EC architectural grid lines, Liquid Rise Footer studio copy, and an interactive full-width dot-matrix wordmark displaced by smooth ocean ripples and Warm Amber wave light.",
    highlights: ["Ocean-ripple dot physics", "#FF9E00 wave light glow", "#F4F0EC black hairline grid"],
  },
  {
    id: "liquid-glass-testimonials",
    name: "Liquid Glass Testimonials",
    category: "Sections",
    path: "/sections/liquid-glass-testimonials",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Pinned decrypted TRUSTED FEEDBACK title behind reversible frosted glass cards",
    description:
      "Sticky-scroll black testimonial showcase where TRUSTED FEEDBACK decrypts into focus while translucent backdrop-blurred review cards glide upward across it and reverse smoothly on scroll up.",
    highlights: ["Decrypted centerpiece title", "Optical glass blur refraction", "Bidirectional sticky runway"],
  },
  {
    id: "liquid-toolkit-scroller",
    name: "Liquid Toolkit Scroller",
    category: "Sections",
    path: "/sections/liquid-toolkit-scroller",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Curved scroll role stack paired with studio photography cards & liquid pop physics",
    description:
      "Dark studio scroll showcase locking The creative toolkit for: beside a curved role stack (Agencies through Freelancers and You!) synced with elastic popping studio photography cards.",
    highlights: ["Parabolic curved role stack", "Liquid pop studio photos", "Click & scroll bidirectional"],
  },
  {
    id: "split-portal-reveal",
    name: "Split Portal Reveal",
    category: "Preloaders",
    path: "/preloaders/split-portal-reveal",
    tier: "pro",
    unlockedForFree: true,
    tagline: "4-stage split portal intro expanding edge-to-edge into a Pro SaaS Hero",
    description:
      "Warm editorial SaaS reveal pairing a split brand wordmark and #38190B pill labels around an expanding photo portal (AI Video → Demo SaaS → AI Images → Motion) that blooms full-bleed into Minimal Top Morph and Circle Flood Button.",
    highlights: ["4-stage corner bloom", "Minimal Top Morph hero", "Circle Flood Button CTA"],
  },
  {
    id: "scroll-morph-faq",
    name: "Scroll Morph FAQ",
    category: "Section Transitions",
    path: "/section-transitions/scroll-morph-faq",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Scroll-driven 4-stage split morph expanding into frosted glass FAQ accordions",
    description:
      "Sticky-scroll editorial showcase that scrubs 4-stage split-morph imagery smoothly edge-to-edge on scroll before revealing interactive frosted dark glass FAQ accordion cards.",
    highlights: ["Scroll-scrubbed corner expand", "Frosted glass accordions", "Responsive stacked mobile"],
  },
  {
    id: "liquid-bubble-bloom",
    name: "Liquid Bubble Bloom",
    category: "Section Transitions",
    path: "/section-transitions/liquid-bubble-bloom",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Pinching liquid orb rising out of a water crest to bloom into letter-by-letter About copy",
    description:
      "Creative variant pairing the ChaDi Elastic Morph Hero with a pinching surface droplet that detaches cleanly upward, floats as a buoyant orb, and blooms into an irregular multi-lobed wave revealing progressive letter-by-letter About copy.",
    highlights: ["Pinching liquid droplet", "Buoyant multi-wave bloom", "Letter-by-letter scroll ink"],
  },
  {
    id: "dark-obsidian-wave",
    name: "Dark Obsidian Wave",
    category: "Section Transitions",
    path: "/section-transitions/dark-obsidian-wave",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Gold-rimmed obsidian crest wiping into ivory and gold letter-by-letter reveals",
    description:
      "Nocturnal section transition pairing Minimal Top Morph and Circle Flood Button over studio architecture with a rising gold-outlined obsidian wave and character-by-character statement illumination.",
    highlights: ["Gold-rimmed wave crest", "Ivory & gold letter sweep", "Composes Pro controls"],
  },
  {
    id: "slanted-chapter-reveal",
    name: "Slanted Chapter Reveal",
    category: "Section Transitions",
    path: "/section-transitions/slanted-chapter-reveal",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Multi-chapter scroll where a slanted story card zooms full-bleed then peels upward",
    description:
      "Multi-chapter editorial scroll reveal pairing two lavender chapters with a tilted, rounded white story card that straightens full-bleed across five photographic rows before peeling upward in reverse parity.",
    highlights: ["Slanted card zoom & exit", "5 photographic story rows", "Bidirectional chapter deck"],
  },
  {
    id: "center-bubble-bloom",
    name: "Center Bubble Bloom",
    category: "Section Transitions",
    path: "/section-transitions/center-bubble-bloom",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Pure center-emerging bubble from Top Morphing hero blooming out with organic waves",
    description:
      "Opens directly on the Top Morphing Navigation architectural hero and expands a pure center bubble—with zero bottom wave—outward in harmonic organic waves to reveal a crisp white centered second section.",
    highlights: ["Center-origin portal bloom", "Top Morphing hero default", "Zero bottom water wave"],
  },
  {
    id: "split-curtain-reveal",
    name: "Split Curtain Reveal",
    category: "Preloaders",
    path: "/preloaders/split-curtain-reveal",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Multilingual greeting sequence parting in staggered vertical strips",
    description:
      "Editorial launch preloader cycling cleanly across five global greetings before parting upwards in staggered vertical strips, complete with Desktop, Mobile, and Full Screen inspection.",
    highlights: ["5-language greeting cycle", "Staggered strip wipe", "Desktop & Mobile fullscreen"],
  },
  {
    id: "highlight-text",
    name: "Highlight Text",
    category: "Text Animations",
    path: "/text-animations/highlight-text",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Warm #38190B ink highlighter pen sweep over a tactile studio dot grid",
    description:
      "Scroll-reactive highlighter marker animation rendering crisp espresso #38190B typography over an architectural dot-grid stage with customizable sweep duration and marker height.",
    highlights: ["Warm #38190B espresso ink", "Editorial dot-grid backdrop", "Viewport scroll trigger"],
  },
  {
    id: "circular-text-2",
    name: "Circular Text 2",
    category: "Text Animations",
    path: "/text-animations/circular-text-2",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Kinetic scale-and-opacity pulse ring tuned to 105px / 130ms / 28px / 1.8x",
    description:
      "Circular typographic orbit over an obsidian black backdrop pulsing with a continuous 1.8x scale wave at 28px character scale and 130ms pacing.",
    highlights: ["105px calibrated orbit", "1.8x kinetic pulse wave", "Crisp obsidian backdrop"],
  },
  {
    id: "motion-trail-image",
    name: "Motion Trail Image",
    category: "Interactive",
    path: "/interactive/motion-trail-image",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Cursor-following photography card with lagged fading ghost echoes",
    description:
      "Interactive pointer-tracked showcase image emitting silky decaying ghost copies along the cursor trajectory with configurable smoothing, trail count, and fade curve.",
    highlights: ["Lagged RAF ghost trail", "Configurable fade decay", "Smooth pointer interpolation"],
  },
  {
    id: "kinetic-portrait-dock",
    name: "Kinetic Portrait Dock",
    category: "Interactive",
    path: "/interactive/kinetic-portrait-dock",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Thumbnail dock with neighboring spread push, orange arrow pill & letter-by-letter drop swap",
    description:
      "Dark obsidian showcase pairing a horizontal row of rounded-square portraits with centered condensed display typography that drops letter-by-letter while an orange circular diagonal-arrow badge pops onto the zoomed frame.",
    highlights: ["Neighbor-parting hover zoom", "Orange circular diagonal badge", "Letter-by-letter wordmark swap"],
  },
  {
    id: "swipe-peek-deck",
    name: "Swipe Peek Deck",
    category: "Interactive",
    path: "/interactive/swipe-peek-deck",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Warm #38190B espresso card stack peeking behind on both flanks with smooth drag-behind swipe",
    description:
      "Tactile rounded photo card deck where trailing cards visibly peek out symmetrically behind Card 1 on both left and right edges, cycling smoothly behind the stack on pointer drag, click, or arrow navigation.",
    highlights: ["Left & right edge peek", "Smooth drag-behind rotation", "Warm #38190B espresso backdrop"],
  },
  {
    id: "clip-path-scroll-reveal",
    name: "Clip Path Scroll Reveal",
    category: "Interactive",
    path: "/interactive/clip-path-scroll-reveal",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Scroll-triggered clip-path unmasking sequence with brightness transitions & receding zoom",
    description:
      "Sticky-scroll editorial photo sequence on #38190B espresso that unclips each frame step-by-step via clip-path and scrim transitions, expands it full focus at center, and zooms it smoothly smaller into the background with a compact right-side track.",
    highlights: ["Step-by-step clip-path unmask", "Right-side desktop bar", "Custom photo importer"],
  },
  {
    id: "stacked-clip-reveal",
    name: "Stacked Clip Reveal",
    category: "Interactive",
    path: "/interactive/stacked-clip-reveal",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Pure #F4F0EC stacked gallery with gradual front clip-path wipes & receding depth",
    description:
      "Minimalist #F4F0EC scroll gallery with zero overlaid text or loading lines where incoming frames unmask smoothly upward from the bottom edge as earlier images glide back behind them.",
    highlights: ["Pure #F4F0EC media canvas", "Gradual bottom-up clip wipe", "Reversible depth stack"],
  },
  {
    id: "curved-card-wheel",
    name: "Curved Card Wheel",
    category: "Interactive",
    path: "/interactive/curved-card-wheel",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Crisp white orbital card wheel with left-aligned #38190B header, grab swipe & circular arrows",
    description:
      "Bright white showcase pairing a left-aligned #38190B heading and hero-gray summary with an orbital horizontal image rail visitors can drag smoothly across a curved horizon or step via circular arrow buttons.",
    highlights: ["Left-aligned #38190B header", "Continuous orbital swipe", "Custom image importer"],
  },
  {
    id: "focus-blur-carousel",
    name: "Focus Blur Carousel",
    category: "Interactive",
    path: "/interactive/focus-blur-carousel",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Text-free horizontal swipe track with optical side blur & crisp full-section backdrop crossfade",
    description:
      "Distraction-free horizontal gallery keeping every foreground card the same size while only the center frame stays razor sharp against blurred neighbors and an unblurred full-section photo background.",
    highlights: ["Sharp center, blurred sides", "Crisp full-bleed section bg", "Zero text overlays"],
  },
  {
    id: "zigzag-flip-cards",
    name: "Zigzag Flip Cards",
    category: "Sections",
    path: "/sections/zigzag-flip-cards",
    tier: "pro",
    unlockedForFree: true,
    tagline: "W-staggered touching linen, espresso, amber & terracotta cards with 3D hover flips",
    description:
      "Obsidian dark section uniting four seamless warm-toned cards arranged in a rhythmic high-low-high-low W stagger where hovering smoothly flips each card between photography and editable studio copy.",
    highlights: ["Touching W zigzag layout", "Alternating Image/Text rests", "GPU 3D Y-axis flip"],
  },
  {
    id: "alternating-stack-reveal",
    name: "Alternating Stack Reveal",
    category: "Sections",
    path: "/sections/alternating-stack-reveal",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Swipe-down dark reveal blurring center typography as warm cards fly in from right & left",
    description:
      "Scroll-driven obsidian showcase starting with a Swipe Down lead-in into a crisp centerpiece headline that smoothly blurs behind while linen, espresso, amber, and terracotta cards alternate flying in from right and left.",
    highlights: ["Right & left alternating fly-in", "Center text optical blur", "Responsive mobile copy"],
  },
  {
    id: "scroll-timeline-steps",
    name: "Scroll Timeline Steps",
    category: "Sections",
    path: "/sections/scroll-timeline-steps",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Scroll-driven milestone timeline drawing an orange rail horizontally on desktop & vertically on mobile",
    description:
      "Warm off-white editorial sequence opening with a Scroll Down cue before progressively scaling numbered orange square markers, drawing a continuous horizontal or vertical mobile rail, and fading in photography and editable step copy.",
    highlights: ["Desktop & mobile rails", "Scaling [1][2][3] badges", "Synchronized media & copy fade"],
  },
  {
    id: "winding-scroll-path",
    name: "Winding Scroll Path",
    category: "Sections",
    path: "/sections/winding-scroll-path",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Warm #F4F4F2 section with continuous #FF5A00 SVG loop path across 5 zigzag steps",
    description:
      "Scroll-driven showcase entering straight from the top-center border edge alongside an editorial header, winding through 5 alternating loop-turn milestones with scaling [1]–[5] badges before sweeping cleanly off the outer edge toward Scroll up.",
    highlights: ["Top-center to edge SVG path", "5 zigzag loop milestones", "Reversible Scroll up playback"],
  },
  {
    id: "elastic-step-list",
    name: "Elastic Step List",
    category: "Sections",
    path: "/sections/elastic-step-list",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Split header above 5 hairline-divided step rows with Warm Amber into Deep Espresso elastic wipe",
    description:
      "Tactile #F4F0EC editorial steps section pairing an asymmetric two-column header with five full-width horizontal step rows that sweep Warm Amber #FF9E00 ahead of Deep Espresso #38190B across the entire block on hover.",
    highlights: ["Two-color elastic row wipe", "5 editable 01–05 steps", "Desktop & 390px mobile tap"],
  },
  {
    id: "elastic-curtain-preloader",
    name: "Elastic Curtain Preloader",
    category: "Preloaders",
    path: "/preloaders/elastic-curtain-preloader",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Centered typewriter intro overtaken by bottom-up Amber & Espresso liquid curtains revealing Liquid Metaball Nav",
    description:
      "Two-stage launch sequence typing centered brand typography over #F4F0EC before rising curved Warm Amber and Deep Espresso liquid curtains shift text contrast and peel cleanly upward to uncover the live Liquid Metaball Navbar hero.",
    highlights: ["Typewriter brand intro", "Two-color liquid curtain lift", "Liquid Metaball Nav hero"],
  },
  {
    id: "arc-wave-preloader",
    name: "Arc Wave Preloader",
    category: "Preloaders",
    path: "/preloaders/arc-wave-preloader",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Fluffy elastic drop-in brand letters cleared by a 3-color convex-to-concave arc wave over Liquid Metaball Nav",
    description:
      "Deep Espresso preloader dropping fluffy stretch-and-squash typography letter-by-letter before launching sweeping Warm Amber and Cream curved ribbons from the bottom-left corner that invert mid-screen to unveil the Liquid Metaball Navbar hero.",
    highlights: ["Fluffy elastic letter drops", "Convex-to-concave arc sweep", "Liquid Metaball Nav hero"],
  },
  {
    id: "dual-wipe-text",
    name: "Dual Wipe Text",
    category: "Text Animations",
    path: "/text-animations/dual-wipe-text",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Scroll-scrubbed Warm Amber into Deep Espresso sweep revealing crisp text on a Warm Linen dot grid",
    description:
      "Smooth non-elastic scroll reveal over a #F4F0EC dot-grid stage where Warm Amber #FF9E00 leads Deep Espresso #38190B smoothly left-to-right before wiping clear to reveal sharp oversized display typography.",
    highlights: ["Smooth non-elastic wipe", "Warm Linen dot-grid stage", "Scroll-reversible clip reveal"],
  },
  {
    id: "curve-trace-steps",
    name: "Curve Trace Steps",
    category: "Sections",
    path: "/sections/curve-trace-steps",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Pre-drawn smooth S-curve rail on #09090B square grid filled with Warm Amber on scroll",
    description:
      "Grid-backed process section pairing a left editorial narrative column with a thick loop-free pre-drawn curve path that fills continuously in #FF9E00 Warm Amber while popping up icon-anchored 01–04 milestones.",
    highlights: ["Loop-free smooth S-curve rail", "Alternating Stack palette", "Pop-up curve crest milestones"],
  },
  {
    id: "stacked-section-deck",
    name: "Stacked Section Deck",
    category: "Sections",
    path: "/sections/stacked-section-deck",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Pinned Chapter 01 base covered sequentially by three full-size rounded sections with visible top edges",
    description:
      "Sticky multi-section showcase keeping Section 01 fixed underneath with Explore more arrow navigation while #EFEBE6, #38190B, and #FF9E00 rounded full-size sections rise sequentially with stepped peeking top rims.",
    highlights: ["Pinned card-free base chapter", "3 full-size rounded layers", "Stepped top-edge rim stack"],
  },
  {
    id: "scribble-wipe-transition",
    name: "Scribble Wipe Transition",
    category: "Section Transitions",
    path: "/section-transitions/scribble-wipe-transition",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Scroll-scrubbed orange scribble sweeping an obsidian dot-matrix hero into warm cream",
    description:
      "Scroll-driven obsidian-to-cream transition featuring a persistent floating pill navbar, interactive ocean-ripple dot-matrix hero typography with Circle Morph CTA, a full-viewport sweeping #FF5A00 SVG scribble wipe, and a warm cream feature card housing Arrow Reveal Button.",
    highlights: ["Dot-matrix ripple hero", "Full-screen SVG scribble", "Circle Morph & Arrow Reveal"],
  },
  {
    id: "kinetic-letter-scroll",
    name: "Kinetic Letter Scroll",
    category: "Sections",
    path: "/sections/kinetic-letter-scroll",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Letter-by-letter orange pop-up wave settling smoothly back into obsidian ink on scroll",
    description:
      "Warm cream editorial manifesto in Bricolage Grotesque where scrolling lifts characters upward one by one in vivid #FF5500 orange before settling them crisply back into solid #0D0D0F black toward a reversible Scroll up finale.",
    highlights: ["3-stage RGB character wave", "GPU letter pop-up & settle", "Reversible Scroll up end"],
  },
  {
    id: "liquid-process-cards",
    name: "Liquid Process Cards",
    category: "Sections",
    path: "/sections/liquid-process-cards",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Developer portfolio split with 5 SVG metaball liquid-expanding cards (01–05)",
    description:
      "Split obsidian portfolio section pairing a sticky left narrative with five rounded process cards (01 Discover through 05 Scale & Optimize) that use an SVG gooey metaball filter to melt open smoothly on hover or tap and reveal full descriptions.",
    highlights: ["SVG metaball liquid expand", "5 editable 01–05 steps", "Desktop hover & mobile tap"],
  },
  {
    id: "kinetic-letter-pop",
    name: "Kinetic Letter Pop",
    category: "Sections",
    path: "/sections/kinetic-letter-pop",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Single-letter tight-crowding orange scale wave settling cleanly back into black ink",
    description:
      "Warm cream manifesto in Bricolage Grotesque where soft peach letters rise and swell letter-by-letter close enough to graze neighbors inside a moving 2-word orange crest before dropping back to black resting geometry above an equal-height Scroll up band.",
    highlights: ["2-word moving orange crest", "Letter-by-letter crowd pop", "Equal-size Scroll up end"],
  },
  {
    id: "ribbon-scribble-transition",
    name: "Ribbon Scribble Transition",
    category: "Section Transitions",
    path: "/section-transitions/ribbon-scribble-transition",
    tier: "pro",
    unlockedForFree: true,
    tagline: "Thin-to-wide SVG ribbon wipe pairing Alternating Stack palette with 8px-corner floating header",
    description:
      "Scroll-driven variant sweeping a sleek Warm Amber line from top-right that widens into full coverage, swapping an Obsidian dot-matrix hero (with 8px floating architectural bar & Circle Morph CTA) to a Deep Espresso feature card on Warm Linen with Arrow Reveal Button.",
    highlights: ["Alternating Stack palette", "8px non-round navbar", "Thin-to-wide SVG ribbon"],
  },
];

export const PRO_COMPONENT_PATHS = new Set(PRO_COMPONENTS.map((item) => item.path));

export const isProPath = (path: string) => PRO_COMPONENT_PATHS.has(path);
