"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import st from "./MadisonSlides.module.css";

type CSS = React.CSSProperties & Record<`--${string}`, string | number>;

/**
 * The 25Madison case study in the interview presenter (/casestudy#25madison/N), in Geist on
 * #f3f3f3 over a sunrise: three blurred circles (Figma's layer blur 515) centred on the frame's
 * bottom edge. It rises in from below when the case study opens (slide 1, Figma 592:7859) and
 * sinks lower behind the content slides (594:7926 has it 495 further down), easing between.
 * Everything sits on the deck's 40px margins. Frame units: `--kw` = 1 px of the 1728-wide frame
 * across the window between its margins, `--k` = the same held also to the window's height;
 * `y()` places a frame y from the 40px top margin.
 */

/* the glow's circles: Figma frame coords → centre's x, its y relative to the frame's bottom edge
   (1117), diameter (w × h), colour, and blur as a share of Figma's 515. Figma renders its layer
   blur differently from a browser's, so the blurs and the dark core's drop (+200) were fitted
   against Figma's render of the frame rather than copied */
const SUN: { cx: number; dy: number; w: number; h: number; c: string; b: number }[] = [
  { cx: 859.5, dy: 7.5, w: 1495, h: 1495, c: "#ff5c00", b: 0.45 },
  { cx: 859.6, dy: 47.2, w: 1021.2, h: 1021.2, c: "#ff5900", b: 0.45 },
  { cx: 859.7, dy: -5.75, w: 853.4, h: 850.5, c: "#7f1515", b: 0.4 },
];

const y = (n: number) => `calc(40px + ${n - 40} * var(--k))`;

/** the progress steps (Figma 594:7939's note) */
export const MADISON_STEPS = ["understanding", "the problem", "the needs", "front end", "back end", "whats next", "what i learned"];

/** slides sharing a `group` stay mounted from one to the next and get their `phase` */
type MSlide = { step?: number; sun: number; group?: string; phase?: number; el: (phase: number) => React.ReactElement };

/** Figma 592:7859 — the title */
function TitleSlide() {
  return (
    <div className={st.titleText}>
      <div className={st.left}>
        <p className={st.name}>KAI</p>
        <p className={st.line}>Branding for non designers</p>
      </div>
      <p className={st.line}>Internal Tools @ 25madison</p>
    </div>
  );
}

/**
 * Figma 594:7926 — what 25madison is, and the legacy industries it incubates in: the pills sit
 * evenly spaced along the oval's path (Figma's note), and the oval's line stops at each pill so
 * none has a line running through it (a mask cut from the pills' measured boxes).
 */
