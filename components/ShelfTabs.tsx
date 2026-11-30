"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import styles from "./ShelfTabs.module.css";

/**
 * The homepage's folder tabs (Figma 558:742 / 558:1053): "product design" (the project trays) and
 * "visual design" (the poster shelf). Drawn as one ink outline in an SVG the width of the window:
 * the open tab stands 10 taller and has no line under it, so it runs into its shelf; the other sits
 * behind it with the baseline closing it off. Figma's points, in px from the window's left edge
 * (the lines start 45 off screen), are scaled down a touch on phones.
 */

type Tab = { id: string; label: string; panel: ReactNode };

const B = 58; // baseline, from the top of the open tab
const OFF = -45; // the lines start off screen, as in Figma

export default function ShelfTabs({ tabs, hashFor }: { tabs: Tab[]; hashFor?: Record<string, string> }) {
  const [active, setActiveRaw] = useState(0);
  const [switched, setSwitched] = useState(false);
  const setActive = (i: number) => {
    if (i !== active) setSwitched(true);
    setActiveRaw(i);
  };
  const [w, setW] = useState(0);
  const [k, setK] = useState(1);
  const barRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const measure = () => {
      const width = bar.clientWidth;
      setW(width);
      setK(width < 768 ? 0.8 : 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  // a link to a tab's own anchor (e.g. /#grocers-selects) opens that tab
  useEffect(() => {
    if (!hashFor) return;
    const sync = () => {
      const h = window.location.hash.slice(1);
      const i = tabs.findIndex((t) => hashFor[t.id] === h);
      if (i >= 0) setActiveRaw(i);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [hashFor, tabs]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
    setActive(next);
    btnRefs.current[next]?.focus();
  };

  // Geometry (Figma px, ×k on phones). Every slanted side shares one slope, and where the back
  // tab meets the front one its line stops exactly on the front tab's side, so the outline reads
  // as one clean line with no kinks or overhangs.
  const s = (n: number) => n * k;
  const H = s(B); // the open tab's height (= the baseline)
  const T = s(10); // how much lower the back tab's top sits
  const M = 0.49; // slant: px across per px down
  const R = w + 45;
  const firstOpen = active === 0;
  const A = s(210); // tab 1's top right corner when open
  const D = s(434); // tab 2's top right corner when behind
  const X0 = s(192); // tab 2's bottom left corner when open
  const X1 = s(431); // tab 2's top right corner when open
  // x of a slanted side at height y, from its bottom corner going up-right ("/") or its top corner going down-right ("\")
  const up = (bottom: number, y: number) => bottom + M * (H - y);
  const down = (top: number, topY: number, y: number) => top + M * (y - topY);

  let back: { fill: string; line: string };
  let front: { fill: string; line: string };
  let centres: { x: number; y: number }[];
  let split: number; // where one tab's hit area ends and the other's begins
  let end: number; // right end of tab 2's hit area
  if (firstOpen) {
    const aB = down(A, 0, H);
    const vL = down(A, 0, T); // tab 2's top meets tab 1's side here
    const dB = down(D, T, H);
    front = {
      fill: `${OFF},0 ${A},0 ${aB},${H} ${OFF},${H}`,
      line: `M${OFF} 0 H${A} L${aB} ${H} H${R}`,
    };
    back = { fill: `${vL},${T} ${D},${T} ${dB},${H} ${aB},${H}`, line: `M${vL} ${T} H${D} L${dB} ${H}` };
    const mid1 = H / 2;
    const mid2 = (T + H) / 2;
    centres = [
      { x: down(A, 0, mid1) / 2, y: mid1 },
      { x: (down(A, 0, mid2) + down(D, T, mid2)) / 2, y: mid2 },
    ];
    split = down(A, 0, mid1);
    end = down(D, T, mid2);
  } else {
    const x0T = up(X0, 0);
    const pR = up(X0, T); // tab 1's top meets tab 2's side here
    const x1B = down(X1, 0, H);
    back = { fill: `${OFF},${T} ${pR},${T} ${X0},${H} ${OFF},${H}`, line: `M${OFF} ${T} H${pR}` };
    front = {
      fill: `${X0},${H} ${x0T},0 ${X1},0 ${x1B},${H}`,
      line: `M${OFF} ${H} H${X0} L${x0T} 0 H${X1} L${x1B} ${H} H${R}`,
    };
    const mid1 = (T + H) / 2;
    const mid2 = H / 2;
    centres = [
      { x: up(X0, mid1) / 2, y: mid1 },
      { x: (up(X0, mid2) + down(X1, 0, mid2)) / 2, y: mid2 },
    ];
    split = up(X0, mid1);
    end = down(X1, 0, mid2);
  }
  const hit = [
    { left: 0, width: split },
    { left: split, width: end - split },
  ];

  return (
    <div
      className={styles.tabs}
      data-switched={switched ? "" : undefined}
      style={{ "--k": k } as React.CSSProperties}
    >
      <div ref={barRef} className={styles.bar} role="tablist" aria-label="Work" onKeyDown={onKey}>
        {w > 0 && (
          <svg className={styles.outline} width={w} height={H + 2} viewBox={`0 -1 ${w} ${H + 2}`} aria-hidden>
            <polygon className={styles.fill} points={back.fill} />
            <path className={styles.ink} d={back.line} />
            <polygon className={styles.fill} points={front.fill} />
            <path className={styles.ink} d={front.line} />
          </svg>
        )}
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              btnRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={active === i}
            aria-controls={`panel-${t.id}`}
            tabIndex={active === i ? 0 : -1}
            className={styles.tab}
            style={{ left: hit[i].left, width: hit[i].width, top: active === i ? 0 : T }}
            onClick={() => setActive(i)}
          >
            <span
              className={styles.label}
              style={{ left: centres[i].x - hit[i].left, top: centres[i].y - (active === i ? 0 : T) }}
            >
              {t.label}
            </span>
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.id}
          id={`panel-${t.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${t.id}`}
          hidden={active !== i}
          className={styles.panel}
        >
          {t.panel}
        </div>
      ))}
    </div>
  );
}
