"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import styles from "./ShelfTabs.module.css";

/**
 * The homepage's folder tabs (Figma 558:742 / 558:1053): "product design" (the project trays) and
 * "visual design" (the poster shelf). Drawn as one ink outline in an SVG the width of the window:
 * the open tab stands 10 taller and has no line under it, so it runs into its shelf; the other sits
 * behind it with the baseline closing it off. Figma's points, in px from the window's left edge
 * (the lines start 45 off screen), are scaled down a touch on phones.
 *
 * Motion: the outline is drawn from two numbers that ease toward their targets every frame —
 * `t` (0 = product open, 1 = visual open) and a hover lift for each tab — so a switch is one
 * continuous movement (one tab sinks as the other rises, the side between them swings across,
 * the baseline hands over), and it picks up mid-way if clicked again. A tab behind lifts a few px
 * under the mouse.
 */

type Tab = { id: string; label: string; panel: ReactNode };

const B = 58; // baseline, from the top of the open tab
const DROP = 10; // how much lower the back tab's top sits
const LIFT = 4; // a back tab rises this much under the mouse
const M = 0.49; // slant of every side: px across per px down
const OFF = -45; // the lines start off screen, as in Figma
const TAU_SWITCH = 70; // ms — exponential ease-out, settles in ~350ms
const TAU_HOVER = 50;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function ShelfTabs({ tabs, hashFor }: { tabs: Tab[]; hashFor?: Record<string, string> }) {
  const [active, setActiveRaw] = useState(0);
  const [switched, setSwitched] = useState(false);
  const setActive = (i: number) => {
    if (i !== active) setSwitched(true);
    setActiveRaw(i);
  };
  const [w, setW] = useState(0);
  const [k, setK] = useState(1);
  const [snap, setSnap] = useState(0); // nudges the drawing so straight lines land on whole device pixels
  const [anim, setAnim] = useState({ t: 0, h0: 0, h1: 0 });
  const hoverRef = useRef([0, 0]);
  const animRef = useRef({ t: 0, h0: 0, h1: 0 });
  const rafRef = useRef(0);
  const barRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const measure = () => {
      const width = bar.clientWidth;
      setW(width);
      setK(width < 768 ? 0.8 : 1);
      // a 1.5px line is only crisp when it covers whole device pixels; the svg box itself is
      // snapped to the pixel grid, so the straight lines are centred 0.75px below its pixel edge
      setSnap(0.75);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    window.addEventListener("load", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("load", measure);
    };
  }, []);

  // a link to a tab's own anchor (e.g. /#grocers-selects) opens that tab
  useEffect(() => {
    if (!hashFor) return;
    const sync = () => {
      const h = window.location.hash.slice(1);
      let i = tabs.findIndex((t) => hashFor[t.id] === h);
      // ?tab=visual (the hopesgrocer.com/visualdesign short link): the visit starts at the top of
      // the landing page as usual, with that tab already open further down; the address is tidied
      // back to the plain page
      const params = new URLSearchParams(window.location.search);
      const asked = params.get("tab");
      if (i < 0 && asked) {
        i = tabs.findIndex((t) => t.id === asked);
        params.delete("tab");
        const q = params.toString();
        history.replaceState(history.state, "", window.location.pathname + (q ? `?${q}` : "") + window.location.hash);
      }
      if (i >= 0) {
        setActiveRaw(i);
        animRef.current.t = i; // arriving on a tab: no movement
        setAnim({ ...animRef.current });
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    // something on the page asks for a tab (e.g. the cart nudge sending an empty cart to the projects)
    const ask = (e: Event) => {
      const i = tabs.findIndex((t) => t.id === (e as CustomEvent<string>).detail);
      if (i < 0) return;
      setActiveRaw((cur) => {
        if (cur !== i) setSwitched(true);
        return i;
      });
    };
    window.addEventListener("shelf:open", ask);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("shelf:open", ask);
    };
  }, [hashFor, tabs]);

  // ease the shape toward the targets
  const run = () => {
    if (rafRef.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const a = animRef.current;
      const target = { t: activeRef.current, h0: hoverRef.current[0], h1: hoverRef.current[1] };
      const ease = (v: number, to: number, tau: number) =>
        reduce ? to : Math.abs(to - v) < 0.002 ? to : v + (to - v) * (1 - Math.exp(-dt / tau));
      a.t = ease(a.t, target.t, TAU_SWITCH);
      a.h0 = ease(a.h0, target.h0, TAU_HOVER);
      a.h1 = ease(a.h1, target.h1, TAU_HOVER);
      setAnim({ ...a });
      if (a.t === target.t && a.h0 === target.h0 && a.h1 === target.h1) {
        rafRef.current = 0;
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  };
  const activeRef = useRef(0);
  useEffect(() => {
    activeRef.current = active;
    hoverRef.current = hoverRef.current.map((v, i) => (i === active ? 0 : v));
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const setHover = (i: number, on: boolean) => {
    hoverRef.current[i] = on && i !== activeRef.current ? 1 : 0;
    run();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
    setActive(next);
    btnRefs.current[next]?.focus();
  };

  // ---- geometry (Figma px, ×k on phones; heights rounded so the straight lines stay crisp) ----
  const H = Math.round(B * k);
  const T = Math.round(DROP * k);
  const L = Math.round(LIFT * k);
  const R = w + 45;
  const { t, h0, h1 } = anim;
  // each tab's top: 0 when open, T when behind (less its hover lift)
  const y1 = t * (T - h0 * L);
  const y2 = (1 - t) * (T - h1 * L);
  // the side between them, from its foot on the baseline up to the front tab's top: "\" when
  // product is open (tab 1's right side), "/" when visual is (tab 2's left side)
  const xb = lerp(210 + M * B, 192, t) * k; // foot
  const xt = lerp(210, 192 + M * B, t) * k; // head, at the front tab's top
  const yTop = Math.min(y1, y2);
  const side = (y: number) => xb + (xt - xb) * ((H - y) / (H - yTop || 1));
  // tab 2's right side: its foot eases between the two states; it rises at the shared slope
  const e = lerp(434 + M * (B - DROP), 431 + M * B, t) * k;
  const right = (y: number) => e - M * (H - y);

  const firstFront = t < 0.5;
  const s1 = side(y1);
  const s2 = side(y2);
  const tab1 = {
    fill: `${OFF},${y1} ${s1},${y1} ${xb},${H} ${OFF},${H}`,
    line: firstFront ? `M${OFF} ${y1} H${s1} L${xb} ${H}` : `M${OFF} ${y1} H${s1}`,
  };
  const tab2 = {
    fill: `${s2},${y2} ${right(y2)},${y2} ${e},${H} ${xb},${H}`,
    line: firstFront ? `M${s2} ${y2} H${right(y2)} L${e} ${H}` : `M${xb} ${H} L${s2} ${y2} H${right(y2)} L${e} ${H}`,
  };
  const [back, front] = firstFront ? [tab2, tab1] : [tab1, tab2];

  // labels: centred in each tab, across (between its sides at mid-height) and down
  const m1 = (y1 + H) / 2;
  const m2 = (y2 + H) / 2;
  const centres = [
    { x: side(m1) / 2, y: m1 },
    { x: (side(m2) + right(m2)) / 2, y: m2 },
  ];
  const split = (side(m1) + side(m2)) / 2;
  const hit = [
    { left: 0, width: split },
    { left: split, width: right(m2) - split },
  ];

  return (
    <div
      className={styles.tabs}
      data-switched={switched ? "" : undefined}
      style={{ "--k": k, "--h": `${H}px` } as React.CSSProperties}
    >
      <div ref={barRef} className={styles.bar} role="tablist" aria-label="Work" onKeyDown={onKey}>
        {w > 0 && (
          <svg
            className={styles.outline}
            width={w}
            height={H + 4}
            viewBox={`0 ${-2 - snap} ${w} ${H + 4}`}
            aria-hidden
          >
            <polygon className={styles.fill} points={back.fill} />
            <path className={styles.ink} d={back.line} />
            <polygon className={styles.fill} points={front.fill} />
            <path className={styles.ink} d={front.line} />
            {/* the baseline, handing over from under one tab to under the other */}
            <path className={styles.ink} d={`M${OFF} ${H} H${xb}`} style={{ opacity: t }} />
            <path className={styles.ink} d={`M${xb} ${H} H${e}`} style={{ opacity: 1 - t }} />
            <path className={styles.ink} d={`M${e} ${H} H${R}`} />
          </svg>
        )}
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            ref={(el) => {
              btnRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={active === i}
            aria-controls={`panel-${tab.id}`}
            tabIndex={active === i ? 0 : -1}
            className={styles.tab}
            style={{ left: hit[i].left, width: hit[i].width }}
            onClick={() => setActive(i)}
            onPointerEnter={(ev) => ev.pointerType === "mouse" && setHover(i, true)}
            onPointerLeave={() => setHover(i, false)}
          >
            <span className={styles.label} style={{ left: centres[i].x - hit[i].left, top: centres[i].y }}>
              {tab.label}
            </span>
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <div
          key={tab.id}
          id={`panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab.id}`}
          hidden={active !== i}
          className={styles.panel}
        >
          {tab.panel}
        </div>
      ))}
    </div>
  );
}
