import type {
  FeaturedProject,
  FooterInfo,
  MenuNavItem,
  SocialLink,
} from "@/types/home";

export const HOME_COPY = {
  header: {
    letsTalk: "LET'S TALK",
    menu: "MENU",
    close: "CLOSE",
    mobileTalk: "Let's talk",
    labsLabel: "LABS",
    labsHref: "https://labs.lusion.co/",
  },
  hero: {
    lines: [
      "We create 3D visual storytelling",
      "and interactive web experiences",
      "that help brands stand out",
    ] as const,
    scrollCue: "SCROLL TO EXPLORE",
  },
  showreel: {
    titleLine1: "Bold Ideas,",
    titleLine2: "Brought to Life",
    description:
      "We combine design, motion, 3D, and development to create digital experiences that feel visually striking and technically seamless. From campaign launches to immersive brand worlds, we build work that captures attention and invites interaction.",
    ctaLabel: "OUR APPROACH",
    playLeft: "PLAY",
    playRight: "REEL",
  },
  featured: {
    title: "Featured Work",
    subtitle:
      "A SELECTION OF IMMERSIVE DIGITAL EXPERIENCES CREATED FOR AMBITIOUS BRANDS AND FORWARD THINKING TEAMS.",
    ctaLabel: "SEE ALL PROJECTS",
    allProjectsTitle: "All Projects",
    filterAll: "ALL",
  },
  goal: {
    paragraph1:
      "We do not chase trends or produce work that looks like everyone else. We focus on creating visually distinctive digital experiences that reflect your brand, engage your audience, and make people remember what they saw.",
    paragraph2:
      "Our process blends creative direction, 3D craft, and interactive development to build tailored digital journeys that feel original, polished, and built for impact.",
    title: "Where Creative Ideas Become Immersive Experiences",
    tunnelLines: [
      "STEP INTO A NEW WORLD",
      "AND LET YOUR",
      "IMAGINATION RUN WILD",
    ] as const,
  },
  endCta: {
    subtitle: "IS YOUR BIG IDEA READY TO GO WILD?",
    titleLines: ["Let's work", "together!"] as const,
    continueLabel: "CONTINUE TO SCROLL",
  },
  newsletter: {
    headingLines: ["Subscribe to", "our newsletter"] as const,
    placeholder: "Your email",
    submitAriaLabel: "Subscribe to our newsletter",
    emptyError: "Please enter your email address.",
    invalidError: "Please enter a valid email address.",
    successMessage: "Thank you — you're subscribed.",
  },
  scrollNav: {
    kickerLines: ["KEEP SCROLLING", "TO LEARN MORE"] as const,
    title: "ABOUT US",
    nextPageLabel: "NEXT PAGE",
  },
} as const;

export const MENU_NAV_ITEMS: ReadonlyArray<MenuNavItem> = [
  { label: "HOME", action: "top" },
  { label: "ABOUT US", action: "about" },
  { label: "PROJECTS", action: "projects" },
  { label: "CONTACT", action: "contact" },
];

export const SOCIAL_LINKS: ReadonlyArray<SocialLink> = [
  { label: "Twitter / X", href: "https://twitter.com/lusionltd/" },
  { label: "Instagram", href: "https://www.instagram.com/lusionltd/" },
  { label: "Linkedin", href: "https://www.linkedin.com/company/lusionltd/" },
];

export const FOOTER_INFO: FooterInfo = {
  addressLines: [
    "Suite 2",
    "9 Marsh Street",
    "Bristol, BS1 4AA",
    "United Kingdom",
  ],
  addressHref: "https://goo.gl/maps/x9evc1NxZocjrM947",
  generalEnquiriesLabel: "General enquires",
  generalEnquiriesEmail: "hello@lusion.co",
  newBusinessLabel: "New business",
  newBusinessEmail: "business@lusion.co",
  copyright: "©2026 LUSION Creative Studio",
  rndLabel: "R&D: labs.lusion.co",
  rndHref: "https://labs.lusion.co",
  builtBy: "Built by Lusion with ❤️",
};

