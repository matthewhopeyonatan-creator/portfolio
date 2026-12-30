// Site-wide links.
export const navLinks = [
  { label: "about", href: "/about" },
  { label: "projects", href: "/#seasonal-picks" },
  { label: "storage", href: "/storage" },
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
 * ones, without the tag pills; each case study is its brand boards (caseStudies.ts: Heirloom
 * Figma 563:733, Founders 571:3188).
 */
export const visualProjects: Project[] = [
  {
    slug: "heirloom",
    title: "Heirloom",
    subtitle: "Branding for nurse-led home practice",
    tags: [],
    href: "/?project=heirloom",
    // Figma 563:764 + 564:2902 + 564:2906: the red-and-green mark and red wordmark on greige
    cover: { src: "/projects/heirloom/hero-v2.webp", alt: "Heirloom’s red tomato mark and wordmark on a greige panel" },
    intro:
      "Branding for Heirloom, a nurse-lead home practice solution, under 25madison. Heirloom operates in a legacy industry with an aging population and a less tech-savvy use group.",
    brief: "Create a light branding kit to use on a website. Include tomato imagery and a warm look.",
    facts: {
      timeline: "October 2026",
      role: "Product Design Fellow",
      type: "Professional",
      team: "3 designers",
    },
  },
  {
    slug: "founders-golf-club",
    title: "Founders Golf Club",
    subtitle: "Social media branding for NYC golf club",
    tags: [],
    href: "/?project=founders-golf-club",
    // Figma 571:3371: the magazines on slate
    cover: { src: "/projects/founders/hero.webp", alt: "Founders magazines on a slab of slate, the cream F on the cover" },
    intro:
      "Founders is a NY based golf club aimed to welcome people of all experience levels with the ultimate goal of finding a community in the city.",
    brief: "Create a social media branding kit that is elegant, timeless, and plays on classic fonts and colors.",
    facts: {
      timeline: "September 2026",
      role: "Brand Designer",
      type: "Freelance",
      team: "Individual",
    },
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
  // row 1: Whales (moving), Golden Hours, Design Meetup 2026 (moving)
  {
    title: "Whales — Virtual Gallery",
    source: "Whales × July AI",
    price: "$212.00",
    src: "/graphics/poster-23.webp",
    video: "/graphics/select-23.mp4",
  },
  {
    title: "Golden Hours",
    source: "Personal",
    price: "$164.00",
    src: "/graphics/poster-24.webp",
  },
  {
    title: "Design Meetup 2026",
    source: "Design Meetup Socials",
    price: "$96.00",
    src: "/graphics/poster-26.webp",
    video: "/graphics/select-26.mp4",
  },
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

/**
 * /storage — the endless canvas of work (`components/StorageCanvas`). A test set for now; each
 * image in `public/storage/`, its long side at most 1400px.
 */
export const storageItems: { title: string; src: string; w: number; h: number; video?: string }[] = [
  { title: "CrowdVolt re:wind — SF launch party", src: "/storage/rewind-party.webp", w: 1500, h: 2000 },
  { title: "DJ sketch", src: "/storage/dj-sketch.webp", w: 1500, h: 1500 },
  { title: "New Music Friday", src: "/storage/new-music-friday.webp", w: 1080, h: 1440 },
  { title: "CrowdVolt LA pop-up card", src: "/storage/la-popup-card.webp", w: 900, h: 1200 },
  { title: "RÜFÜS DU SOL — Artist of the Month", src: "/storage/rufus-du-sol.webp", w: 1080, h: 1441 },
  { title: "Volt Radio — Monthly Recap", src: "/storage/volt-radio.webp", w: 1080, h: 1440 },
  { title: "Factory Town — Miami Music Week", src: "/storage/factory-town.webp", w: 1000, h: 1000 },
  { title: "Gorgon City — Enter the Realm", src: "/storage/gorgon-city.webp", w: 1000, h: 1000 },
  { title: "Zey Zey — Pnk Party Music Week", src: "/storage/zey-zey.webp", w: 1000, h: 1000 },
  { title: "No More Excuses", src: "/storage/no-more-excuses.webp", w: 1650, h: 2200 },
  { title: "Ultra Music Festival", src: "/storage/ultra.webp", w: 1000, h: 1000 },
  { title: "Solid Grooves Giveaway", src: "/storage/solid-grooves.webp", w: 1080, h: 1350 },
  { title: "Land to Sea — the calendar", src: "/storage/land-to-sea-calendar.webp", w: 1080, h: 1440 },
  { title: "Land to Sea — the note", src: "/storage/land-to-sea-note.webp", w: 1080, h: 1440 },
  { title: "Chili Boy", src: "/storage/chili-boy.webp", w: 600, h: 600 },
  { title: "The Mood Room — recap", src: "/storage/mood-room-recap.webp", w: 1080, h: 1440 },
  { title: "Designers and a room full of flowers", src: "/storage/ikebana-recap.webp", w: 1080, h: 1440 },
  { title: "Up for Coffee?", src: "/storage/up-for-coffee.webp", w: 1080, h: 1440 },
  { title: "Fatboy recap", src: "/storage/fatboy-recap.webp", w: 1080, h: 1440, video: "/storage/fatboy-recap.mp4" },
  { title: "Golden Hours", src: "/storage/golden-hours.webp", w: 1650, h: 2200 },
  { title: "Spotify × Design Meetup — Backstage Pass", src: "/storage/spotify-backstage.webp", w: 1080, h: 1440 },
  { title: "Figma × Design Meetup — SF intern picnic", src: "/storage/sf-intern-picnic.webp", w: 1081, h: 1440 },
  { title: "At Scale — Google × Design Meetup", src: "/storage/at-scale.webp", w: 1080, h: 1440 },
  { title: "iDesignMeetup", src: "/storage/idesignmeetup.webp", w: 1080, h: 1440 },
  { title: "Design Fest — booths", src: "/storage/design-fest-booths.webp", w: 2200, h: 2200 },
  { title: "DCC Cafe — Fall 2024", src: "/storage/dcc-cafe.webp", w: 2200, h: 2200 },
  { title: "Design Fest", src: "/storage/design-fest.webp", w: 2200, h: 2200 },
  { title: "DCC Field Day", src: "/storage/field-day.webp", w: 2200, h: 1398 },
  { title: "Summer Spotlights", src: "/storage/summer-spotlights.webp", w: 2200, h: 2200 },
  { title: "What is DCC?", src: "/storage/what-is-dcc.webp", w: 2200, h: 2200 },
  { title: "Shapes", src: "/storage/shapes.webp", w: 500, h: 700 },
  { title: "I finally got Adobe Illustrator", src: "/storage/adobe-illustrator.webp", w: 1280, h: 1024 },
  { title: "Designs for Humans — DCC showcase", src: "/storage/designs-for-humans.webp", w: 1500, h: 1500 },
  { title: "The Mood Room", src: "/storage/mood-room-cover.webp", w: 1080, h: 1440, video: "/storage/mood-room-cover.mp4" },
  { title: "iDesignMeetup recap", src: "/storage/apple-recap.webp", w: 1080, h: 1440, video: "/storage/apple-recap.mp4" },
  { title: "Spotify × Design Meetup recap", src: "/storage/spotify-recap.webp", w: 1080, h: 1440, video: "/storage/spotify-recap.mp4" },
  { title: "Solara", src: "/storage/solara-blue.webp", w: 742, h: 988 },
  { title: "Autumn Atelier", src: "/storage/autumn-atelier.webp", w: 742, h: 988 },
  { title: "CrowdVolt is hiring — Buddy Buddy", src: "/storage/buddy-buddy-hiring.webp", w: 742, h: 988 },
  { title: "CrowdVolt re:wind — Nook SF", src: "/storage/rewind-nook-sf.webp", w: 742, h: 988 },
  { title: "Design Meetup membership invite", src: "/storage/membership-invite.webp", w: 742, h: 990, video: "/storage/membership-invite.mp4" },
  { title: "Founders — street poster", src: "/storage/founders-poster.webp", w: 2200, h: 1650 },
  { title: "Behind the Row — Netflix × Design Meetup", src: "/storage/behind-the-row.webp", w: 1080, h: 1440 },
  { title: "Solara — 2nd Wave", src: "/storage/solara-2nd-wave.webp", w: 1080, h: 1440 },
  { title: "Carlita — Artist of the Month", src: "/storage/carlita.webp", w: 1080, h: 1440 },
  { title: "Carlita — Los Angeles", src: "/storage/carlita-la.webp", w: 1080, h: 1080 },
  { title: "ARC Music Festival", src: "/storage/arc-festival.webp", w: 1080, h: 1440 },
  { title: "Chris Lake", src: "/storage/chris-lake.webp", w: 1080, h: 1080 },
  { title: "Head Trip", src: "/storage/head-trip.webp", w: 1080, h: 1440 },
  { title: "Hot people use crowdvolt.com", src: "/storage/hot-people.webp", w: 1080, h: 1080 },
  { title: "iDesignMeetup — think different", src: "/storage/idesignmeetup-lisa.webp", w: 2200, h: 2200 },
  { title: "Get coffee with us — CrowdVolt", src: "/storage/get-coffee-with-us.webp", w: 1080, h: 1350 },
  { title: "Designs for Humans hoodies", src: "/storage/dfh-hoodies.webp", w: 1650, h: 2200 },
  { title: "Ikebana arrangement", src: "/storage/ikebana-arrangement.webp", w: 2200, h: 1650 },
  { title: "Land to Sea — risograph prints", src: "/storage/land-to-sea-risos.webp", w: 1650, h: 2200 },
  { title: "Fatboy menus", src: "/storage/fatboy-menus.webp", w: 1650, h: 2200 },
  { title: "Designing Interface Futures — demo night", src: "/storage/interface-futures.webp", w: 1081, h: 1440 },
  { title: "Design Meetup membership", src: "/storage/reel-0903.webp", w: 1080, h: 1440, video: "/storage/reel-0903.mp4" },
  { title: "Phone demo", src: "/storage/clip-8804.webp", w: 900, h: 720, video: "/storage/clip-8804.mp4" },
  { title: "Pottery plate", src: "/storage/pottery-plate.webp", w: 818, h: 612 },
  { title: "Design Horror Stories — Confessions and Confections", src: "/storage/horror-stories.webp", w: 1080, h: 1440 },
  { title: "Autumn Atelier — Coffee with Creatives (brown)", src: "/storage/autumn-atelier-brown.webp", w: 1080, h: 1350 },
  { title: "Design Meetup Cafe — San Francisco", src: "/storage/design-meetup-cafe.webp", w: 1040, h: 1440 },
  { title: "DCC applications are open", src: "/storage/dcc-applications-open.webp", w: 2200, h: 2200 },
  { title: "DCC coffee chats", src: "/storage/dcc-coffee-chats.webp", w: 2200, h: 2200 },
  { title: "DCC info session 2", src: "/storage/dcc-info-session.webp", w: 2200, h: 2200 },
  { title: "Whales — Virtual Gallery", src: "/storage/whales-gallery.webp", w: 1080, h: 1440, video: "/storage/whales-gallery.mp4" },
  { title: "Analeah — night portrait", src: "/storage/analeah-walking.webp", w: 1238, h: 2200 },
  { title: "DCC applications close tonight", src: "/storage/dcc-applications-close.webp", w: 2200, h: 2200 },
  { title: "Shmood — DCC Fall 2024 final showcase", src: "/storage/shmood-showcase.webp", w: 1920, h: 1080 },
  { title: "Tokyo Tower", src: "/storage/tokyo-tower.webp", w: 1170, h: 1447 },
  { title: "Manhattan Bridge", src: "/storage/manhattan-bridge.webp", w: 1170, h: 1438 },
  { title: "Kamo River, Kyoto", src: "/storage/kamo-river.webp", w: 2200, h: 1466 },
  { title: "Stairwell portrait", src: "/storage/stairwell-portrait.webp", w: 1238, h: 2200 },
  { title: "Design Meetup 2026", src: "/storage/dm-2026-title.webp", w: 1080, h: 1440, video: "/storage/dm-2026-title.mp4" },
  { title: "Design Meetup 2026 — 3 cities, 40+ events", src: "/storage/dm-2026-cities.webp", w: 1080, h: 1440, video: "/storage/dm-2026-cities.mp4" },
  { title: "Design Meetup 2026 — conversations this year", src: "/storage/dm-2026-conversations.webp", w: 1080, h: 1440, video: "/storage/dm-2026-conversations.mp4" },
  { title: "Design Meetup 2026 — 10,000 creatives", src: "/storage/dm-2026-creatives.webp", w: 1080, h: 1440, video: "/storage/dm-2026-creatives.mp4" },
];
