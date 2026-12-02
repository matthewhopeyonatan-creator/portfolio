// Site-wide links.
export const navLinks = [
  { label: "about", href: "/about" },
  { label: "projects", href: "/#seasonal-picks" },
];

// Footer social links.
export const socialLinks = [
  { label: "Email", href: "mailto:matthew.hope.yonatan@gmail.com?subject=HOPES%20GROCER" },
  { label: "Instagram", href: "https://www.instagram.com/hopegoestoplay/" },
  { label: "X", href: "https://x.com/matthopeyy" },
];

// the receipt page's contact icons (Figma 533:1601), in this order
export const contactLinks = [
  { label: "X", icon: "x", href: "https://x.com/matthopeyy" },
  { label: "Instagram", icon: "instagram", href: "https://www.instagram.com/hopegoestoplay/" },
  { label: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/matthewhope1/" },
  { label: "Email", icon: "email", href: "mailto:matthew.hope.yonatan@gmail.com?subject=HOPES%20GROCER" },
] as const;

export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  tags: string[];
  href: string;
  /**
   * Project screenshot shown on the tray, under the plastic wrap (Figma: "content placeholder",
   * 487×274). Leave it out to show the red placeholder from the design.
   */
  cover?: { src: string; alt: string };
  /** looping, muted video: fills the tray on the homepage and the popup's header image */
  video?: string;
  /** colour of the shot when there's no cover or video (default: the design's red) */
  shot?: string;
  /** artwork laid on the shot, in Figma px of the 487 × 274 shot */
  shotArt?: { src: string; left: number; top: number; width: number }[];
  /** red "SOLD OUT · on sale soon" banner slapped across the package (case study not out yet) */
  soldOut?: boolean;
  /** logo sitting on the shot, bottom right, inside the plastic wrap */
  badge?: string;
  /** project popup (Figma "project overlay"): intro paragraph + the four facts under it */
  intro?: string;
  facts?: { timeline: string; role: string; type: string; team: string };
  /** a "Brief" line between the intro and the facts (Figma 564:2639) */
  brief?: string;
  /**
   * A visual project's case study: its brand boards, stacked edge to edge at full width under the
   * title section (Figma 563:794), in place of the written sections and their tracker.
   */
  boards?: { src: string; w: number; h: number; alt: string }[];
};

/** Sections of the full-screen case study, in order (also the "On this page" tracker). */
export const caseStudySections = [
  "The Challenge",
  "Solution",
  "Research Process",
  "Design Process",
  "Results",
];

// Order = grid order (left→right, top→bottom).
export const projects: Project[] = [
  {
    slug: "crowdvolt",
    title: "CrowdVolt",
    subtitle: "Multi-role design",
    tags: ["Consumer product", "Startup", "Front end code", "Mobile & web"],
    href: "/?project=crowdvolt",
    video: "/projects/crowdvolt.mp4",
    intro:
      "CrowdVolt is an electronic music ticket marketplace. Over nine months, I worked across product, graphics, social media, and event planning. Being at an early-stage company meant I got to own pieces of a lot of different flows and jump between roles, and this page covers the highlights.",
    facts: {
      timeline: "Dec 2025 – Aug 2026",
      role: "Product Design Intern",
      type: "Professional",
      team: "Individual with supervision",
    },
  },
  {
    slug: "shmood",
    title: "Shmood",
    subtitle: "Onboarding and dashboard for creatives",
    tags: ["Consumer product", "Startup", "AI product", "Web"],
    href: "https://www.behance.net/gallery/217571883/Shmood-x-DCC-FA24",
    video: "/projects/shmood.mp4",
    intro:
      "Shmood is a creative management tool: a project management platform that bridges the gap between designers and clients through centralized resources, smart communication, and AI-powered feedback synthesis. I owned its onboarding experience and user dashboard.",
    facts: {
      timeline: "Aug 2024 – Dec 2024",
      role: "Contract Product Designer",
      type: "Professional",
      team: "2 PMs, 5 Product Designers",
    },
  },
  {
    slug: "inquirer",
    title: "The Philadelphia Inquirer",
    subtitle: "News media personalization",
    tags: [
      "Consumer product",
      "Personalization",
      "User research",
      "Mobile app",
    ],
    href: "/?project=inquirer",
    video: "/projects/inquirer.mp4",
    intro:
      "The Philadelphia Inquirer is Pennsylvania’s largest daily newspaper and media outlet with over 180,000 active users. My team and I worked with them to design a holistic audio experience, edge cases included. I ultimately owned a new personalization feature.",
    facts: {
      timeline: "Feb 2025 – May 2025",
      role: "Contract Product Designer",
      type: "Professional",
      team: "2 PMs, 7 Product Designers",
    },
  },
  {
    slug: "25madison",
    title: "25madison",
    subtitle: "Internal tool for streamlining branding",
    tags: ["B2B", "AI tool", "Internal tool", "Startup incubation"],
    href: "/#seasonal-picks",
    // Figma 21:136 / 78:2301: dark shot under the wrap, "sold out" banner across the pack
    shot: "#111",
    // Figma 80:2345: the 25m mark at (62, 67) and the arcs from x200 on the 487 × 274 shot
    shotArt: [
      {
        src: "/projects/25madison-mark.svg",
        left: 62.014,
        top: 67,
        width: 100.988,
      },
      {
        src: "/projects/25madison-arcs.svg",
        left: 200.008,
        top: 0,
        width: 288,
      },
    ],
    soldOut: true,
  },
];

