"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
/** a frame x about the window's middle, on the uniform `--k` (for compositions that must keep their shape) */
const fx = (n: number) => `calc(50% + ${n - 864} * var(--k))`;

/** the progress steps (Figma 594:7939's note) */
export const MADISON_STEPS = ["understanding", "the problem", "the needs", "front end", "back end", "what’s next", "what I learned"];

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
const INDUSTRIES = ["engineering", "sales", "arborial services", "janitorial services", "metal", "home nursing", "personal assistants", "healthcare"];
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


/**
 * Figma 594:8070 — the bottleneck: 11 associates come through to 2 designers. The two rings and
 * their labels come in first; then the six paths draw themselves in left to right and the eleven
 * balls set off along them and crowd up at the small ring, where they stay — all but one, which
 * squeezes through and carries on to the far side (where Figma has it).
 * Drawn in the frame's own coordinates (uniform scale --k, centred, the frame's y 40 on the top
 * margin) so the rings stay round.
 */
/* tidied (asked for — Figma's six hand-drawn paths crossed each other): six even paths fan in from
   x 160, across the big ring, ease into the small ring 30 apart without crossing, and the three that
   go through fan back out to x 1568 — the whole drawing symmetric about the window's middle */
const NECK = { l: 160, r: 1568, cx: 865, cy: 590 };
const THROUGH: Record<number, number> = { 0: -220, 2: 0, 5: 220 };
const PATHS: { x: number; y: number; d: string; through: boolean }[] = [0, 1, 2, 3, 4, 5].map((i) => {
  const yL = 584.5 + (i - 2.5) * 124;
  const yM = NECK.cy + (i - 2.5) * 30;
  const out = THROUGH[i];
  let d = `M ${NECK.l} ${yL} C ${NECK.l + 360} ${yL} ${NECK.cx - 260} ${yM} ${NECK.cx} ${yM}`;
  if (out !== undefined) {
    const yR = NECK.cy + out;
    d += ` C ${NECK.cx + 260} ${yM} ${NECK.r - 360} ${yR} ${NECK.r} ${yR}`;
  }
  return { x: 0, y: 0, d, through: out !== undefined };
});
/** the balls: which path, and where Figma has each (centre); `lucky` is the one that gets through */
const BALLS: { p: number; cx: number; cy: number; lucky?: boolean }[] = [
  { p: 0, cx: 127.5, cy: 261.5 },
  { p: 0, cx: 598.5, cy: 487.5 },
  { p: 1, cx: 94.5, cy: 421.5 },
  { p: 1, cx: 810.5, cy: 595.5 },
  { p: 2, cx: 168.5, cy: 660.5 },
  { p: 2, cx: 386.5, cy: 638.5 },
  { p: 2, cx: 1360, cy: 585, lucky: true },
  { p: 3, cx: 146.5, cy: 750.5 },
  { p: 4, cx: 84.5, cy: 806.5 },
  { p: 4, cx: 708.5, cy: 681.5 },
  { p: 5, cx: 76.5, cy: 957.5 },
];
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function BottleneckSlide() {
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const balls = useRef<(SVGCircleElement | null)[]>([]);
  useEffect(() => {
    // where each ball stops: as close to the small ring (left edge x 831) as it can get without
    // overlapping a ball already there — a crowd, jammed up against the bottleneck. The lucky one
    // goes on to where Figma has it.
    const placed: { x: number; y: number }[] = [];
    const plans = BALLS.map((b, i) => {
      const el = paths.current[b.p]!;
      const L = el.getTotalLength();
      const P = PATHS[b.p];
      const at = (s: number) => {
        const q = el.getPointAtLength(s);
        return { x: q.x + P.x, y: q.y + P.y };
      };
      let end = 0;
      if (b.lucky) {
        let bd = Infinity;
        for (let s = 0; s <= L; s += 2) {
          const q = at(s);
          const dd = (q.x - b.cx) ** 2 + (q.y - b.cy) ** 2;
          if (dd < bd) {
            bd = dd;
            end = s;
          }
        }
      } else {
        // the furthest point that's left of the ring, then back off until it's clear of the others
        let s = 0;
        while (s < L && at(s + 2).x < 831 - 22) s += 2;
        while (s > 0 && placed.some((o) => { const q = at(s); return (q.x - o.x) ** 2 + (q.y - o.y) ** 2 < 44 * 44; })) s -= 2;
        end = s;
        placed.push(at(s));
      }
      return { el, P, end, delay: 200 + i * 70 };
    });
    const place = (i: number, s: number) => {
      const { el, P } = plans[i];
      const q = el.getPointAtLength(s);
      const c = balls.current[i]!;
      c.setAttribute("cx", String(q.x + P.x));
      c.setAttribute("cy", String(q.y + P.y));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      plans.forEach((p, i) => place(i, p.end));
      return;
    }
    plans.forEach((_, i) => place(i, 0));
    const START = 2400; // after the rings, labels and paths are in
    const T_IN = 1600;
    const T_THROUGH = 900;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = now - t0 - START;
      let done = true;
      plans.forEach((p, i) => {
        const u = t - p.delay;
        // the crowd eases in and settles against the ring; the lucky one takes longer, through
        const T = BALLS[i].lucky ? T_IN + T_THROUGH : T_IN;
        const k = Math.min(Math.max(u / T, 0), 1);
        const s = p.end * (BALLS[i].lucky ? ease(k) : easeOut(k));
        if (k < 1) done = false;
        place(i, s);
      });
      if (!done) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <svg className={st.neck} viewBox="0 0 1728 1117" aria-label="11 associates funnel into 2 designers; only one gets through" role="img">
      <ellipse className={st.ring} cx={342} cy={584.5} rx={94} ry={343.5} style={{ "--d": 0 } as CSS} />
      <ellipse className={st.ring} cx={865} cy={590} rx={33} ry={123} style={{ "--d": 1 } as CSS} />
      <text className={st.neckLabel} x={249} y={156} style={{ "--d": 2 } as CSS}>
        11 associates
      </text>
      <text className={st.neckLabel} x={771} y={380} style={{ "--d": 3 } as CSS}>
        2 designers
      </text>
      {PATHS.map((p, i) => (
        <path
          key={i}
          ref={(el) => {
            paths.current[i] = el;
          }}
          className={st.route}
          d={p.d}
          transform={`translate(${p.x} ${p.y})`}
          pathLength={1}
          style={{ "--d": i } as CSS}
        />
      ))}
      {BALLS.map((b, i) => (
        <circle
          key={i}
          ref={(el) => {
            balls.current[i] = el;
          }}
          className={st.ball}
          r={21.5}
          cx={b.cx}
          cy={b.cy}
          style={{ "--d": i } as CSS}
        />
      ))}
    </svg>
  );
}

/**
 * Figma 594:8141 — the product: KAI's mark and wordmark (Figma's own outlines), in the frame's
 * place about the window's middle, coming into focus out of a blur.
 */
function KaiSlide() {
  return (
    <div className={st.kai} style={{ left: fx(709), top: y(498) }} aria-label="KAI">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/casestudy/madison/kai-mark.svg" alt="" className={st.kaiMark} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/casestudy/madison/kai-word.svg" alt="" className={st.kaiWord} />
    </div>
  );
}

/**
 * Figma 594:8184 / 594:42311 — KAI's screens (Figma renders at 2×), rising up from below the
 * window. The results page runs off the bottom edge as in Figma: it sits at the frame's y 126,
 * lowered on a tall window so it always reaches the bottom.
 */
function ResultsSlide() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/casestudy/madison/results.webp"
      alt="KAI's results page: three brand directions for Heirloom, the first, Quiet Shelter, opened"
      className={`${st.screen} ${st.results}`}
      style={{ left: fx(99), top: `max(${y(126)}, calc(100dvh - 991 * var(--k)))` }}
    />
  );
}
function VoiceSlide() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/casestudy/madison/voice.webp"
      alt="KAI's Voice step: tones to pick, sliders for the brand's tone, and words to avoid"
      className={`${st.screen} ${st.voice}`}
      style={{ left: fx(144), top: y(109) }}
    />
  );
}

