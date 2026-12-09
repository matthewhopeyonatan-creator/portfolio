/* eslint-disable @next/next/no-img-element */
import styles from "./CaseStudyLanding.module.css";

/**
 * The /casestudy opening page — the deck's title slide (Figma Slides r3rMWYUcp2aXOS6PhlEjSD, 1:103)
 * built as a page rather than a picture: the shop's own tomato and sticker cut-outs
 * (public/home), "Matthew Hope" in Atelier Fleur, "Portfolio Slide Deck" in Host Grotesk, and the
 * two case-study pills under it. Everything sits on a 1920 × 1080 stage (--s = 1 stage px) scaled
 * to fit the window, so the fruit and stickers are always whole — never cut by the window's edge.
 * The contact row runs along the top of the window on the side margins.
 */

type Sticker = { src: string; x: number; y: number; w: number; alt: string };
type Tomato = {
  src: string;
  /** image box on the stage, stage px; height follows the image */
  x: number;
  y: number;
  w: number;
  ar: number;
  opacity?: number;
  /** float: seconds per swing, and how far (stage px) */
  float: [number, number];
  /** stickers, stage px from the tomato box's top-left — they ride along with the float */
  stickers?: Sticker[];
};

const TOMATOES: Tomato[] = [
  // the faded one behind, top right of the name
  { src: "/home/tomato-small.webp", x: 1000, y: 60, w: 640, ar: 1243 / 1290, opacity: 0.7, float: [9.5, 10] },
  {
    src: "/home/tomato-right-base.webp",
    x: 1150,
    y: 300,
    w: 720,
    ar: 1438 / 1347,
    opacity: 0.9,
    float: [8.2, 14],
    stickers: [
      { src: "/home/sticker-design-meetup.webp", x: 400, y: 520, w: 220, alt: "Design meetup sticker" },
      { src: "/home/sticker-fatboy.webp", x: 290, y: 430, w: 220, alt: "Fatboy supperclub sticker" },
      { src: "/home/sticker-nyu-2.webp", x: 500, y: 330, w: 190, alt: "NYU design sticker" },
    ],
  },
  {
    src: "/home/tomato-left-base.webp",
    x: 30,
    y: 250,
    w: 820,
    ar: 1782 / 1697,
    float: [7, 16],
    stickers: [
      { src: "/home/sticker-crowdvolt-ycw24.webp", x: 40, y: 220, w: 240, alt: "CrowdVolt sticker" },
      { src: "/home/sticker-cornell.webp", x: 370, y: 390, w: 150, alt: "Cornell Agriculture sticker" },
      { src: "/home/sticker-jakarta.webp", x: 200, y: 520, w: 240, alt: "Jakarta sticker" },
    ],
  },
];

const px = (n: number) => `calc(${n} * var(--s))`;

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

      <div className={styles.stage}>
        {TOMATOES.map((t, i) => (
          <div
            key={t.src}
            className={styles.tomato}
            style={
              {
                left: px(t.x),
                top: px(t.y),
                width: px(t.w),
                height: px(t.w / t.ar),
                opacity: t.opacity ?? 1,
                "--i": i,
                "--dur": `${t.float[0]}s`,
                "--amp": px(t.float[1]),
              } as React.CSSProperties
            }
          >
            <div className={styles.float}>
              <img className={styles.fruit} src={t.src} alt="" draggable={false} />
              {t.stickers?.map((s) => (
                <img
                  key={s.src}
                  className={styles.sticker}
                  src={s.src}
                  alt={s.alt}
                  draggable={false}
                  style={{ left: px(s.x), top: px(s.y), width: px(s.w) }}
                />
              ))}
            </div>
          </div>
        ))}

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
