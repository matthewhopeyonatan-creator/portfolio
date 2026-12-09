/* eslint-disable @next/next/no-img-element */
import styles from "./CaseStudyLanding.module.css";

/**
 * The /casestudy opening page — the deck's title slide (Figma Slides r3rMWYUcp2aXOS6PhlEjSD, 1:103)
 * built as a page rather than a picture: the tomatoes and stickers composed as on the shop's
 * landing page, "Matthew Hope" in Atelier Fleur, "Portfolio Slide Deck" in Host Grotesk, and the
 * two case-study pills under it, on a 1920 × 1080 stage (--s) centred in the window. The contact
 * row runs along the top of the window on the side margins.
 */

/* The tomatoes and stickers are laid out exactly as on the shop's landing page (Hero.tsx): the same
   1728 × 961 artboard, the same boxes (artboard px), paint order small → right → mid → left, each
   sticker at 0.88 of its size around its own centre, and the same bottom-heavy float. */
type Sticker = { src: string; x: number; y: number; w: number; h: number; alt: string };
type Tomato = { src: string; x: number; y: number; w: number; h: number; opacity: number; stickers?: Sticker[] };

const TOMATOES: Tomato[] = [
  { src: "/home/tomato-small.webp", x: 1047.68, y: -20, w: 621.5, h: 645, opacity: 0.7 },
  {
    src: "/home/tomato-right-base.webp",
    x: 1108.82,
    y: 145.84,
    w: 719,
    h: 673.5,
    opacity: 0.9,
    stickers: [
      { src: "/home/sticker-fatboy.webp", x: 314.18, y: 363.16, w: 213.5, h: 203.5, alt: "Fatboy supperclub sticker" },
      { src: "/home/sticker-design-meetup.webp", x: 383.18, y: 213.16, w: 280.5, h: 280.5, alt: "Design meetup sticker" },
    ],
  },
  {
    src: "/home/tomato-mid-base.webp",
    x: 644.75,
    y: 275.77,
    w: 750.5,
    h: 789.5,
    opacity: 1,
    stickers: [{ src: "/home/sticker-nyu-2.webp", x: 397.07, y: 184.87, w: 223, h: 235, alt: "NYU design sticker" }],
  },
  {
    src: "/home/tomato-left-base.webp",
    x: -195,
    y: 136.44,
    w: 891,
    h: 848.5,
    opacity: 1,
    stickers: [
      { src: "/home/sticker-crowdvolt-ycw24.webp", x: 200, y: 258.56, w: 225.1, h: 192.1, alt: "CrowdVolt sticker" },
      { src: "/home/sticker-jakarta.webp", x: 438, y: 463.77, w: 256.3, h: 250, alt: "Jakarta sticker" },
      { src: "/home/sticker-cornell.webp", x: 599, y: 377.56, w: 140, h: 176.7, alt: "Cornell Agriculture sticker" },
    ],
  },
];

const hu = (n: number) => `calc(${n} * var(--hu))`;

export default function CaseStudyLanding({
  active,
  onPick,
}: {
  active: boolean;
  onPick: (v: "25madison" | "crowdvolt") => void;
}) {
  return (
    <div className={styles.page}>
      <header className={styles.meta}>
        <span>hopesgrocer.com</span>
        <span>New York</span>
        <a href="mailto:matthew.hope.yonatan@gmail.com" tabIndex={active ? 0 : -1}>
          matthew.hope.yonatan@gmail.com
        </a>
        <span>2026</span>
      </header>

      <div className={styles.canvas} aria-hidden="true">
        {TOMATOES.map((t, i) => (
          <div
            key={t.src}
            className={styles.tomato}
            style={
              {
                left: hu(t.x),
                top: hu(t.y),
                width: hu(t.w),
                height: hu(t.h),
                "--x": t.x,
                "--o": t.opacity,
                "--i": i,
              } as React.CSSProperties
            }
          >
            <img className={styles.fruit} src={t.src} alt="" draggable={false} />
            {t.stickers?.map((s) => (
              <img
                key={s.src}
                className={styles.sticker}
                src={s.src}
                alt=""
                draggable={false}
                style={{ "--sx": s.x, "--sy": s.y, "--sw": s.w, "--sh": s.h } as React.CSSProperties}
              />
            ))}
          </div>
        ))}
      </div>

      <div className={styles.stage}>
        <div className={styles.title}>
          <h1 className={styles.name}>Matthew Hope</h1>
          <p className={styles.sub}>Portfolio Slide Deck</p>
          <nav className={styles.pills} aria-label="Case studies">
            <button
              type="button"
              className={`${styles.pill} ${styles.pillWhite}`}
              onClick={() => onPick("25madison")}
              aria-label="1 — 25Madison case study"
              tabIndex={active ? 0 : -1}
            >
              1
            </button>
            <button
              type="button"
              className={`${styles.pill} ${styles.pillInk}`}
              onClick={() => onPick("crowdvolt")}
              aria-label="2 — CrowdVolt case study"
              tabIndex={active ? 0 : -1}
            >
              2
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}