/**
 * Figma 594:44836 → 594:45145 (one group over two steps) — the 19-page brief: its title and three
 * pages of it (Figma's render, 80% opacity baked in) stack in; the next step shrinks the stack
 * (× 0.4055, as Figma) into the left side, the user flow it became rises up beside it and the
 * list of what it covers pops in on the right.
 */
const COVERS = ["User inputs", "Associate needs", "Branding needs", "Back end requirements", "User flow", "Happy path"];
const BRIEF_PAGES = [
  { x: 0, y: 0 },
  { x: 54, y: 36 },
  { x: 122, y: 64 },
];
function BriefSlide({ phase }: { phase: number }) {
  return (
    <>
      <div className={st.brief} data-phase={phase} style={{ left: fx(447), top: y(281) }}>
        <p className={`${st.a} ${st.briefTitle}`} style={{ "--d": 0 } as CSS}>
          (super long 19 page brief)
        </p>
        {BRIEF_PAGES.map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src="/casestudy/madison/brief-page.webp"
            alt={i === 2 ? "A page of the brief: user stories and the moodboard's output modules" : ""}
            className={st.briefPage}
            style={{ left: `calc(${p.x} * var(--k))`, top: `calc(${p.y} * var(--k))`, "--d": i } as CSS}
          />
        ))}
      </div>
      {phase === 1 && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/casestudy/madison/user-flow.webp"
            alt="KAI's user flow: name and scope the project, three ways to start, fill the gaps, generate the direction in three parallel tracks, review, align, hand off"
            className={st.userFlow}
            style={{ left: fx(472), top: y(89) }}
          />
          <div className={st.covers} style={{ left: fx(1256), top: y(559) }}>
            {COVERS.map((c, i) => (
              <span key={c} className={st.coverPill} style={{ "--d": i } as CSS}>
                {c}
              </span>
            ))}
          </div>
        </>
      )}
    </>
  );
}

