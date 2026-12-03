"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal, preconnect } from "react-dom";
import { useRouter } from "next/navigation";
import Lenis from "lenis";
import PhillyForYou from "./PhillyForYou";
import { FinalIsh, MidFi } from "./InquirerProcess";
import ReviewCheckboxes from "@/components/ReviewCheckboxes";
import { caseStudySections, type Project } from "@/data/site";
import {
  caseStudies,
  type CaseBlock,
  type CaseImage,
} from "@/data/caseStudies";
import SiteHeader from "@/components/SiteHeader";
import ShmoodScreens from "@/components/ShmoodScreens";
import ShmoodDashboard from "@/components/ShmoodDashboard";
import TicketmasterPhones from "@/components/TicketmasterPhones";
import { addView } from "@/lib/visit";
import ThemedPair from "@/components/ThemedPair";
import SiteFooter from "@/components/SiteFooter";
import styles from "./ProjectOverlay.module.css";

const LOREM =
  "“Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.”";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** Tells SmoothScroll to pause / resume the page while the popup is up. */
const lockScroll = (on: boolean) => {
  document.documentElement.classList.toggle("modal-open", on);
  // phones: the case study is a page of its own, so the page under it is put away (iOS otherwise
  // draws the trays' playing videos through it)
  document.documentElement.classList.toggle("project-open", on);
  window.dispatchEvent(new CustomEvent("scroll-lock", { detail: on }));
};

type Img = { src: string; w: number; h: number; alt: string };

/**
 * Graphics grid (Figma 152:2372): rows of three 3:4 tiles. Each row comes in as one the moment it
 * reaches the screen: the posters rise a little and fade up out of a soft blur. A tile waits for its
 * image (fetched early, well before the grid scrolls in) so it never comes in empty.
 */
/**
 * Rows that rise into view (the Graphics posters, Play photos, and Shmood's figures): each
 * [data-row] inside `ref` (or `ref` itself) gets data-revealed the moment its top edge reaches the
 * bottom of the screen, and every image inside starts loading well before it gets there.
 */
function useRowReveal(
  ref: React.RefObject<HTMLElement | null>,
  on = true,
  layout = 0,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !on) return;
    const scroller = el.closest<HTMLElement>("[data-lenis-prevent]");
    const rows = el.matches("[data-row]")
      ? [el]
      : [...el.querySelectorAll<HTMLElement>("[data-row]")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.revealed = "";
          io.unobserve(e.target);
        }
      },
      // measured against the case study's own scroller (it clips what's below its fold, so
      // against the window nothing down there would ever count as close)
      { root: scroller, rootMargin: "0px 0px 0px 0px", threshold: 0 },
    );
    rows.forEach((r) => io.observe(r));
    const imgs = el.querySelectorAll("img");
    const pre = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        imgs.forEach((im) => (im.loading = "eager"));
        pre.disconnect();
      },
      { root: scroller, rootMargin: "250% 0px 250% 0px" },
    );
    pre.observe(el);
    return () => {
      io.disconnect();
      pre.disconnect();
    };
  }, [ref, on, layout]);
}

/** A visual project's brand boards, stacked edge to edge; each rises out of a soft blur as it
 *  reaches the screen (the same reveal as the case-study figures). */
