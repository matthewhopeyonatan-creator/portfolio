"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./CaseStudyDeck.module.css";
import Landing from "./CaseStudyLanding";
import CrowdVoltSlides, { SLIDES } from "./CrowdVoltSlides";

/**
 * hopesgrocer.com/casestudy — the interview presenter. Opens on the deck's title slide (the
 * tomatoes) with two pills under "Portfolio Slide Deck": 1 (white) → 25Madison (still to be
 * built), 2 (ink) → the CrowdVolt case study, its slides built as elements (CrowdVoltSlides) on
 * the deck's own #191919.
 *
 * Keys: → / space next · ← back · esc home · F full screen ·
 * on the opening page 1 / 2 pick a case study. No on-screen controls for now. The address keeps the place (#crowdvolt/4), so a
 * refresh mid-interview lands on the same slide.
 */

type View = "home" | "crowdvolt" | "25madison";

const COUNT = SLIDES.length;

function readHash(): { view: View; index: number } {
  const [view, n] = window.location.hash.replace(/^#/, "").split("/");
  if (view === "crowdvolt") {
    const i = Math.min(Math.max((parseInt(n, 10) || 1) - 1, 0), COUNT - 1);
    return { view, index: i };
  }
  if (view === "25madison") return { view, index: 0 };
  return { view: "home", index: 0 };
}

export default function CaseStudyDeck() {
  const [view, setView] = useState<View>("home");
  const [index, setIndex] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);

  // restore the place from the address, and follow back / forward
  useEffect(() => {
    const sync = () => {
      const h = readHash();
      setView(h.view);
      setIndex(h.index);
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
  }, []);

  const step = useCallback(
    (d: number) => {
      if (view !== "crowdvolt") return;
      // past the last slide, back to the case-study home page
      if (index + d > COUNT - 1) return go("home");
      const i = Math.max(index + d, 0);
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
        go("home");
        return;
      }
      if (view !== "crowdvolt") return;
      if (k === "ArrowRight" || k === "ArrowDown" || k === " " || k === "PageDown" || k === "Enter") {
        e.preventDefault();
        step(1);
      } else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp" || k === "Backspace") {
        e.preventDefault();
        step(-1);
      } else if (k === "Home") go("crowdvolt", 0);
      else if (k === "End") go("crowdvolt", COUNT - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, step, go]);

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

      {/* 2 — CrowdVolt: the deck's slides built as elements (CrowdVoltSlides) */}
      <section
        className={`${styles.layer} ${styles.dark}`}
        data-on={view === "crowdvolt"}
        aria-hidden={view !== "crowdvolt"}
      >
        <div
          className={styles.deck}
          onClick={onStageClick}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          role="region"
          aria-roledescription="slide deck"
          aria-label={`CrowdVolt case study, slide ${index + 1} of ${COUNT}`}
        >
          {view === "crowdvolt" && <CrowdVoltSlides index={index} onNav={step} onJump={(i) => go("crowdvolt", i)} />}
        </div>
      </section>
    </main>
  );
}