export const FEATURED_PROJECTS: ReadonlyArray<FeaturedProject> = [
  {
    id: "oryzo_ai",
    title: "Oryzo AI",
    categories: "CONCEPT • WEB • DESIGN • DEVELOPMENT • 3D • ANIMATION",
    tags: ["CONCEPT", "WEB", "DESIGN", "DEVELOPMENT", "3D", "ANIMATION"],
    imageSrc: "/images/projects/oryzo_ai.webp",
    href: "#oryzo_ai",
    bgColor: "#1a1411",
    textColor: "#ffedd7",
    summary:
      "A tactile, atmospheric WebGL product world crafted for Oryzo AI — blending warm volumetric lighting, fluid 3D motion, and responsive editorial typography.",
  },
  {
    id: "atlas_motion",
    title: "Atlas Motion",
    categories: "CONCEPT • WEB • DESIGN • DEVELOPMENT • 3D • ANIMATION",
    tags: ["CONCEPT", "WEB", "DESIGN", "DEVELOPMENT", "3D", "ANIMATION"],
    imageSrc: "/images/projects/atlas_motion.webp",
    href: "#atlas_motion",
    bgColor: "#181818",
    textColor: "#FFFDE0",
    summary:
      "An interactive kinetic showcase built around precision 3D mechanical forms, sculptural camera choreography, and high-contrast editorial pacing.",
  },
  {
    id: "devin_ai",
    title: "Devin AI",
    categories: "WEB • DESIGN • DEVELOPMENT • 3D",
    tags: ["WEB", "DESIGN", "DEVELOPMENT", "3D"],
    imageSrc: "/images/projects/devin_ai.webp",
    href: "#devin_ai",
    bgColor: "#121414",
    textColor: "#ffffff",
    summary:
      "A sleek real-time 3D web experience translating autonomous engineering intelligence into luminous spatial interfaces and tactile micro-interactions.",
  },
  {
    id: "of_the_oak",
    title: "Of The Oak",
    categories: "WEB • DESIGN • DEVELOPMENT • 3D • ANIMATION",
    tags: ["WEB", "DESIGN", "DEVELOPMENT", "3D", "ANIMATION"],
    imageSrc: "/images/projects/of_the_oak.webp",
    href: "#of_the_oak",
    bgColor: "#111a13",
    textColor: "#d9f3de",
    summary:
      "An organic, richly detailed 3D botanical narrative combining procedural foliage shaders, atmospheric depth, and serene interactive storytelling.",
  },
  {
    id: "everswap",
    title: "Everswap",
    categories: "CONCEPT • WEB • DESIGN • DEVELOPMENT • 3D • ANIMATION",
    tags: ["CONCEPT", "WEB", "DESIGN", "DEVELOPMENT", "3D", "ANIMATION"],
    imageSrc: "/images/projects/everswap.webp",
    href: "#everswap",
    bgColor: "#E3E3F8",
    textColor: "#000000",
    summary:
      "A crisp lavender-toned 3D brand system and interactive web launch turning fluid liquidity concepts into playful, sculptural digital objects.",
  },
  {
    id: "porsche_dream_machine",
    title: "Porsche: Dream Machine",
    categories: "CONCEPT • 3D ILLUSTRATION • MOGRAPH • VIDEO",
    tags: ["CONCEPT", "3D ILLUSTRATION", "MOGRAPH", "VIDEO"],
    imageSrc: "/images/projects/porsche_dream_machine.webp",
    href: "#porsche_dream_machine",
    bgColor: "#EFD5D3",
    textColor: "#000000",
    summary:
      "A surreal 3D motion piece celebrating Porsche heritage through stylized automotive craft, pastel studio lighting, and kinetic dreamscapes.",
  },
  {
    id: "synthetic_human",
    title: "Synthetic Human",
    categories: "WEB • DESIGN • DEVELOPMENT • 3D",
    tags: ["WEB", "DESIGN", "DEVELOPMENT", "3D"],
    imageSrc: "/images/projects/synthetic_human.webp",
    href: "#synthetic_human",
    bgColor: "#9d8aff",
    textColor: "#ffffff",
    summary:
      "An expressive real-time character study exploring iridescent shaders, responsive facial rigging, and violet-lit spatial design on the web.",
  },
  {
    id: "spatial_fusion",
    title: "Meta: Spatial Fusion",
    categories: "WEB • DESIGN • DEVELOPMENT • 3D",
    tags: ["WEB", "DESIGN", "DEVELOPMENT", "3D"],
    imageSrc: "/images/projects/spatial_fusion.webp",
    href: "#spatial_fusion",
    bgColor: "#D6C8ED",
    textColor: "#000000",
    summary:
      "An interactive spatial computing showcase demonstrating mixed-reality depth, tactile UI planes, and smooth WebGL scene transitions.",
  },
  {
    id: "spaace",
    title: "Spaace - NFT Marketplace",
    categories: "WEB • DESIGN • DEVELOPMENT • 3D • WEB3",
    tags: ["WEB", "DESIGN", "DEVELOPMENT", "3D", "WEB3"],
    imageSrc: "/images/projects/spaace.webp",
    href: "#spaace",
    bgColor: "#010a16",
    textColor: "#ffece2",
    summary:
      "A high-energy deep-space digital marketplace featuring cosmic shader environments, dynamic 3D collectibles, and seamless browser performance.",
  },
  {
    id: "ddd_2024",
    title: "DDD 2024",
    categories: "WEB • DESIGN • DEVELOPMENT • 3D",
    tags: ["WEB", "DESIGN", "DEVELOPMENT", "3D"],
    imageSrc: "/images/projects/ddd_2024.webp",
    href: "#ddd_2024",
    bgColor: "#261c46",
    textColor: "#ffffff",
    summary:
      "A bold festival identity brought to life with interactive 3D typography, kinetic grid compositions, and playful conference exploration.",
  },
  {
    id: "choo_choo_world",
    title: "Choo Choo World",
    categories: "CONCEPT • WEB • GAME DESIGN • 3D",
    tags: ["CONCEPT", "WEB", "GAME DESIGN", "3D"],
    imageSrc: "/images/projects/choo_choo_world.webp",
    href: "#choo_choo_world",
    bgColor: "#E8EEF8",
    textColor: "#000000",
    summary:
      "A charming browser-based 3D miniature railway game combining tactile physics, stylized diorama art direction, and joyful sound design.",
  },
  {
    id: "soda_experience",
    title: "Soda Experience",
    categories: "AR • DEVELOPMENT • 3D",
    tags: ["AR", "DEVELOPMENT", "3D"],
    imageSrc: "/images/projects/soda_experience.webp",
    href: "#soda_experience",
    bgColor: "#E1E2E4",
    textColor: "#000000",
    summary:
      "An effervescent WebAR product experience pairing real-time liquid simulations, crisp metallic reflections, and tactile mobile interaction.",
  },
];
