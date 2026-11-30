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

  // Figma points (px), scaled by k on phones
  const s = (n: number) => n * k;
  const b = s(B);
  const R = w + 45;
  const firstOpen = active === 0;
  // tab 1 (product design)
  const p = firstOpen
    ? { fill: `${OFF},0 ${s(209.5)},0 ${s(238)},${b} ${OFF},${b}`, line: `M${OFF} 0 H${s(209.5)} L${s(238)} ${b}` }
    : { fill: `${OFF},${s(10)} ${s(209.4)},${s(10)} ${s(192.5)},${b} ${OFF},${b}`, line: `M${OFF} ${s(10)} H${s(209.4)} L${s(192.5)} ${b}` };
  // tab 2 (visual design)
  const v = firstOpen
    ? { fill: `${s(214.4)},${s(10)} ${s(434)},${s(10)} ${s(458.4)},${b} ${s(238)},${b}`, line: `M${s(214.4)} ${s(10)} H${s(434)} L${s(458.4)} ${b}` }
    : { fill: `${s(192.5)},${b} ${s(213.5)},0 ${s(431)},0 ${s(455.5)},${b}`, line: `M${s(192.5)} ${b} L${s(213.5)} 0 H${s(431)} L${s(455.5)} ${b}` };
  // the baseline, open under the front tab
  const base = firstOpen ? `M${s(238)} ${b} H${R}` : `M${OFF} ${b} H${s(192.5)} M${s(455.5)} ${b} H${R}`;
  const back = firstOpen ? v : p;
  const front = firstOpen ? p : v;

  // label positions (Figma x of each word; same top in both states)
  const labelX = [55, firstOpen ? 289 : 280];
  // hit areas: each tab's own span along its top edge
  const hit = [
    { left: 0, width: s(firstOpen ? 224 : 202) },
    { left: s(firstOpen ? 224 : 202), width: s(firstOpen ? 222 : 242) },
  ];

  return (
    <div
      className={styles.tabs}
      data-switched={switched ? "" : undefined}
      style={{ "--k": k } as React.CSSProperties}
    >
      <div ref={barRef} className={styles.bar} role="tablist" aria-label="Work" onKeyDown={onKey}>
        {w > 0 && (
          <svg className={styles.outline} width={w} height={b + 2} viewBox={`0 -1 ${w} ${b + 2}`} aria-hidden>
            <polygon className={styles.fill} points={back.fill} />
            <path className={styles.ink} d={back.line} />
            <polygon className={styles.fill} points={front.fill} />
            <path className={styles.ink} d={front.line} />
            <path className={styles.ink} d={base} />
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
            style={{ left: hit[i].left, width: hit[i].width, top: active === i ? 0 : s(10) }}
            onClick={() => setActive(i)}
          >
            <span
              className={styles.label}
              style={{ left: s(labelX[i]) - hit[i].left, top: s(22) - (active === i ? 0 : s(10)) }}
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