/**
 * Figma 594:45576 — the lo-fi wireframes (Figma renders): the two lines come in first, then the
 * onboarding and results wireframes rise in.
 */
function LowFiSlide() {
  return (
    <>
      <p className={`${st.a} ${st.copy}`} style={{ top: y(95), ...({ "--d": 0 } as CSS) }}>
        Low fidelity starts with me
      </p>
      <p className={`${st.a} ${st.copy}`} style={{ top: y(176), ...({ "--d": 1 } as CSS) }}>
        To provide a base to start vibe coding
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/casestudy/madison/lofi-onboarding.webp"
        alt="Lo-fi onboarding: five numbered steps, inputs, an upload area, a warm–professional slider and colour swatches"
        className={st.lofi}
        style={{ left: fx(177), top: y(349), "--d": 0 } as CSS}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/casestudy/madison/lofi-results.webp"
        alt="Lo-fi results: option tabs, a brand personality overview and a grid of sections"
        className={st.lofi}
        style={{ left: fx(902), top: y(349), "--d": 1 } as CSS}
      />
    </>
  );
}

/**
 * The 25Madison carousels: cards running right to left without end (the list twice over). A click
 * on a card stops the carousel and lifts that page up to fill most of the window (it grows out of
 * the card); a click anywhere, or Esc, puts it back and the carousel carries on (asked for).
 * Clicks and keys here never step the deck.
 */