function Boards({ boards }: { boards: CaseImage[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useRowReveal(ref);
  return (
    <div ref={ref} className={styles.boards}>
      {boards.map((b) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={b.src}
          src={b.src}
          width={b.w}
          height={b.h}
          alt={b.alt}
          loading="lazy"
          decoding="async"
          data-row=""
        />
      ))}
    </div>
  );
}

/** marks an image's wrapper loaded (so a rising tile never comes in empty) */
const markLoaded = (el: HTMLImageElement | null) => {
  if (el?.complete && el.naturalWidth) el.parentElement!.dataset.loaded = "";
};
const onLoaded = (e: React.SyntheticEvent<HTMLImageElement>) =>
  (e.currentTarget.parentElement!.dataset.loaded = "");

function Gallery({ images }: { images: Img[] }) {
  const ref = useRef<HTMLDivElement>(null);
  // three to a row; two on phones
  const [perRow, setPerRow] = useState(3);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const set = () => setPerRow(mq.matches ? 2 : 3);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  useRowReveal(ref, true, perRow);
  const rows: Img[][] = [];
  for (let i = 0; i < images.length; i += perRow)
    rows.push(images.slice(i, i + perRow));
  return (
    <div ref={ref} className={styles.cvGallery}>
      {rows.map((row, r) => (
        <div key={r} className={styles.cvGalleryRow} data-row="">
          {row.map((im) => (
            <div key={im.src} className={styles.cvTile}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={markLoaded}
                src={im.src}
                alt={im.alt}
                width={im.w}
                height={im.h}
                loading="lazy"
                decoding="async"
                onLoad={onLoaded}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Shmood's final dashboard, rising in out of a soft blur like the figures. */
function Dashboard() {
  const ref = useRef<HTMLDivElement>(null);
  useRowReveal(ref);
  return (
    <div
      ref={ref}
      data-row=""
      className={styles.proto}
      style={{ "--n": 1 } as React.CSSProperties}
    >
      <div
        className={`${styles.protoItem} ${styles.cvRise}`}
        data-loaded=""
        style={{ "--ar": 1512 / 982 } as React.CSSProperties}
      >
        <ShmoodDashboard />
      </div>
    </div>
  );
}

/** The live site in its window, rising in out of a soft blur like the figures. */
function Embed({ b }: { b: { url: string; title: string; ratio: number } }) {
  const ref = useRef<HTMLDivElement>(null);
  // the window rises in with the rest of the page as soon as it's reached — it doesn't wait for
  // the whole site inside to finish loading (that waited on every one of its images and scripts);
  // the site paints into the window as it arrives, over CrowdVolt's own near-black
  useRowReveal(ref);
  preconnect(new URL(b.url).origin);
  return (
    <div
      ref={ref}
      data-row=""
      className={styles.proto}
      style={{ "--n": 1 } as React.CSSProperties}
    >
      <div
        className={`${styles.protoItem} ${styles.cvEmbed} ${styles.cvRise}`}
        data-loaded=""
        style={{ "--ratio": b.ratio, "--ar": b.ratio } as React.CSSProperties}
      >
        <iframe
          src={b.url}
          title={b.title}
          loading="eager"
          referrerPolicy="no-referrer-when-downgrade"
          scrolling="no"
          tabIndex={-1}
        />
      </div>
    </div>
  );
}

/** Images with captions side by side, in one filled container; with `rise`, the row comes in like
 *  the gallery's. */
function Figures({ b }: { b: Extract<CaseBlock, { type: "figures" }> }) {
  const ref = useRef<HTMLDivElement>(null);
  useRowReveal(ref, !!b.rise);
  return (
    <div
      ref={ref}
      className={`${styles.cvFigures} ${styles.proto}`}
      data-count={b.items.length}
      data-row={b.rise ? "" : undefined}
      style={{ "--n": b.cols ?? b.items.length } as React.CSSProperties}
    >
      {b.items.map((f) => (
        <figure
          key={f.image.src}
          className={`${styles.cvFigure} ${styles.protoItem} ${b.rise ? styles.cvRise : ""}`}
          style={
            {
              "--ar":
                f.live === "review-checkboxes"
                  ? 1512 / 743
                  : f.image.w / f.image.h,
            } as React.CSSProperties
          }
        >
          {f.live === "review-checkboxes" ? (
            <ReviewCheckboxes alt={f.image.alt} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              ref={b.rise ? markLoaded : undefined}
              onLoad={b.rise ? onLoaded : undefined}
              src={f.image.src}
              alt={f.image.alt}
              width={f.image.w}
              height={f.image.h}
              loading="lazy"
              decoding="async"
            />
          )}
          {f.caption ? <figcaption>{f.caption}</figcaption> : null}
        </figure>
      ))}
    </div>
  );
}

/** One piece of a case study (see data/caseStudies.ts). */
function Block({ b }: { b: CaseBlock }) {
  switch (b.type) {
    case "logos":
      return (
        <div className={styles.csLogos}>
          {b.images.map((im) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={im.src}
              src={im.src}
              alt={im.alt}
              width={im.w}
              height={im.h}
            />
          ))}
        </div>
      );
    case "link":
      return (
        <a
          className={styles.more}
          href={b.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {b.text}
        </a>
      );
    case "group":
      return (
        <div className={styles.cvGroup}>
          {b.label ? (
            <p
              className={`${styles.cvLabel} ${b.accent ? styles.cvAccent : ""}`}
            >
              {b.label}
            </p>
          ) : null}
          {b.blocks.map((c, j) => (
            <Block key={j} b={c} />
          ))}
        </div>
      );
    case "callout":
      return (
        <div className={`${styles.cvText} ${b.boxed ? styles.cvBoxed : ""}`}>
          {b.text ? <p className={styles.cvCallout}>{b.text}</p> : null}
          {/* a blank line in the body starts a new paragraph */}
          {b.body?.split("\n\n").map((t) => (
            <p key={t} className={styles.cvBody}>
              {t}
            </p>
          ))}
        </div>
      );
    case "embed":
      return <Embed b={b} />;
    case "flow":
      return <Flow b={b} />;
    case "figures":
      return <Figures b={b} />;
    case "boards":
      return <Boards boards={b.images} />;
    case "blockers":
      return (
        <div
          className={styles.cvBlockers}
          data-count={b.items.length}
          data-small={b.small ? "" : undefined}
        >
          {b.items.map((it) => (
            <div key={it.label} className={styles.cvBlocker}>
              <p className={styles.cvBlockerHead}>
                <b>{it.label}</b>
                <span>{it.title}</span>
              </p>
              <p
                className={styles.cvBlockerText}
                style={{ maxWidth: `calc(${it.w} * var(--pu))` }}
              >
                {it.text}
              </p>
            </div>
          ))}
        </div>
      );
    case "sketch":
      return (
        <figure className={styles.cvSketch}>
          <div className={styles.cvSketchRow}>
            {b.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className={styles.cvSketchImg}
                src={b.image.src}
                alt={b.image.alt}
                width={b.image.w}
                height={b.image.h}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div
                className={`${styles.cvSketchImg} ${styles.cvSketchEmpty}`}
                aria-hidden="true"
              />
            )}
            <div className={styles.cvSketchCards}>
              {b.items.map((it) => (
                <div key={it.title} className={styles.cvSketchCard}>
                  <p className={styles.cvSketchTitle}>{it.title}</p>
                  <p className={styles.cvSketchText}>{it.text}</p>
                </div>
              ))}
            </div>
          </div>
          <figcaption>{b.caption}</figcaption>
        </figure>
      );
    case "phones":
      return <TicketmasterPhones screens={b.screens} />;
    case "screens":
      return (
        <div
          className={styles.proto}
          style={{ "--n": b.screens.length } as React.CSSProperties}
        >
          <ShmoodScreens screens={b.screens} />
        </div>
      );
    case "dashboard":
      return <Dashboard />;
    case "gallery":
      return <Gallery images={b.images} />;
    case "wins":
      return (
        <div
          className={`${styles.cvWins} ${b.spaced ? styles.cvWinsSpaced : ""}`}
        >
          {b.title ? <p className={styles.cvCallout}>{b.title}</p> : null}
          {b.items.map((t) => (
            <div key={t} className={styles.cvWin}>
              <p>{t}</p>
            </div>
          ))}
        </div>
      );
    case "nutrition":
      return (
        <div className={styles.nf}>
          <p className={styles.nfTitle}>Nutrition Facts</p>
          <div className={styles.nfServing}>
            <p>1 Servings per container</p>
            <p className={styles.nfRow2}>
              <b>Serving size</b>
              <b>{b.servingSize ?? "(project duration)"}</b>
            </p>
          </div>
          <span className={styles.nfBig} aria-hidden="true" />
          <p className={styles.nfHead}>Impacts</p>
          <span className={styles.nfMed} aria-hidden="true" />
          <ul className={styles.nfList}>
            {b.impacts.flatMap((r) => [
              <li key={r.label} className={styles.nfRow}>
                <b>{r.label}</b>
                {r.value ? <b className={styles.nfValue}>{r.value}</b> : null}
              </li>,
              ...(r.sub ?? []).map((t) => (
                <li
                  key={r.label + t}
                  className={`${styles.nfRow} ${styles.nfSub}`}
                >
                  <span>{t}</span>
                </li>
              )),
            ])}
          </ul>
          <span className={styles.nfBig} aria-hidden="true" />
          <p className={styles.nfHead}>If I had more time</p>
          <span className={styles.nfMed} aria-hidden="true" />
          <ul className={styles.nfList}>
            {(b.moreTime.length ? b.moreTime : ["(coming soon)"]).map((t) => (
              <li key={t} className={styles.nfRow}>
                <b>{t}</b>
              </li>
            ))}
          </ul>
          <span className={styles.nfBig} aria-hidden="true" />
          {b.footnote ? <p className={styles.nfFoot}>{b.footnote}</p> : null}
        </div>
      );
    case "boxes":
      return (
        <div className={styles.cvBoxes}>
          {b.items.map((it) => (
            <div key={it.title ?? it.text} className={styles.cvBox}>
              {it.title ? (
                <p className={styles.cvBoxTitle}>{it.title}</p>
              ) : null}
              <p className={it.title ? styles.cvBoxText : styles.cvBoxSolo}>
                {it.text}
              </p>
            </div>
          ))}
        </div>
      );
    case "statement":
      return (
        <div className={styles.cvStatement}>
          {b.lines.map((t, i) => {
            const w = b.link?.word;
            if (b.link && w && i === b.lines.length - 1 && t.endsWith(w)) {
              return (
                <p key={t}>
                  {t.slice(0, -w.length)}
                  <a
                    className={styles.cvStatementLink}
                    href={b.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {w}
                  </a>
                </p>
              );
            }
            return <p key={t}>{t}</p>;
          })}
        </div>
      );
    case "philly":
      return <PhillyForYou />;
    case "inq-midfi":
      return <MidFi why={b.why} />;
    case "inq-finalish":
      return <FinalIsh why={b.why} />;
    case "chips":
      return (
        <div className={styles.cvChips}>
          {b.items.map((it) => (
            <div
              key={it.text}
              className={`${styles.cvChip} ${it.on ? styles.cvChipOn : ""}`}
            >
              <p>{it.text}</p>
            </div>
          ))}
        </div>
      );
    case "placeholder":
      return (
        <>
          <p>{LOREM}</p>
          <div className={styles.shot} aria-hidden="true" />
        </>
      );
  }
}

/**
 * Step diagram. With `skip`, it plays on a loop: every dot starts as a black outline, then they
 * fill in one after another (black), and a skipped step fills red instead — so the flow reads as
 * steps where that one gets jumped over. Holds a beat, resets, repeats.
 */
function Flow({ b }: { b: Extract<CaseBlock, { type: "flow" }> }) {
  const animated = !!b.skip?.length;
  const n = b.steps.length;
  const ref = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  // dot centres within the box, so the ball can travel between them
  const [centres, setCentres] = useState<{ x: number; y: number }[]>([]);
  const [size, setSize] = useState(0);
  // loop state: which dots are filled, where the ball is, which skipped dot is shaking it off
  const [filled, setFilled] = useState<number[]>(
    animated ? [] : b.steps.map((_, i) => i),
  );
  const [ball, setBall] = useState<{ at: number; dur: number; on: boolean }>({
    at: 0,
    dur: 0,
    on: false,
  });
  const [rejecting, setRejecting] = useState<number[]>([]);
  const [rejectKey, setRejectKey] = useState(0);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!animated || !el) return;
    // layout offsets, not screen rects: the popup scales in, and a rect taken mid-animation
    // would put the stops in the wrong place
    const measure = () => {
      setCentres(
        dotRefs.current.map((d) => {
          if (!d) return { x: 0, y: 0 };
          const step = d.offsetParent as HTMLElement | null; // the column (position: relative)
          return {
            x: (step?.offsetLeft ?? 0) + d.offsetLeft + d.offsetWidth / 2,
            y: (step?.offsetTop ?? 0) + d.offsetTop + d.offsetHeight / 2,
          };
        }),
      );
      setSize(dotRefs.current[0]?.offsetWidth ?? 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.25,
    }); // loops whenever it’s on screen
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, [animated]);

  useEffect(() => {
    if (!animated) return;
    const skip = new Set(b.skip);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFilled(b.steps.map((_, i) => i).filter((i) => !skip.has(i)));
      setRejecting([...skip]);
      return;
    }
    setFilled([]);
    setRejecting([]);
    setBall({ at: 0, dur: 0, on: false });
    if (!inView) return;
    // the ball hops dot to dot; it sails straight over a skipped dot, which shakes it off
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) =>
      timers.push(window.setTimeout(fn, ms));
    const LEG = 380; // ms per dot of travel
    const run = () => {
      let t = 0;
      setFilled([]);
      setRejecting([]);
      // snap home while hidden (no travel back across the row), then fade in and go
      setBall({ at: 0, dur: 0, on: false });
      at(60, () => setBall({ at: 0, dur: 0, on: true }));
      t += 520;
      let i = 0;
      while (i < n - 1) {
        // travel to the next real stop, passing over any skipped dots
        let j = i + 1;
        while (j < n - 1 && skip.has(j)) j++;
        const legs = j - i;
        const dur = LEG * legs;
        const from = i;
        const to = j;
        // the dot it leaves stays filled behind it (filled as it departs, so the ball always
        // covers it while it's there)
        at(t, () => {
          setFilled((f) => [...f, from]);
          setBall({ at: to, dur, on: true });
        });
        for (let k = from + 1; k < to; k++) {
          const cross = t + (dur * (k - from)) / legs - 60;
          const kk = k;
          at(cross, () => {
            setRejecting((r) => [...r, kk]);
            setRejectKey((x) => x + 1);
          });
        }
        t += dur + 220;
        i = j;
      }
      // hold the finished row, then clear and go again
      at(t + 800, () => {
        setFilled((f) => [...f, n - 1]);
        setBall((bl) => ({ ...bl, on: false }));
      });
      at(t + 1150, () => {
        setFilled([]);
        setRejecting([]);
      });
      at(t + 1500, run);
    };
    run();
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [animated, inView, n, b.skip, b.steps]);

  // friction tags: a dark fill hops between them like it's weighing it up, slowing down until it
  // settles on the one that was chosen (the first), then replays
  const friction = b.frictionAfter ?? [];
  const deciding = friction.length > 1;
  const [fInView, setFInView] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!deciding || !el) return;
    const io = new IntersectionObserver(([e]) => setFInView(e.isIntersecting), {
      threshold: 0.25,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [deciding]);
  useEffect(() => {
    if (!deciding) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPicked(friction[0]);
      setSettled(true);
      return;
    }
    setPicked(null);
    setSettled(false);
    if (!fInView) return;
    const timers: number[] = [];
    // hops between the two, each a little slower, ending on the first
    const gaps = [260, 300, 340, 400, 480, 580, 700];
    const run = () => {
      let t = 300;
      setSettled(false);
      gaps.forEach((g, i) => {
        t += g;
        const target = friction[(gaps.length - 1 - i) % 2 === 0 ? 0 : 1];
        timers.push(window.setTimeout(() => setPicked(target), t));
      });
      timers.push(window.setTimeout(() => setSettled(true), t + 120));
      timers.push(
        window.setTimeout(() => {
          setPicked(null);
          setSettled(false);
        }, t + 2200),
      );
      timers.push(window.setTimeout(run, t + 2700));
    };
    run();
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [deciding, fInView, friction]);

  const c = centres[ball.at];
  return (
    <div
      ref={ref}
      className={styles.cvFlow}
      data-count={n}
      role="img"
      aria-label={b.steps
        .map((s, i) => (b.skip?.includes(i) ? `${s} (skipped)` : s))
        .join(", then ")}
    >
      {b.steps.map((step, i) => {
        const on = filled.includes(i);
        const rejected = rejecting.includes(i);
        return (
          <div key={step} className={styles.cvStep}>
            <span className={styles.cvStepLabel}>{step}</span>
            <span
              ref={(el) => {
                dotRefs.current[i] = el;
              }}
              key={rejected ? `r${rejectKey}` : "d"}
              className={`${styles.cvDot} ${animated ? styles.cvDotRing : ""} ${
                animated && on ? styles.cvDotOn : ""
              } ${animated && rejected ? styles.cvDotReject : ""}`}
              aria-hidden="true"
            />
            {b.frictionAfter?.includes(i) ? (
              <span
                className={`${styles.cvFriction} ${picked === i ? styles.cvFrictionOn : ""} ${
                  picked === i && settled ? styles.cvFrictionSettled : ""
                }`}
                aria-hidden="true"
              >
                +FRICTION
              </span>
            ) : null}
          </div>
        );
      })}
      {animated && c && size ? (
        <span
          className={styles.cvBall}
          aria-hidden="true"
          style={{
            width: size,
            height: size,
            transform: `translate(${c.x - size / 2}px, ${c.y - size / 2}px) scale(${ball.on ? 1 : 0.6})`,
            opacity: ball.on ? 1 : 0,
            transition: `transform ${ball.dur}ms cubic-bezier(0.65, 0, 0.35, 1), opacity 300ms ease`,
          }}
        />
      ) : null}
    </div>
  );
}

/**
 * Project case study (Figma 64:317, full screen). Opening a project goes straight to its full-screen
 * case study, read as a page of its own (the site's navbar on top, the section tracker on
 * the left, ?project=slug in the address bar). Esc / back closes it.
 */
export default function ProjectOverlay({
  project,
  onClose,
  fromUrl = false,
}: {
  project: Project;
  onClose: () => void;
  /** reopened from ?project=… on a refresh: start full screen, on the current history entry */
  fromUrl?: boolean;
}) {
  // always the full case study (the old card "preview" step was dropped)
  const expanded = true;
  // opened from the address bar: the "page" entry already exists (it's the one we loaded on)
  const ownsUrl = useRef(fromUrl);
  // time spent in this case study, for the checkout receipt's "most viewed"
  useEffect(() => {
    const opened = Date.now();
    return () => addView(project.title, Date.now() - opened);
  }, [project.title]);
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const [active, setActive] = useState(0);
  const frameRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const innerRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // smooth (inertial) scrolling inside the popup too, same feel as the page
  useEffect(() => {
    const wrapper = frameRef.current;
    const content = innerRef.current;
    if (!wrapper || !content) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ wrapper, content, autoRaf: true, lerp: 0.09 });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Full screen counts as its own page: it gets a history entry, so the browser's back button
  // returns to the main page. `pushed` = that entry is ours and still on top.
  const pushed = useRef(false);

  // `then` runs once the popup is gone and the page can scroll again
  const close = useCallback(
    (then?: () => void) => {
      if (leaving) return;
      if (pushed.current) {
        pushed.current = false;
        history.back(); // drop our "page" too; popstate is ignored now that pushed is false
      } else if (ownsUrl.current) {
        // loaded straight onto the project: there's nothing to go back to, so just tidy the URL
        ownsUrl.current = false;
        history.replaceState(history.state, "", window.location.pathname);
      }
      setLeaving(true);
      window.setTimeout(
        () => {
          lockScroll(false);
          onClose();
          if (then) requestAnimationFrame(() => requestAnimationFrame(then));
        },
        window.matchMedia("(max-width: 767px)").matches ? 0 : 240,
      ); // = --dur-exit; phones: a page, so it just goes
    },
    [leaving, onClose],
  );

  // leave the case study for somewhere else on the site: close first (the page is locked under
  // it), then go — used by its navbar's links and by the phone menu's
  const goTo = useCallback(
    (href: string) => {
      close(() => {
        // "/#section" or "#section": a section of the main page, glide to it
        const hash = href.startsWith("/#")
          ? href.slice(1)
          : href.startsWith("#")
            ? href
            : "";
        if (hash) {
          const t = document.createElement("a");
          t.href = hash;
          document.body.appendChild(t);
          t.click(); // SmoothScroll glides to the section
          t.remove();
        } else if (href === "/" || href === "") {
          const ask = new CustomEvent("scroll-to-top", {
            detail: { handled: false },
          });
          window.dispatchEvent(ask);
          if (!ask.detail.handled)
            window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          router.push(href); // another page of the site (e.g. the receipt)
        }
      });
    },
    [close, router],
  );
  useEffect(() => {
    const onNav = (e: Event) => goTo((e as CustomEvent<string>).detail);
    window.addEventListener("overlay:navigate", onNav);
    return () => window.removeEventListener("overlay:navigate", onNav);
  }, [goTo]);

  useEffect(() => {
    lockScroll(true);
    frameRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [close]);

  useEffect(() => {
    if (ownsUrl.current || pushed.current) return;
    history.pushState(
      { ...(history.state ?? {}), projectPage: project.slug },
      "",
      `?project=${project.slug}`,
    );
    pushed.current = true;
  }, [project.slug]);

  useEffect(() => {
    const onPop = () => {
      if (!pushed.current) return;
      pushed.current = false; // the browser already left our entry
      close();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [close]);

  // tracker: the section nearest the top of the view is the active one
  useEffect(() => {
    const root = frameRef.current;
    if (!expanded || !root) return;
    const onScroll = () => {
      const top = root.getBoundingClientRect().top + root.clientHeight * 0.35;
      let at = 0;
      sectionRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= top) at = i;
      });
      // at the very bottom, the last section wins
      if (root.scrollTop + root.clientHeight >= root.scrollHeight - 4)
        at = sectionRefs.current.length - 1;
      setActive(at);
    };
    onScroll();
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => root.removeEventListener("scroll", onScroll);
  }, [expanded]);

  const jump = (i: number) => {
    const root = frameRef.current;
    const el = sectionRefs.current[i];
    if (!root || !el) return;
    const header = root.querySelector<HTMLElement>("header")?.offsetHeight ?? 0;
    const top =
      root.scrollTop +
      el.getBoundingClientRect().top -
      root.getBoundingClientRect().top -
      header -
      24;
    if (lenisRef.current) lenisRef.current.scrollTo(top, { duration: 1.2 });
    else root.scrollTo({ top, behavior: "smooth" });
  };

  // the project's real case study when there is one, otherwise placeholder sections
  const study = caseStudies[project.slug];
  const sectionNames = study ? study.map((sec) => sec.name) : caseStudySections;
  // a study made only of brand boards (Heirloom) reads as one continuous stack: no labels, no gaps
  // between its sections (the directory still jumps to each)
  const continuous = !!study?.every((sec) =>
    sec.blocks.every((bl) => bl.type === "boards"),
  );

  const f = project.facts;
  const facts: [string, string][] = [
    ["Timeline", f?.timeline ?? "TBD"],
    ["Role", f?.role ?? "TBD"],
    ["Project Type", f?.type ?? "TBD"],
    ["Team", f?.team ?? "TBD"],
  ];

  return createPortal(
    <div className={`${styles.overlay} ${leaving ? styles.leaving : ""}`}>
      <div
        className={styles.backdrop}
        onClick={() => close()}
        aria-hidden="true"
      />
      <div
        ref={frameRef}
        className={`${styles.frame} ${expanded ? styles.expanded : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        tabIndex={-1}
        data-lenis-prevent
      >
        {/* single content child for the popup's own smooth scroller */}
        <div ref={innerRef}>
          {expanded ? (
            // full screen reads as the next page: the site's own navbar sits on top. Following any
            // of its links leaves the case study; the cart opens over it.
            <div
              className={styles.siteNav}
              data-overlay-nav
              onClickCapture={(e) => {
                const a = (e.target as HTMLElement).closest("a");
                if (!a) return;
                const href = a.getAttribute("href") ?? "";
                if (
                  /^https?:/.test(href) ||
                  e.metaKey ||
                  e.ctrlKey ||
                  e.shiftKey
                ) {
                  close(); // leaving the site: just get out of the way
                  return;
                }
                // in-page links (the logo, "projects") can't move the page while it's locked
                // under the popup: close first, then go there
                e.preventDefault();
                e.stopPropagation();
                goTo(href);
              }}
            >
              <SiteHeader />
            </div>
          ) : null}

          {/* title section — Figma: title 40 SemiBold, intro Light 24/25 (487 wide), four facts; image 860×532 r24 */}
          <section className={styles.intro} data-continuous={continuous ? "" : undefined}>
            <div className={styles.introText}>
              <h2 className={styles.title}>{project.title}</h2>
              <p className={styles.lead}>{project.intro ?? LOREM}</p>
              {project.brief ? (
                <div className={styles.brief}>
                  <p className={styles.briefLabel}>Brief</p>
                  <p className={styles.briefText}>{project.brief}</p>
                </div>
              ) : null}
              <dl
                className={`${styles.facts} ${project.brief ? styles.factsAfterBrief : ""}`}
              >
                {facts.map(([k, v]) => (
                  <div key={k} className={styles.fact}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className={styles.hero} aria-hidden="true">
              {!project.video && project.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={project.heroImage ?? project.cover.src} alt="" />
              ) : null}
              {project.video ? (
                <video autoPlay muted loop playsInline preload="auto">
                  <source
                    src={project.video.replace(/\.mp4$/, ".webm")}
                    type="video/webm"
                  />
                  <source src={project.video} type="video/mp4" />
                </video>
              ) : null}
            </div>
          </section>

          {/* full case study — scrolls in the card too; the tracker only shows full screen */}
          <div className={styles.study} data-continuous={continuous ? "" : undefined}>
            {expanded && (
              <nav className={styles.toc} aria-label="On this page">
                {/* Figma 64:591 (portfolio-v2: no "Aisle Directory" label, a size smaller): [n] markers,
                    serif names, the current one larger in red */}
                <ol>
                  {sectionNames.map((name, i) => (
                    <li key={name} className={styles.tocRow}>
                      <span className={styles.tocNum} aria-hidden="true">
                        [{i + 1}]
                      </span>
                      <button
                        type="button"
                        className={`${styles.tocItem} ${i === active ? styles.tocOn : ""}`}
                        aria-current={i === active ? "true" : undefined}
                        onClick={() => jump(i)}
                      >
                        {name}
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
            <div
              className={styles.sections}
              data-continuous={continuous ? "" : undefined}
            >
              {sectionNames.map((name, i) => (
                <section
                  key={name}
                  id={`${project.slug}-${slugify(name)}`}
                  ref={(el) => {
                    sectionRefs.current[i] = el;
                  }}
                  className={styles.section}
                >
                  {study && study[i].blocks[0]?.type === "placeholder" && (
                    <p className={`${styles.cvLabel} ${styles.cvAccent}`}>
                      {name}
                    </p>
                  )}
                  {study &&
                    !continuous &&
                    !study[i].ownLabel &&
                    study[i].blocks[0]?.type !== "placeholder" && (
                      <p className={styles.sectionLabel}>
                        <span aria-hidden="true">[{i + 1}]</span> {name}
                      </p>
                    )}
                  {study ? (
                    study[i].blocks.map((b, j) => <Block key={j} b={b} />)
                  ) : (
                    <>
                      <h3 className={styles.sectionTitle}>{name}</h3>
                      <p>{LOREM}</p>
                      <div className={styles.shot} aria-hidden="true" />
                      <p>{LOREM}</p>
                    </>
                  )}
                </section>
              ))}
              {!study && (
                <a
                  className={styles.more}
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Read the current case study ↗
                </a>
              )}
            </div>
          </div>
          {/* the case study ends on a bed of tomatoes, the page extended so they sit under the last
              words rather than over them; after the study, so the tracker leaves before they come */}
          {study && expanded && !continuous ? <EndTomatoes /> : null}
          {/* the site footer closes every case study too; its page links close the case study first */}
          {expanded ? (
            <div
              onClickCapture={(e) => {
                const a = (e.target as HTMLElement).closest("a");
                const href = a?.getAttribute("href");
                if (
                  !href ||
                  !href.startsWith("/") ||
                  e.metaKey ||
                  e.ctrlKey ||
                  e.shiftKey
                )
                  return;
                e.preventDefault();
                window.dispatchEvent(
                  new CustomEvent("overlay:navigate", { detail: href }),
                );
              }}
            >
              <SiteFooter />
            </div>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}

// the receipt's three blurred tomatoes (light art + its blue dark-mode render): the big one on the
// left, a slightly smaller one on the right, and the see-through one behind that (so drawn first)
const END_TOMATOES = [
  { name: "left", w: 1383, h: 1295 },
  { name: "back", w: 1102, h: 1125 },
  { name: "right", w: 1199, h: 1154 },
] as const;

function EndTomatoes() {
  return (
    <div className={styles.endTomatoes} aria-hidden="true">
      {END_TOMATOES.map((t) => (
        <div
          key={t.name}
          className="theme-pair theme-pair-filter"
          style={{ display: "contents" }}
        >
          <ThemedPair
            light={`/receipt/tomato-${t.name}-pad.svg`}
            dark={`/receipt/dark/tomato-${t.name}-pad.webp`}
            render={(v) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={v.className}
                ref={v.imgRef}
                onLoad={v.onLoad}
                data-ready={v.ready ? "" : undefined}
                className={`${styles.endTomato} ${styles[`end-${t.name}`]} ${v.className}`}
                src={v.src}
                alt=""
                width={t.w}
                height={t.h}
                loading="lazy"
                decoding="async"
              />
            )}
          />
        </div>
      ))}
    </div>
  );
}