/**
 * The visual design tab's row of projects (above the poster shelf): same trays as the product
 * ones, without the tag pills; their case studies are brand boards (Figma 563:733).
 */
const hb = (n: string, h: number, alt: string) => ({
  src: `/projects/heirloom/${n}.webp`,
  w: 1625,
  h,
  alt,
});
export const visualProjects: Project[] = [
  {
    slug: "heirloom",
    title: "Heirloom",
    subtitle: "Branding for nurse-led home practice",
    tags: [],
    href: "/?project=heirloom",
    // Figma 563:764 + 564:2902 + 564:2906: the photo with the white mark and wordmark over it
    cover: { src: "/projects/heirloom/hero.webp", alt: "Heirloom’s tomato mark and wordmark over a photo of an older couple walking into an old home" },
    intro:
      "Branding for Heirloom, a nurse-lead home practice solution, under 25madison. Heirloom operates in a legacy industry with an aging population and a less tech-savvy use group.",
    brief: "Create a light branding kit to use on a website. Include tomato imagery and a warm look.",
    facts: {
      timeline: "October 2026",
      role: "Product Design Fellow",
      type: "Professional",
      team: "3 designers",
    },
    boards: [
      hb("logo", 941, "Heirloom’s logo: a red tomato with a green calyx, its body two interlocked shapes — patient and nurse — that also read as an H"),
      hb("logo-colours", 941, "The logo on deep dark red, dark red and greige"),
      hb("type-newsreader", 941, "Header font: Newsreader Medium"),
      hb("type-geist", 941, "Body font: Geist Regular and Medium"),
      hb("photo-notes", 514, "Close-up of someone taking notes in red pen"),
      hb("banner-dark", 381, "The Heirloom lockup on deep dark red"),
      hb("banner-red", 381, "The Heirloom lockup on dark red"),
      hb("banner-greige", 381, "The Heirloom lockup on greige"),
      hb("colours", 941, "Colours: deep dark red #160202, dark ash brown #301408, pure greige #CCC3BE, dark red #8A180E, platinum #E7E4E3, off white #F2F2F2, white #FFFFFF"),
      hb("room", 941, "The white Heirloom mark and wordmark over a warm, sunlit living room"),
    ],
  },
  {
    slug: "founders-golf-club",
    title: "Founders Golf Club",
    subtitle: "Social media branding for NYC golf club",
    tags: [],
    href: "/#grocers-selects",
    soldOut: true,
  },
];

/** Stickers that go in the cart when their story card is opened (keyed by their hero image). */
export const stickerItems = [
  {
    key: "sticker-crowdvolt",
    name: "Crowdvolt Sticker",
    src: "/home/sticker-crowdvolt-ycw24.webp",
  },
  {
    key: "sticker-jakarta",
    name: "Jakarta Sticker",
    src: "/home/sticker-jakarta.webp",
  },
  { key: "sticker-nyu", name: "NYU Sticker", src: "/home/sticker-nyu-2.webp" },
  {
    key: "sticker-cornell",
    name: "Cornell Sticker",
    src: "/home/sticker-cornell.webp",
  },
  {
    key: "sticker-design-meetup",
    name: "Design Meetup Sticker",
    src: "/home/sticker-design-meetup.webp",
  },
  {
    key: "sticker-fatboy",
    name: "Fatboy Sticker",
    src: "/home/sticker-fatboy.webp",
  },
];