function Carousel({ dir, pages, label, style }: { dir: string; pages: string[]; label: string; style: CSS }) {
  const [open, setOpen] = useState<{ i: number; rect: DOMRect } | null>(null);
  const [closing, setClosing] = useState(false);
  const big = useRef<HTMLImageElement>(null);
  const n = pages.length;

  // the track runs on its own (right to left, one card every 8s) and can also be scrolled left and
  // right — trackpad / mouse wheel, or dragged (asked for); it wraps round, the list being twice over
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const paused = useRef(false);
  const drag = useRef<{ x: number; o: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  paused.current = open !== null || drag.current !== null;
  useEffect(() => {
    const t = track.current;
    const b = box.current;
    if (!t || !b) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const setW = () => t.scrollWidth / 2;
    const wrap = () => {
      const w = setW();
      if (w > 0) offset.current = ((offset.current % w) + w) % w;
      t.style.transform = `translateX(${-offset.current}px)`;
    };
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      if (!still && !paused.current) offset.current += (setW() / (n * 8)) * dt;
      wrap();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onWheel = (e: WheelEvent) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!d || paused.current) return;
      e.preventDefault();
      e.stopPropagation();
      offset.current += d;
      wrap();
    };
    b.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(raf);
      b.removeEventListener("wheel", onWheel);
    };
  }, [n]);
  const onPointerDown = (e: React.PointerEvent) => {
    if (open || e.button !== 0) return;
    drag.current = { x: e.clientX, o: offset.current, moved: false };
    paused.current = true;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const g = drag.current;
    if (!g) return;
    const dx = e.clientX - g.x;
    if (!g.moved && Math.abs(dx) > 5) {
      g.moved = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (g.moved) offset.current = g.o - dx;
  };
  const onPointerUp = () => {
    dragged.current = !!drag.current?.moved;
    drag.current = null;
    paused.current = open !== null;
  };

  // the lift: from the card's box to the middle of the window (FLIP on transform)
  const flip = (reverse: boolean) => {
    const el = big.current;
    if (!el || !open || matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const to = el.getBoundingClientRect();
    const r = open.rect;
    const from = `translate(${r.left - to.left}px, ${r.top - to.top}px) scale(${r.width / to.width}, ${r.height / to.height})`;
    const frames = [{ transform: from }, { transform: "none" }];
    return el.animate(reverse ? frames.reverse() : frames, {
      duration: reverse ? 380 : 520,
      easing: "cubic-bezier(0.77, 0, 0.175, 1)",
      fill: "both",
    });
  };
  useLayoutEffect(() => {
    if (open && !closing) flip(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const close = () => {
    if (!open || closing) return;
    setClosing(true);
    const a = flip(true);
    const done = () => {
      setOpen(null);
      setClosing(false);
    };
    if (a) a.onfinish = done;
    else done();
  };
  // keys belong to the lightbox while it's open: Esc closes, nothing reaches the deck
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      e.stopImmediatePropagation();
      e.preventDefault();
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") close();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });

  return (
    <div
      ref={box}
      className={st.carousel}
      style={style}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      // a drag (or a click between cards) mustn't step the deck, nor a swipe over it
      onClick={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
    >
      <div ref={track} className={st.carouselTrack}>
        {[...pages, ...pages].map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src={`/casestudy/madison/${dir}/${p}.webp`}
            alt={i < n ? `${label}: ${p.slice(3).replace(/-/g, " ")}` : ""}
            aria-hidden={i >= n || undefined}
            className={st.iteration}
            data-lifted={open?.i === i}
            draggable={false}
            onClick={(e) => {
              e.stopPropagation();
              if (dragged.current) {
                dragged.current = false;
                return;
              }
              if (!open) setOpen({ i, rect: e.currentTarget.getBoundingClientRect() });
            }}
          />
        ))}
      </div>
      {open &&
        createPortal(
          <div
            className={st.lightbox}
            data-closing={closing}
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
            onTouchEnd={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={big}
              className={st.lightboxImg}
              src={`/casestudy/madison/${dir}/${pages[open.i % n]}.webp`}
              alt={`${label}: ${pages[open.i % n].slice(3).replace(/-/g, " ")}`}
              style={{ "--ar": ((style as Record<string, number>)["--cw"] ?? 636) / ((style as Record<string, number>)["--ch"] ?? 691) } as CSS}
            />
          </div>,
          document.body,
        )}
    </div>
  );
}

/**
 * Figma 594:45934 — the iterations: KAI's screens from early wizard to final moodboard (Figma
 * renders, each cropped to the slide's 636 × 691 widget from the top) on a carousel running right
 * to left without end; it rises in under the title, then keeps moving.
 */
const ITERATIONS = [
  "01-extra-info",
  "02-general",
  "03-branding",
  "04-review",
  "05-precise-editing",
  "06-compare",
  "07-brief-general",
  "08-brief-branding",
  "09-brief-customer",
  "10-moodboard",
];
function IterationsSlide() {
  return (
    <>
      <p className={`${st.a} ${st.copy}`} style={{ top: y(95), ...({ "--d": 0 } as CSS) }}>
        A lot (and i mean alot) of iterations on Claude code
      </p>
      <Carousel dir="iter" pages={ITERATIONS} label="An iteration of KAI" style={{ top: y(242), "--n": ITERATIONS.length } as CSS} />
    </>
  );
}

/** Figma 594:48570 / 594:48481 — a single line, centred */
function StatementSlide({ text }: { text: string }) {
  return (
    <p className={`${st.a} ${st.copy} ${st.statement}`} style={{ left: fx(864), top: y(538) }}>
      {text}
    </p>
  );
}

/**
 * Figma 594:46472 / 594:48330 — research: "[n]  what", three lines of what it found, then the
 * pictures (Figma renders) rise in.
 */
type Shot = { src: string; alt: string; w: number; h: number; r?: number };
function ResearchSlide({ n, title, lines, shots, top }: { n: number; title: string; lines: React.ReactNode[]; shots: Shot[]; top: number }) {
  return (
    <>
      <p className={`${st.a} ${st.copy}`} style={{ top: y(92), ...({ "--d": 0 } as CSS) }}>
        [{n}]
      </p>
      <p className={`${st.a} ${st.copy}`} style={{ left: "calc(40px + 69 * var(--k))", top: y(92), ...({ "--d": 0 } as CSS) }}>
        {title}
      </p>
      {lines.map((l, i) => (
        <p
          key={i}
          className={`${st.a} ${st.copy}`}
          style={{ left: "calc(40px + 250 * var(--k))", top: y(160 + i * 68), ...({ "--d": i + 1 } as CSS) }}
        >
          {l}
        </p>
      ))}
      {/* the pictures side by side at one height, the pair centred with its left edge on the
          findings' left edge (asked for), shrunk only if it would run into the progress bar */}
      <div
        className={st.shots}
        style={{
          top: y(top),
          "--sum": shots.reduce((t, sh) => t + sh.w / sh.h, 0),
          "--top": y(top),
        } as CSS}
      >
        <div className={st.shotsRow}>
          {shots.map((sh, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={sh.src}
              src={`/casestudy/madison/${sh.src}.webp`}
              alt={sh.alt}
              className={st.shot}
              style={{ "--a": sh.w / sh.h, "--r": sh.r ?? 24, "--d": i } as CSS}
            />
          ))}
        </div>
      </div>
    </>
  );
}

/**
 * Figma 594:48585 → 594:48606 → 594:48651 (one group over three steps) — the back end: me and
 * Carson; then I move to the top left, Carson shrinks to the top right and the six sources pop in
 * as folders; then the folders fly into Carson's headshot and are absorbed (asked for), and his
 * headshot pulses as the last one lands.
 */
const SOURCES = [
  { name: "color.md", x: 319, y: 247 },
  { name: "image.md", x: 759, y: 247 },
  { name: "type.md", x: 1196, y: 247 },
  { name: "unsplash api", x: 319, y: 613 },
  { name: "wikipedia api", x: 759, y: 613 },
  { name: "claude brief", x: 1196, y: 613 },
];
const FOLDER = 213;
/** Figma 594:48700's carousel: the front end Carson built from the handoff (Figma renders, 1440 × 900
    each, cropped from the top to one 960 × 600 card) */
const HANDOFF = [
  "01-login",
  "02-input-context",
  "03-projects",
  "04-general",
  "05-audience",
  "06-branding",
  "07-voice",
  "08-review",
  "09-results",
];
function TeamSlide({ phase }: { phase: number }) {
  return (
    <div className={st.team} data-phase={phase}>
      <p className={`${st.copy} ${st.teamLabel}`} style={{ left: fx(467), top: y(396) }}>
        Me
      </p>
      <p className={`${st.copy} ${st.teamLabel}`} style={{ left: fx(1185), top: y(396) }}>
        Carson
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {/* the outer layer moves between steps; the entrance plays on an inner one, so it never holds
          the outer transform (which made the move jump) */}
      <div className={`${st.head} ${st.headMe}`} style={{ left: fx(382), top: y(477) }}>
        <div className={st.headIn}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/casestudy/madison/me.webp" alt="Me" className={st.headImg} />
        </div>
      </div>
      <div className={`${st.head} ${st.headCarson}`} style={{ left: fx(1129), top: y(477) }}>
        <div className={st.headIn}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/casestudy/madison/carson.webp" alt="Carson" className={`${st.headImg} ${st.carsonImg}`} />
        </div>
      </div>
      {(phase === 1 || phase === 2) &&
        SOURCES.map((f, i) => (
          <div
            key={f.name}
            className={st.source}
            style={{
              left: fx(f.x),
              top: y(f.y),
              "--d": i,
              // the folder's middle, in frame units from the window's middle / the top margin
              "--fx": f.x + FOLDER / 2 - 864,
              "--fy": f.y + FOLDER / 2 - 40,
            } as CSS}
          >
            <div className={st.sourcePop}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/casestudy/madison/folder.webp" alt="" className={st.folder} />
              <p className={st.sourceName}>{f.name}</p>
            </div>
          </div>
        ))}
      {phase === 3 && (
        <>
          <p className={st.handoffTitle} style={{ left: fx(864), top: y(118) }}>
            front-end handoff
          </p>
          <Carousel
            dir="handoff"
            pages={HANDOFF}
            label="KAI's front end"
            style={{ top: y(310), "--n": HANDOFF.length, "--cw": 960, "--ch": 600, "--cg": 80, "--x0": 384 } as CSS}
          />
        </>
      )}
    </div>
  );
}

/** Figma 594:51834 / 594:51875 — a heading on the left margin and three lines under it, in turn */
function ListSlide({ title, lines }: { title: string; lines: string[] }) {
  return (
    <>
      <p className={`${st.a} ${st.copy}`} style={{ top: y(95), ...({ "--d": 0 } as CSS) }}>
        {title}
      </p>
      <div className={st.copy} style={{ left: "calc(40px + 71 * var(--k))", top: y(242) }}>
        {lines.map((l, i) => (
          <span key={l} className={`${st.a} ${st.listLine}`} style={{ "--d": i + 2 } as CSS}>
            {l}
          </span>
        ))}
      </div>
    </>
  );
}

const SLIDES: MSlide[] = [
  { sun: 220, el: () => <TitleSlide /> },
  { step: 0, sun: 715, el: () => <IncubateSlide /> },
  { step: 0, sun: 748, group: "chain", phase: 0, el: (p) => <ChainSlide phase={p} /> },
  { step: 0, sun: 748, group: "chain", phase: 1, el: (p) => <ChainSlide phase={p} /> },
  { step: 1, sun: 748, el: () => <BottleneckSlide /> },
  // no progress bar on these three (asked for)
  { sun: 340, el: () => <KaiSlide /> },
  { sun: 340, el: () => <ResultsSlide /> },
  { sun: 340, el: () => <VoiceSlide /> },
  { step: 3, sun: 340, group: "brief", phase: 0, el: (p) => <BriefSlide phase={p} /> },
  { step: 3, sun: 340, group: "brief", phase: 1, el: (p) => <BriefSlide phase={p} /> },
  { step: 3, sun: 340, el: () => <LowFiSlide /> },
  { step: 3, sun: 340, el: () => <IterationsSlide /> },
  { step: 3, sun: 340, el: () => <StatementSlide text="Go beyond the brief and go to the users" /> },
  {
    step: 3,
    sun: 340,
    el: () => (
      <ResearchSlide
        n={1}
        title="2 user interviews"
        top={446}
        lines={[
          "What export fields were most useful",
          "What edge cases there are in branding",
          <>
            At which <b>stage</b> is this tool the most important
          </>,
        ]}
        shots={[
          { src: "claude-md", alt: "KAI's CLAUDE.md export: Ferra's brand rules, colour tokens and usage", w: 814, h: 550 },
          { src: "input-context", alt: "KAI's Input project context: download the brief, then drop or paste Claude's output", w: 798, h: 550 },
        ]}
      />
    ),
  },
  {
    step: 3,
    sun: 340,
    el: () => (
      <ResearchSlide
        n={2}
        title="2 user tests"
        top={402}
        lines={[
          "Exposes non designers POV",
          "What makes or break trust in a user using AI",
          "How branding visuals don’t directly translate to practical use",
        ]}
        shots={[
          { src: "warm-modal", alt: "A Warm Branding explainer: what it means, with six example images", w: 846, h: 600, r: 16 },
          { src: "recommendation", alt: "KAI's AI recommendation: why Option 1, with fit, personality, tone, seeds, positioning and name", w: 655, h: 598.3, r: 27.774 },
        ]}
      />
    ),
  },
  { step: 3, sun: 340, el: () => <StatementSlide text="how do i make this work?" /> },
  { step: 4, sun: 340, group: "team", phase: 0, el: (p) => <TeamSlide phase={p} /> },
  { step: 4, sun: 340, group: "team", phase: 1, el: (p) => <TeamSlide phase={p} /> },
  { step: 4, sun: 340, group: "team", phase: 2, el: (p) => <TeamSlide phase={p} /> },
  { step: 4, sun: 340, group: "team", phase: 3, el: (p) => <TeamSlide phase={p} /> },
  {
    step: 5,
    sun: 340,
    el: () => (
      <ListSlide title="Next up" lines={["Version 2 in the spring", "User testing with more associates", "Validation to CTO and CEO"]} />
    ),
  },
  {
    step: 6,
    sun: 340,
    el: () => (
      <ListSlide
        title="What I learned"
        lines={[
          "Designing for non-designers and a legacy industry requires care and thoughtfulness",
          "Scaling back is better than being sloppy",
          "Hierarchy is king",
        ]}
      />
    ),
  },
];
export const MADISON_COUNT = SLIDES.length;

/** the slides that show the progress bar, in order */
const STEPPED = SLIDES.map((sl, i) => (sl.step !== undefined ? i : -1)).filter((i) => i >= 0);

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
  // the dot moves a little with every click (asked for), from the first slide with a step to the last
  const progress = STEPPED.length > 1 ? Math.max(STEPPED.indexOf(shown.cur), 0) / (STEPPED.length - 1) : 0;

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
          {/* a fine grain over the gradient (asked for); overlay, so it shows on the colour and
              all but disappears on the pale page */}
          <div className={st.grain} aria-hidden="true" />
          {prev && (
            // same key as when it was the current slide, so the leaving slide keeps its DOM (and its
            // state, e.g. the enlarged chain) instead of remounting and jumping as it fades
            <div key={`c${prev.group ?? shown.prev}`} className={`${st.stage} ${st.out}`} aria-hidden="true">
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