const INDUSTRIES = ["engineering", "sales", "arborial services", "janitorial services", "metal", "home nursing", "home nursing", "healthcare"];
function IncubateSlide() {
  const box = useRef<HTMLDivElement>(null);
  const pills = useRef<(HTMLSpanElement | null)[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [holes, setHoles] = useState<{ x: number; y: number; w: number; h: number }[]>([]);

  // the oval's size in px, kept up to date
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // a point `s` px along the stadium's path, clockwise from the top straight's left end
  const at = (s: number) => {
    const { w, h } = size;
    const r = h / 2;
    const L = w - h;
    const P = 2 * L + 2 * Math.PI * r;
    let d = ((s % P) + P) % P;
    if (d < L) return { x: r + d, y: 0 };
    d -= L;
    if (d < Math.PI * r) return { x: r + L + r * Math.sin(d / r), y: r - r * Math.cos(d / r) };
    d -= Math.PI * r;
    if (d < L) return { x: r + L - d, y: h };
    d -= L;
    return { x: r - r * Math.sin(d / r), y: r + r * Math.cos(d / r) };
  };
  const P = size.w ? 2 * (size.w - size.h) + Math.PI * size.h : 0;
  // engineering where Figma has it: just round the top-left bend (≈ 57.6 / 2971 of the way back)
  const start = -0.0194 * P;
  const spots = INDUSTRIES.map((_, i) => at(start + (i * P) / INDUSTRIES.length));

  // the pills' boxes, cut out of the line — from their layout size, not their on-screen box,
  // which is still scaled down while they pop in (that left the line showing through their ends)
  useEffect(() => {
    if (!size.w) return;
    setHoles(
      pills.current.map((p, i) => {
        const w = p!.offsetWidth + 2;
        const h = p!.offsetHeight + 2;
        return { x: spots[i].x - w / 2, y: spots[i].y - h / 2, w, h };
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  return (
    <>
      <p className={`${st.a} ${st.copy}`} style={{ top: y(95), ...({ "--d": 0 } as CSS) }}>
        25madison is a venture capital firm
      </p>
      <p className={`${st.a} ${st.copy}`} style={{ top: y(245), ...({ "--d": 1 } as CSS) }}>
        Aside from investments, they also <b>incubate</b> new startups in legacy industries
      </p>
      <div ref={box} className={st.oval} style={{ top: y(432), height: `calc(516 * var(--k))` }}>
        {size.w > 0 && (
          <svg className={st.ovalLine} width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true">
            <defs>
              <mask id="pill-cuts" maskUnits="userSpaceOnUse" x={-50} y={-50} width={size.w + 100} height={size.h + 100}>
                <rect x={-50} y={-50} width={size.w + 100} height={size.h + 100} fill="#fff" />
                {holes.map((r, i) => (
                  <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx={r.h / 2} fill="#000" />
                ))}
              </mask>
            </defs>
            <rect x={0.5} y={0.5} width={size.w - 1} height={size.h - 1} rx={(size.h - 1) / 2} mask="url(#pill-cuts)" />
          </svg>
        )}
        {INDUSTRIES.map((t, i) => (
          <span
            key={i}
            ref={(el) => {
              pills.current[i] = el;
            }}
            className={st.pill}
            style={{ left: spots[i]?.x ?? 0, top: spots[i]?.y ?? 0, "--d": 3 + i, visibility: size.w ? undefined : "hidden" } as CSS}
          >
            {t}
          </span>
        ))}
      </div>
    </>
  );
}

/**
 * Figma 594:7947 → 594:8037, one group over two steps. The process of creating a startup
 * incubation as a chain — Ideation, Validation 1, Exploration, Validation 2, Find founders —
 * pills joined by 90-long lines, the last line running off the right edge; it draws itself in
 * left to right. The next step enlarges the whole chain (× 2.829, Figma's scale between the two
 * frames) about Exploration, bringing it to the middle, and Branding then comes out from under
 * Exploration to sit below it (82 under it in 594:8037, so 29 before the enlarging).
 */
const CHAIN = ["Ideation", "Validation 1", "Exploration", "Validation 2", "Find founders"];
const ZOOM = 2.829;
function ChainSlide({ phase }: { phase: number }) {
  const row = useRef<HTMLDivElement>(null);
  const focus = useRef<HTMLSpanElement>(null);
  const [geo, setGeo] = useState({ cx: 0, cy: 0, h: 0, dx: 0 });
  useLayoutEffect(() => {
    const r = row.current;
    const f = focus.current;
    if (!r || !f) return;
    const read = () => {
      const cx = f.offsetLeft + f.offsetWidth / 2;
      const cy = f.offsetTop + f.offsetHeight / 2;
      // the row starts on the left margin; Exploration's centre goes to the window's middle
      const W = r.parentElement!.clientWidth;
      setGeo({ cx, cy, h: f.offsetHeight, dx: W / 2 - (r.offsetLeft + cx) });
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(r.parentElement!);
    return () => ro.disconnect();
  }, []);
  let n = 0; // order along the chain, for the left-to-right draw
  return (
    <>
      <p className={`${st.a} ${st.copy}`} style={{ top: y(95), ...({ "--d": 0 } as CSS) }}>
        The process of creating startup incubations
      </p>
      <div
        ref={row}
        className={st.chain}
        data-phase={phase}
        style={
          {
            top: y(513),
            "--ox": `${geo.cx}px`,
            "--oy": `${geo.cy}px`,
            "--dx": `${geo.dx}px`,
            "--zoom": ZOOM,
          } as CSS
        }
      >
        {CHAIN.map((t, i) => (
          <span key={t} className={st.chainItem}>
            <span ref={i === 2 ? focus : undefined} className={`${st.flowPill} ${st.chainPill}`} style={{ "--n": n++ } as CSS}>
              {t}
            </span>
            <span className={`${st.chainLine} ${i === CHAIN.length - 1 ? st.chainTail : ""}`} style={{ "--n": n++ } as CSS} />
          </span>
        ))}
        {phase > 0 && (
          <span
            className={`${st.flowPill} ${st.branch}`}
            style={{ left: geo.cx, top: geo.cy + geo.h / 2 + 0, "--rise": `${geo.h + 0}px` } as CSS}
          >
            Branding
          </span>
        )}
      </div>
    </>
  );
}

const SLIDES: MSlide[] = [
  { sun: 220, el: () => <TitleSlide /> },
  { step: 0, sun: 715, el: () => <IncubateSlide /> },
  { step: 0, sun: 748, group: "chain", phase: 0, el: (p) => <ChainSlide phase={p} /> },
  { step: 0, sun: 748, group: "chain", phase: 1, el: (p) => <ChainSlide phase={p} /> },
];
export const MADISON_COUNT = SLIDES.length;

export default function MadisonSlides({ active, index }: { active: boolean; index: number }) {
  const [shown, setShown] = useState<{ cur: number; prev: number | null }>({ cur: index, prev: null });
  useEffect(() => {
    setShown((v) => {
      if (v.cur === index) return v;
      const g = SLIDES[index].group;
      return { cur: index, prev: g !== undefined && g === SLIDES[v.cur].group ? null : v.cur };
    });
  }, [index]);
  useEffect(() => {
    if (shown.prev === null) return;
    const t = window.setTimeout(() => setShown((v) => ({ ...v, prev: null })), 320);
    return () => window.clearTimeout(t);
  }, [shown.prev, shown.cur]);

  const cur = SLIDES[shown.cur];
  const prev = shown.prev !== null ? SLIDES[shown.prev] : null;
  // the dot stands at the slide's step along the seven (both Understanding slides have it at the start)
  const progress = (cur.step ?? 0) / (MADISON_STEPS.length - 1);

  return (
    <div className={st.root} data-on={active}>
      {/* remounted each time the case study opens, so the sun rises again */}
      {active && (
        <>
          <div className={st.sun} aria-hidden="true">
            <div className={st.sunShift} style={{ "--sun": cur.sun } as CSS}>
              {SUN.map((o, i) => (
                <span
                  key={i}
                  className={st.disc}
                  style={{ "--cx": o.cx, "--dy": o.dy, "--w": o.w, "--h": o.h, "--b": o.b, background: o.c } as CSS}
                />
              ))}
            </div>
          </div>
          {prev && (
            <div key={`p${prev.group ?? shown.prev}`} className={`${st.stage} ${st.out}`} aria-hidden="true">
              {prev.el(prev.phase ?? 0)}
            </div>
          )}
          <div key={`c${cur.group ?? shown.cur}`} className={`${st.stage} ${st.in}`}>
            {cur.el(cur.phase ?? 0)}
          </div>
          {/* Figma 594:7942: the step's name over a dot that travels along a hairline */}
          <div className={st.progress} data-on={cur.step !== undefined} style={{ "--p": progress } as CSS} aria-hidden="true">
            <div className={st.track}>
              <span className={st.dotMove}>
                <span key={cur.step} className={st.stepName}>
                  {MADISON_STEPS[cur.step ?? 0]}
                </span>
                <span className={st.dot} />
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