/** Everything the cart can hold, in the order it lists them: projects, then stickers. */
export const cartCatalog: {
  key: string;
  name: string;
  image?: string;
  sticker?: boolean;
}[] = [
  ...[...projects, ...visualProjects].map((p) => ({
    key: p.slug,
    name: p.title,
    image: p.cover?.src,
  })),
  ...stickerItems.map((s) => ({
    key: s.key,
    name: s.name,
    // same art trimmed to its edges, so every sticker fills its cart square
    image: s.src.replace("/home/", "/cart/"),
    sticker: true,
  })),
];

/**
 * "Grocer's Selects" shelf on the homepage (Figma 111:697): graphic work as products, three per
 * row. Images are 2× renders of the Figma posters (742 × 988).
 */
export const grocersSelects: {
  title: string;
  source: string;
  price: string;
  src: string;
  /** looping video for posters that move (the still is its poster frame) */
  video?: string;
  /** a big one: two to a row instead of three */
  wide?: boolean;
}[] = [
  {
    title: "The Mood Room",
    source: "Design Meetup × Adobe Firefly",
    price: "$186.00",
    src: "/graphics/poster-13.webp",
  },
  {
    title: "Sunday Coworking & Paper Engineering Workshop",
    source: "Design Meetup NYC",
    price: "$142.00",
    src: "/graphics/poster-16.webp",
  },
  {
    title: "Land to Sea",
    source: "Fatboy Supperclub",
    price: "$168.00",
    src: "/graphics/poster-15.webp",
  },
  // row 2: two big posters (copies for now — new posters are coming for the originals' spots)
  {
    title: "Solomun Special Event",
    source: "CrowdVolt Socials",
    price: "$102.00",
    src: "/graphics/poster-02.webp",
    wide: true,
  },
  {
    title: "LA Design Cafe",
    source: "Design Meetup Socials",
    price: "$142.00",
    src: "/graphics/poster-14.webp",
    wide: true,
  },
  {
    title: "At Scale",
    source: "Google × Design Meetup",
    price: "$90.00",
    src: "/graphics/poster-18.webp",
  },
  {
    title: "Carlita — Artist of the Month",
    source: "CrowdVolt Socials",
    price: "$102.00",
    src: "/graphics/poster-17.webp",
  },
  {
    title: "iDesignMeetup",
    source: "Design Meetup Cupertino",
    price: "$178.00",
    src: "/graphics/poster-19.webp",
  },
  {
    title: "New Music Friday",
    source: "CrowdVolt Socials",
    price: "$109.00",
    src: "/graphics/poster-04.webp",
  },
  {
    title: "Membership Invite",
    source: "Design Meetup Socials",
    price: "$237.00",
    src: "/graphics/poster-05.webp",
    video: "/graphics/select-05.mp4",
  },
  {
    title: "Autumn Atelier",
    source: "Design Meetup Socials",
    price: "$173.00",
    src: "/graphics/poster-06.webp",
  },
  // another row of two big posters
  {
    title: "Solara Poster",
    source: "CrowdVolt Print",
    price: "$90.00",
    src: "/graphics/poster-01.webp",
    wide: true,
  },
  {
    title: "Head Trip Poster",
    source: "CrowdVolt Socials",
    price: "$178.00",
    src: "/graphics/poster-03.webp",
    wide: true,
  },
  {
    title: "Spotify Event",
    source: "Design Meetup Socials",
    price: "$254.00",
    src: "/graphics/poster-07.webp",
    video: "/graphics/select-07.mp4",
  },
  {
    title: "Membership Invite",
    source: "Design Meetup Socials",
    price: "$155.00",
    src: "/graphics/poster-08.webp",
  },
  {
    title: "Autumn Atelier Recap",
    source: "Design Meetup Socials",
    price: "$128.00",
    src: "/graphics/poster-09.webp",
    video: "/graphics/select-09.mp4",
  },
  {
    title: "Rewind",
    source: "CrowdVolt Print",
    price: "$102.00",
    src: "/graphics/poster-10.webp",
  },
  {
    title: "Rewind",
    source: "CrowdVolt Print",
    price: "$203.00",
    src: "/graphics/poster-11.webp",
  },
  {
    title: "Recruitment Poster",
    source: "CrowdVolt Socials",
    price: "$41.00",
    src: "/graphics/poster-12.webp",
  },
];
