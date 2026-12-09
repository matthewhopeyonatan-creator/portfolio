"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./CaseStudyDeck.module.css";
import Landing from "./CaseStudyLanding";

/**
 * hopesgrocer.com/casestudy — the interview presenter. Opens on the deck's title slide (the
 * tomatoes) with two pills under "Portfolio Slide Deck": 1 (white) → 25Madison (still to be
 * built), 2 (ink) → the CrowdVolt case study. Every slide is a 1920×1080 render from Figma Slides
 * (r3rMWYUcp2aXOS6PhlEjSD, public/casestudy/slide-NN.webp), shown borderless and centred on a page
 * the colour of the slide's own background.
 *
 * Keys: → / space next · ← back · esc home (or closes the overview) · G overview · F full screen ·
 * on the opening page 1 / 2 pick a case study. No on-screen controls for now. The address keeps the place (#crowdvolt/4), so a
 * refresh mid-interview lands on the same slide.
 */

type View = "home" | "crowdvolt" | "25madison";

// CrowdVolt, in deck order (Figma slides 4–21); the label is the slide's own kicker
const CROWDVOLT = [
  "Title",
  "Context",
  "The problem",
  "The problem",
  "A shift",
  "Goals",
  "Understanding the problem",
  "Iteration 1",
  "Iteration 1",
  "Iteration 2",
  "Iteration 3",
  "Iteration 3",
  "Iteration 3",
  "Iteration 4",
  "Final designs",
  "Post-launch care",
  "What I learned",
  "Thank you",
].map((label, i) => ({ label, src: `/casestudy/slide-${String(i + 1).padStart(2, "0")}.webp` }));

function readHash(): { view: View; index: number } {
  const [view, n] = window.location.hash.replace(/^#/, "").split("/");
  if (view === "crowdvolt") {
    const i = Math.min(Math.max((parseInt(n, 10) || 1) - 1, 0), CROWDVOLT.length - 1);
    return { view, index: i };
  }
  if (view === "25madison") return { view, index: 0 };
  return { view: "home", index: 0 };
}

export default function CaseStudyDeck() {
  const [view, setView] = useState<View>("home");
  const [index, setIndex] = useState(0);
  const [overview, setOverview] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);

  // restore the place from the address, and follow back / forward
  useEffect(() => {
    const sync = () => {
      const h = readHash();
      setView(h.view);
      setIndex(h.index);
      setOverview(false);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const go = useCallback((v: View, i = 0) => {
    const hash = v === "home" ? "" : v === "crowdvolt" ? `#crowdvolt/${i + 1}` : "#25madison";
    // slide steps replace the entry so back leaves the deck instead of rewinding it slide by slide
    const sameDeck = v === "crowdvolt" && window.location.hash.startsWith("#crowdvolt");
    const url = `${window.location.pathname}${window.location.search}${hash}`;
    if (sameDeck) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
    setView(v);
    setIndex(i);
    setOverview(false);
  }, []);

  const step = useCallback(
    (d: number) => {
      if (view !== "crowdvolt") return;
      const i = Math.min(Math.max(index + d, 0), CROWDVOLT.length - 1);
      if (i !== index) go("crowdvolt", i);
    },
    [view, index, go],
  );

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (k === "f" || k === "F") {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen?.().catch(() => {});
        return;
      }
      if (view === "home") {
        if (k === "1") go("25madison");
        if (k === "2") go("crowdvolt", 0);
        return;
      }
      if (k === "Escape") {
        e.preventDefault();
        if (overview) setOverview(false);
        else go("home");
        return;
      }
      if (view !== "crowdvolt") return;
      if (k === "g" || k === "G") return setOverview((o) => !o);
      if (overview) return;
      if (k === "ArrowRight" || k === "ArrowDown" || k === " " || k === "PageDown" || k === "Enter") {
        e.preventDefault();
        step(1);
      } else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp" || k === "Backspace") {
        e.preventDefault();
        step(-1);
      } else if (k === "Home") go("crowdvolt", 0);
      else if (k === "End") go("crowdvolt", CROWDVOLT.length - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, overview, step, go]);

  // a click on the slide moves on; the left third goes back
  const onStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    step(e.clientX - r.left < r.width / 3 ? -1 : 1);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(t.clientY - s.y)) step(dx < 0 ? 1 : -1);
  };

  return (
    <main className={styles.root}>
      {/* opening: the deck's title slide built as a page — tomatoes and stickers whole, the name in
          Atelier Fleur, two pills under the subtitle */}
      <section className={`${styles.layer} ${styles.light}`} data-on={view === "home"} aria-hidden={view !== "home"}>
        <Landing active={view === "home"} onPick={(v) => go(v, 0)} />
      </section>

      {/* 1 — 25Madison: to be built */}
      <section
        className={`${styles.layer} ${styles.light}`}
        data-on={view === "25madison"}
        aria-hidden={view !== "25madison"}
      >
        <div className={styles.slide}>
          <div className={styles.soon}>
            <p className={styles.soonTitle}>25Madison</p>
            <p className={styles.soonLine}>Case study coming soon</p>
          </div>
        </div>
      </section>

      {/* 2 — CrowdVolt */}
      <section
        className={`${styles.layer} ${styles.dark}`}
        data-on={view === "crowdvolt"}
        aria-hidden={view !== "crowdvolt"}
      >
        <div
          className={styles.slide}
          onClick={onStageClick}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          role="region"
          aria-roledescription="slide deck"
          aria-label={`CrowdVolt case study, slide ${index + 1} of ${CROWDVOLT.length}`}
        >
          {view === "crowdvolt" &&
            CROWDVOLT.map((s, i) => (
              <img
                key={s.src}
                className={`${styles.img} ${styles.frame}`}
                data-on={i === index}
                src={s.src}
                alt={i === index ? `${s.label} — slide ${i + 1}` : ""}
                decoding="async"
                draggable={false}
              />
            ))}
        </div>
      </section>

      {/* overview: every CrowdVolt slide, click one to jump there */}
      {view === "crowdvolt" && (
        <div className={styles.overview} data-on={overview} aria-hidden={!overview}>
          <div className={styles.grid}>
            {CROWDVOLT.map((s, i) => (
              <button
                key={s.src}
                type="button"
                className={styles.thumb}
                data-current={i === index}
                onClick={() => go("crowdvolt", i)}
                tabIndex={overview ? 0 : -1}
              >
                <img src={s.src} alt="" loading="lazy" />
                <span>
                  {String(i + 1).padStart(2, "0")} · {s.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
