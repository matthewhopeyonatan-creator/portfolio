"use client";

/* eslint-disable @next/next/no-img-element */
import { Fragment, useEffect, useRef, useState } from "react";
import TicketmasterPhones from "./TicketmasterPhones";
import st from "./CrowdVoltSlides.module.css";

/**
 * The CrowdVolt case study for /casestudy, built from the portfolio deck (Figma Slides
 * r3rMWYUcp2aXOS6PhlEjSD, slides 4–21) as real elements — type, boxes, lines, the logo cluster, the
 * sketch photos and the CrowdVolt phone screens (TicketmasterPhones, already rebuilt in code).
 *
 * Every slide is laid out in the deck's own coordinates (1920 × 1080, content from x/y 40) on a
 * stage that keeps a fixed 40px margin to the window and scales everything inside by --s
 * (1 deck px). Elements rise in one after another (--d = their order); lines and connectors wipe
 * on in reading order; the outgoing slide fades away quicker than the new one arrives. Direction
 * (--dir) flips the rise when going back.
 */

type Screens = React.ComponentProps<typeof TicketmasterPhones>["screens"];
type CSS = React.CSSProperties & Record<`--${string}`, string | number>;

const O = 40; // the deck's margin: deck coords → stage coords
const s = (n: number) => `calc(${n} * var(--s))`;
const at = (x: number, y: number, w?: number, h?: number): CSS => ({
  left: s(x - O),
  top: s(y - O),
  ...(w !== undefined ? { width: s(w) } : {}),
  ...(h !== undefined ? { height: s(h) } : {}),
});
/** like `at`, but never lower than its Figma distance from the deck's bottom edge (1040): on a
    window shorter than the deck's shape, bottom rows move up rather than run into the footer */
const pin = (x: number, y: number, w?: number, h?: number): CSS => ({
  ...at(x, y, w, h),
  top: `min(${s(y - O)}, var(--H) - ${s(1040 - y)})`,
});
const d = (n: number): CSS => ({ "--d": n });

// ── inline text styles ───────────────────────────────────────────────────────────────
const Red = ({ children, i = true }: { children: React.ReactNode; i?: boolean }) => (
  <span className={`${st.red} ${i ? st.it : ""}`}>{children}</span>
);
const B = ({ children }: { children: React.ReactNode }) => <strong className={st.b}>{children}</strong>;

// ── building blocks ────────────────────────────────────────────────────────────────
function Kicker({ children, x = 40, o = 0 }: { children: React.ReactNode; x?: number; o?: number }) {
  return (
    <p className={`${st.a} ${st.kicker}`} style={{ ...at(x, 41), ...d(o) }}>
      {children}
    </p>
  );
}

function Title({ children, w, y = 111, o = 1 }: { children: React.ReactNode; w: number; y?: number; o?: number }) {
  return (
    <h2 className={`${st.a} ${st.title}`} style={{ ...at(40, y, w), ...d(o) }}>
      {children}
    </h2>
  );
}

function Text({
  children,
  x,
  y,
  w,
  size = 48,
  lh = 1.32,
  color,
  weight,
  italic,
  nowrap,
  o,
}: {
  children: React.ReactNode;
  x: number;
  y: number;
  w: number;
  size?: number;
  lh?: number;
  color?: string;
  weight?: number;
  italic?: boolean;
  nowrap?: boolean;
  o: number;
}) {
  return (
    <p
      className={`${st.a} ${st.text}`}
      style={{
        ...at(x, y, w),
        ...d(o),
        fontSize: s(size),
        lineHeight: lh,
        color,
        fontWeight: weight,
        fontStyle: italic ? "italic" : undefined,
        whiteSpace: nowrap ? "nowrap" : undefined,
      }}
    >
      {children}
    </p>
  );
}

function Box({
  children,
  x,
  y,
  w,
  red,
  pinned,
  o,
}: {
  children: React.ReactNode;
  x: number;
  y: number;
  w: number;
  red?: boolean;
  pinned?: boolean;
  o: number;
}) {
  return (
    <div className={`${st.a} ${st.box} ${red ? st.redBox : ""}`} style={{ ...(pinned ? pin : at)(x, y, w, 70), ...d(o) }}>
      {children}
    </div>
  );
}

/** a straight connector; draws on left to right. `arrow` puts a head on its right end */
function Line({
  x,
  y,
  w,
  o,
  red,
  arrow,
  sw = 2,
  pinned,
}: {
  x: number;
  y: number;
  w: number;
  o: number;
  red?: boolean;
  arrow?: boolean;
  sw?: number;
  pinned?: boolean;
}) {
  return (
    <svg
      className={`${st.wipe} ${red ? st.redLine : ""}`}
      style={{ ...(pinned ? pin : at)(x, y - 10, w, 20), ...d(o) }}
      viewBox={`0 0 ${w} 20`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={`M0 10H${w}`} strokeWidth={sw} />
      {arrow && <path d={`M${w - 11} 2L${w} 10L${w - 11} 18`} strokeWidth={sw} />}
    </svg>
  );
}

/** an elbow connector, Figma's own vector path in its own box */
function Path({
  x,
  y,
  w,
  h,
  path,
  o,
  color,
  sw = 2,
  className = "",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  path: string;
  o: number;
  color?: string;
  sw?: number;
  className?: string;
}) {
  return (
    <svg
      className={`${st.wipe} ${className}`}
      style={{ ...at(x, y, w, h), ...d(o), color }}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
    >
      <path d={path} strokeWidth={sw} />
    </svg>
  );
}

function Num({ n, x, y, o, green }: { n: number; x: number; y: number; o: number; green?: boolean }) {
  return (
    <span className={`${st.a} ${st.num} ${green ? st.green : ""}`} style={{ ...at(x, y, 72, 72), ...d(o) }}>
      {n}
    </span>
  );
}

/** the deck's numbered annotation lists (circle, then the point); they flow, so a long point
    pushes the next one down instead of running into it */
function List({
  x,
  y,
  w = 680,
  items,
  o,
  light,
}: {
  x: number;
  y: number;
  w?: number;
  items: { t: React.ReactNode; green?: boolean }[];
  o: number;
  light?: boolean;
}) {
  return (
    <ol className={st.list} style={at(x, y, w)}>
      {items.map((it, i) => (
        <li
          key={i}
          className={`${st.a} ${it.green ? st.green : ""}`}
          style={d(o + i)}
        >
          <span className={st.num} style={{ width: s(72), height: s(72) }}>
            {i + 1}
          </span>
          <span className={st.listText} style={{ fontWeight: light ? 300 : 400 }}>
            {it.t}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** three numbered points across the slide (circles at 463, text at ~560) */
function Three({ items, y = 463, o }: { items: React.ReactNode[]; y?: number; o: number }) {
  const xs = [40, 663, 1294];
  return (
    <>
      {items.map((t, i) => (
        <Fragment key={i}>
          <Num n={i + 1} x={xs[i]} y={y} o={o + i} />
          <Text x={xs[i] === 1294 ? 1293 : xs[i]} y={y + (i === 0 ? 99 : 94)} w={497} o={o + i}>
            {t}
          </Text>
        </Fragment>
      ))}
    </>
  );
}

/** CrowdVolt phone screens (built in code), sized so the tallest is `h` deck px */
function Phones({
  x,
  y,
  h,
  screens,
  gap,
  o,
  spread,
  room = 80,
}: {
  x: number;
  y: number;
  h: number;
  screens: Screens;
  gap: number;
  o: number;
  /** lay the screens out across this width (deck px), evenly around each */
  spread?: number;
  /** deck px kept clear under the phones (the footer, or a row under them) */
  room?: number;
}) {
  const tall = Math.max(
    ...screens.map((sc) => (sc.startsWith("status") ? 981 : sc.startsWith("final") ? 790 : 873)),
  );
  return (
    <div
      className={`${st.a} ${st.phones} ${spread ? st.spread : ""}`}
      style={{ ...at(x, y, spread), ...d(o), "--pu": `min(var(--s) * ${h / tall}, (var(--H) - ${s(y - O + room)}) / ${tall})`, "--gap": s(gap) } as CSS}
    >
      <TicketmasterPhones screens={screens} />
    </div>
  );
}

/** the deck's outlined parallelogram (Figma path, 308 × 141, 4 stroke, rounded joins) */
function Para({ x, y, o }: { x: number; y: number; o: number }) {
  return (
    <svg className={`${st.wipe} ${st.para}`} style={{ ...at(x, y, 308, 141), ...d(o) }} viewBox="-2 -2 312 145" aria-hidden="true">
      <path d="M67 0H308L241 141H0L67 0Z" strokeWidth={4} />
    </svg>
  );
}

/** a cover line that rises out of its own baseline */
function Big({ children, x, y, w = 1857, weight, italic, o }: { children: React.ReactNode; x: number; y: number; w?: number; weight: number; italic?: boolean; o: number }) {
  return (
    <p className={st.bigLine} style={{ ...(y > 800 ? pin : at)(x, y, w, 180) }}>
      <span className={st.rise} style={{ ...d(o), fontWeight: weight, fontStyle: italic ? "italic" : undefined }}>
        {children}
      </span>
    </p>
  );
}

/** counts up to its number when the slide arrives */
function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(to);
      return;
    }
    const start = performance.now() + 450;
    const dur = 1400;
    const tick = (now: number) => {
      const t = Math.min(Math.max((now - start) / dur, 0), 1);
      setN(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [to]);
  return <span className={st.tabular}>{n}</span>;
}

// the transfer rows' boxes (frame at x 420, boxes 63 apart)
const ROW = [
  { label: "Seller’s Wallet", w: 248 },
  { label: "Open Ticketmaster", w: 322 },
  { label: "Find Ticket", w: 205 },
  { label: "Input Info", w: 184 },
  { label: "Buyer’s Wallet", w: 251 },
];
function FlowRow({ y, redSteps, o }: { y: number; redSteps?: boolean; o: number }) {
  let x = 420;
  const out: React.ReactNode[] = [];
  ROW.forEach((b, i) => {
    const red = redSteps && i >= 1 && i <= 3;
    out.push(
      <Box key={b.label} x={x} y={y} w={b.w} red={red} o={o + i * 2}>
        {b.label}
      </Box>,
    );
    x += b.w;
    if (i < ROW.length - 1) {
      const redLine = redSteps && i >= 1 && i <= 2;
      out.push(<Line key={`l${i}`} x={x} y={y + 35} w={63} o={o + i * 2 + 1} red={redLine} arrow={i === ROW.length - 2} />);
      x += 63;
    }
  });
  return <>{out}</>;
}

/** shared by the Figma-revised slides: 1 px of the 1728 × 1117 frame (--k), centred on the window */
const fk = (n: number) => `calc(${n} * var(--k))`;
/** frame position for the Figma-revised slides. Across, positions use --kw (the frame's px over the
    full width), so a composition always spreads out to the 40px side margins; down, positions and
    every size use --k (the same, also held to the room above the progress bar), centred between
    the 40px top margin and 24px above the bar with the frame's `ref` y (its centre, 558.5, unless a
    slide says otherwise) on that centre — on a short window things get smaller, not narrower */
const kw = (n: number) => `calc(${n} * var(--kw))`;
const mid = (x: number, y: number, w?: number, h?: number, ref = 558.5): CSS => ({
  left: kw(x - 40),
  top: `calc((var(--H) - 55 * var(--kw) - 24px) / 2 + ${fk(y - ref)})`,
  ...(w !== undefined ? { width: kw(w) } : {}),
  ...(h !== undefined ? { height: fk(h) } : {}),
});

/** an app icon from the deck (rounded square, Figma's 31.245 corner) */
function App({ src, alt, x, y, size, o, inline, drop = 0 }: { src: string; alt: string; x?: number; y?: number; size: number; o: number; inline?: boolean; drop?: number }) {
  const style: CSS = inline
    ? { width: fk(size), height: fk(size), marginTop: fk(drop), ...d(o), "--float": `${3.4 + o * 0.17}s` }
    : { ...mid(x!, y!, size, size), ...d(o), "--float": `${3.2 + o * 0.23}s` };
  return (
    <span className={`${st.a} ${st.logo} ${st.app} ${inline ? st.appInline : ""}`} style={style}>
      <img src={`/casestudy/crowdvolt/${src}.webp`} alt={alt} draggable={false} />
    </span>
  );
}

/** Figma 580:3142 — "CrowdVolt is a secondary ticket marketplace", the other ticket apps around it */
function MarketSlide() {
  return (
    <div className={st.cover}>
      <p className={`${st.a} ${st.statement}`} style={{ ...mid(160, 346, 1408), ...d(0) }}>
        CROWDVOLT IS A<br />
        <span className={st.it}>SECONDARY</span>
        <App src="app-crowdvolt" alt="CrowdVolt" size={107} o={3} inline drop={10} />
        TICKET
        <br />
        MARKETPLACE
      </p>
      <App src="app-axs" alt="AXS" x={298} y={300} size={115} o={4} />
      <App src="app-2" alt="Ticketing app" x={1248} y={288} size={115} o={5} />
      <App src="app-seatgeek" alt="SeatGeek" x={1452} y={538} size={116} o={6} />
      <App src="app-ticketmaster" alt="Ticketmaster" x={272} y={671} size={117} o={7} />
      <App src="app-5" alt="Ticketing app" x={1081} y={689} size={116} o={8} />
    </div>
  );
}

/** Figma 581:3197 → 581:3214 — "Ticketmaster complicates this", centred; on the next step it moves up
    (75 frame px) and "A big preference for manual transfer" comes in under it */
function TicketmasterSlide({ phase }: { phase: number }) {
  return (
    <div className={st.cover}>
      <div className={st.tmTitle} data-phase={phase}>
        <p className={`${st.a} ${st.statement}`} style={{ ...mid(160, 431, 1408), ...d(0) }}>
          TICKETMASTER
          <br />
          COMPLICATES
          <App src="app-ticketmaster" alt="Ticketmaster" size={117} o={3} inline drop={11} />
          THIS
        </p>
      </div>
      {phase === 1 && (
        <p className={`${st.a} ${st.centreLine} ${st.subline}`} style={{ ...mid(40, 730, 1648), ...d(6) }}>
          A big preference for manual transfer
        </p>
      )}
    </div>
  );
}

/** the manual-transfer chores, Figma 581:3251: box (x, y, w, h) after rotation, the turn, the colour */
const CHORES: { t: React.ReactNode; x: number; y: number; w: number; h: number; r: number; blue?: boolean }[] = [
  { t: "Users sell a ticket", x: 70, y: 235, w: 514.744, h: 306.043, r: -9.15 },
  { t: "Understand how many tickets they want to sell", x: 368.22, y: 355.09, w: 922.271, h: 338.03, r: 6.86, blue: true },
  { t: "Open ticketmaster", x: 784.47, y: 224.15, w: 513.771, h: 258.71, r: -3.09 },
  { t: "Find the email of the seller", x: 964.83, y: 586.08, w: 649.679, h: 371.318, r: -13.8, blue: true },
  { t: "Send the tickets to the buyer", x: 717, y: 657, w: 681.14, h: 350.416, r: 10.89 },
  { t: <>What if no one bought it yet...<br />where do I send it too...</>, x: 105, y: 483, w: 685.25, h: 345.445, r: 7.31, blue: true },
  { t: <>Ooops I scammed someone,<br />CrowdVolt thought I had the ticket<br />without verification</>, x: 910, y: 477, w: 740.651, h: 342.199, r: -3.71 },
  { t: "Anyway ok I’ll send it to the right account", x: 94.05, y: 668.37, w: 844.055, h: 313.285, r: -5.74, blue: true },
  { t: "The buyer needs to check their email", x: 97, y: 452, w: 790.621, h: 335.105, r: 7.9 },
  { t: "Verify with CrowdVolt that they received the ticket", x: 585, y: 337, w: 968.429, h: 325.777, r: -5.74, blue: true },
  { t: <>They clicked the wrong button,<br />now they have to restart</>, x: 946, y: 156, w: 704.943, h: 344.03, r: 6.94 },
];
const SO = "soooooooo";

/**
 * Figma 581:3251 → 581:3363, one group over 13 steps. "soooooooo" types itself out; then each click
 * drops in the next chore card on top of the pile; the last step
 * slides the cards away left and right (and the "sooo" with them), showing "Just send us the
 * tickets!" underneath (581:3363).
 */
function ChoresSlide({ phase }: { phase: number }) {
  const [typed, setTyped] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(SO.length);
      return;
    }
    const timers = Array.from({ length: SO.length }, (_, i) => window.setTimeout(() => setTyped(i + 1), 250 + i * 70));
    return () => timers.forEach(window.clearTimeout);
  }, []);
  const shown = Math.min(phase, CHORES.length);
  const out = phase > CHORES.length;
  return (
    <div className={st.cover}>
      {out && (
        <p className={`${st.centreLine} ${st.reveal}`} style={mid(40, 476, 1648, undefined, 537)}>
          JUST SEND US THE TICKETS!
        </p>
      )}
      <p className={`${st.statement} ${st.soLine}`} data-out={out} style={mid(71, 67, 1408, undefined, 537)} aria-label={SO}>
        <span aria-hidden="true">{SO.slice(0, typed)}</span>
      </p>
      {CHORES.map((c, i) => {
        const cx = c.x + c.w / 2;
        const state = out ? "out" : i < shown ? "dealt" : "hidden";
        return (
          <div
            key={i}
            className={`${st.chore} ${c.blue ? st.choreBlue : ""}`}
            data-state={state}
            style={
              {
                ...mid(cx, c.y + c.h / 2, undefined, undefined, 537),
                "--r": `${c.r}deg`,
                "--side": cx < 864 ? -1 : 1,
                "--lag": `${(i % 4) * 60}ms`,
              } as CSS
            }
          >
            {c.t}
          </div>
        );
      })}
    </div>
  );
}

/**
 * The cover — Figma 580:3134 (portfolio file, 1728 × 1117 frame; --k = 1 frame px, its 40px
 * margins on the stage's). The three title lines rise out of their baselines; the left ticket stub
 * slides in from off screen on the left, then the two stacked ones slide in from the right, one
 * after the other; "MATTHEW HOPE" arrives, the long "fooo…or" types itself out letter by letter,
 * and only then does "CROWDVOLT" come in — that row sits on the bottom margin in 40px type.
 */
const FOR = "fooooooooooooooooooor";
const TYPE_START = 2300;
const TYPE_STEP = 65;
function CoverSlide() {
  const k = (n: number) => `calc(${n} * var(--k))`;
  const pos = (x: number, y: number, w?: number, h?: number): CSS => ({
    left: k(x - 40),
    top: k(y - 40),
    ...(w !== undefined ? { width: k(w) } : {}),
    ...(h !== undefined ? { height: k(h) } : {}),
  });
  const [typed, setTyped] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(FOR.length);
      return;
    }
    const timers = Array.from({ length: FOR.length }, (_, i) =>
      window.setTimeout(() => setTyped(i + 1), TYPE_START + i * TYPE_STEP),
    );
    return () => timers.forEach(window.clearTimeout);
  }, []);
  const done = typed === FOR.length;
  const line = (text: React.ReactNode, x: number, y: number, o: number, weight: number, italic?: boolean) => (
    <p className={`${st.bigLine} ${st.coverLine}`} style={pos(x, y, 1750.394, 170)}>
      <span className={st.rise} style={{ ...d(o), fontWeight: weight, fontStyle: italic ? "italic" : undefined }}>
        {text}
      </span>
    </p>
  );
  return (
    <div className={`${st.cover} ${st.wide}`}>
      {line("making manual", 31, 20, 0, 500)}
      {line("ticket resale", 402.38, 189.67, 1, 600, true)}
      {line("MAKE SENSE", 31, 359.33, 2, 600)}
      <img className={`${st.stub} ${st.stubLeft}`} style={pos(112.06 + 290.319 * 0.0226, 207.58, 277.172, 132.906)} src="/casestudy/crowdvolt/ticket-stub.svg" alt="" draggable={false} />
      <img className={`${st.stub} ${st.stubRight}`} style={{ ...pos(1163.05 + 290.319 * 0.0226, 369.7, 277.172, 132.906), "--n": 0 } as CSS} src="/casestudy/crowdvolt/ticket-stub.svg" alt="" draggable={false} />
      <img className={`${st.stub} ${st.stubRight}`} style={{ ...pos(1178.14 + 290.319 * 0.0226, 384.78, 277.172, 132.906), "--n": 1 } as CSS} src="/casestudy/crowdvolt/ticket-stub.svg" alt="" draggable={false} />
      {/* the bottom row sits on the bottom margin, 40px type */}
      <div className={st.coverRow}>
        <p className={st.a} style={{ "--d": 28 } as CSS}>
          MATTHEW HOPE
        </p>
        <p aria-label={FOR}>
          <span aria-hidden="true">{FOR.slice(0, typed)}</span>
        </p>
        <p className={`${st.after} ${done ? st.afterOn : ""}`}>CROWDVOLT</p>
      </div>
    </div>
  );
}

// ── the slides ──────────────────────────────────────────────────────────────────────
/** `step` = which of the six progress-bar steps the slide belongs to (STEPS); slides sharing a
    `group` stay mounted from one to the next and get their `phase`, so one can move into the next */
export type Slide = {
  label: string;
  step?: number;
  group?: string;
  phase?: number;
  el: (p: { phase: number }) => React.ReactElement;
};

/** the presentation's slides as the audience sees them: a group of steps is one slide */
const SECTIONS: { first: number; count: number }[] = [];
const sectionOf: number[] = [];

export const STEPS = ["understanding", "the problem", "the needs", "get to designing!", "making sure it works", "what i learned"];

export const SLIDES: Slide[] = [
  { label: "Title", el: () => <CoverSlide /> },
  { label: "Understanding", step: 0, el: () => <MarketSlide /> },
  { label: "The problem", step: 1, group: "tm", phase: 0, el: (p) => <TicketmasterSlide phase={p.phase} /> },
  { label: "The problem", step: 1, group: "tm", phase: 1, el: (p) => <TicketmasterSlide phase={p.phase} /> },
  ...Array.from({ length: CHORES.length + 2 }, (_, phase): Slide => ({
    label: "The problem",
    step: 1,
    group: "chores",
    phase,
    el: (p) => <ChoresSlide phase={p.phase} />,
  })),
  {
    label: "The problem",
    step: 1,
    el: () => (
      <>
        <Kicker>THE PROBLEM</Kicker>
        <Title w={1544}>
          MANUAL TRANSFERS ON
          <br />
          TICKETMASTER MEAN
        </Title>
        <Three
          o={2}
          items={[
            <>
              Sellers leave CrowdVolt
              <br />
              to complete the sale
            </>,
            "Every transfer looks different depending on quantity",
            "Ticketmaster only sells in bundles they arrive in (if one transfer contains 6, they can only be sold as 6)",
          ]}
        />
      </>
    ),
  },
  {
    label: "A shift",
    step: 1,
    el: () => (
      <>
        <Kicker>A SHIFT</Kicker>
        <Title w={1544}>
          A NEED FOR A NEW FLOW
          <br />
          TO REDUCE ERRORS
        </Title>
        <Text x={40} y={498} w={360} size={32} weight={500} o={2}>
          CURRENT FLOW
        </Text>
        <FlowRow y={470} o={3} />
        <Text x={40} y={699} w={360} size={32} weight={500} o={12}>
          PROPOSED FLOW
        </Text>
        <Path x={1147} y={540} w={330} h={145} path="M330 0V66H0V145" sw={3} className={st.redLine} o={13} />
        <Box x={984} y={685} w={337} red o={14}>
          CrowdVolt Inventory
        </Box>
        <Path x={1320} y={540} w={431} h={181} path="M0 179.5H431V0M423 9.5L431 0L439 9.5" sw={3} className={st.redLine} o={15} />
        <Text x={1350} y={755} w={500} size={24} o={16}>
          Quantity control
          <br />
          Increased safety
          <br />
          Mitigates errors with cancelled/changed events
          <br />
          Avoids direct user-user contact
        </Text>
      </>
    ),
  },
  {
    label: "Goals",
    step: 2,
    el: () => (
      <>
        <Kicker>GOALS</Kicker>
        <Text x={40} y={111} w={718} o={1}>
          How might we create this new flow in a way that informs and directs users to do a manual transfer that
          is{" "}
          <span className={`${st.red} ${st.it}`} style={{ fontWeight: 500 }}>
            efficient, easily understood, and maximizes their chances of getting tickets sold?
          </span>
        </Text>
        <Path
          x={260}
          y={352}
          w={1328}
          h={306}
          path="M0 306V254.62H664M1328 306V254.62H664M664 254.62V306V0H536.54"
          sw={3}
          color="#2f2f2f"
          className={st.wipeRtl}
          o={5}
        />
        <Path x={797} y={339} w={11} h={28} path="M11 0L0 14L11 27.5" sw={3} color="#434343" o={7} />
        <Text x={960} y={540} w={352} size={32} weight={300} italic color="#2f2f2f" o={6}>
          (user pain point to goals)
        </Text>
        <Text x={40} y={695} w={497} size={36} color="#2f2f2f" o={2}>
          Sellers leave CrowdVolt
          <br />
          to complete the sale
        </Text>
        <Text x={711} y={690} w={497} size={36} color="#2f2f2f" o={3}>
          Every transfer looks different depending on quantity
        </Text>
        <Text x={1383} y={690} w={497} size={36} color="#2f2f2f" o={4}>
          Ticketmaster only sells in bundles they arrive in (if one transfer contains 6, they can only be sold as 6)
        </Text>
      </>
    ),
  },
  {
    label: "Understanding the problem",
    step: 3,
    el: () => (
      <>
        <Kicker>UNDERSTANDING THE PROBLEM</Kicker>
        <Title w={1544}>
          DRAWING, SKETCHING,
          <br />
          TALKING
        </Title>
        {[40, 980].map((x, i) => (
          <img
            key={x}
            className={`${st.a} ${st.photo}`}
            style={{ ...at(x, 434, 900), height: `min(${s(511)}, var(--H) - ${s(394 + 80)})`, ...d(2 + i) }}
            src={`/casestudy/crowdvolt/sketch-${i + 1}.webp`}
            alt="Paper sketches of the manual transfer flow"
            draggable={false}
          />
        ))}
      </>
    ),
  },
  {
    label: "Iteration 1",
    step: 3,
    el: () => (
      <>
        <Kicker>ITERATION 1</Kicker>
        <Phones x={40} y={116} h={858} gap={48} screens={["explore-4", "explore-6"]} o={1} />
        <List
          x={1043}
          y={274}
          light
          o={3}
          items={[
            { t: <>Visual based UI to increase <B>user understanding</B></> },
            { t: <>Giving users <B>full autonomy</B> over their tickets</> },
            { t: <>Adding <B>intentional friction</B> to make sure users understand</>, green: true },
            { t: "Making sure users understand how manual transfers work" },
          ]}
        />
      </>
    ),
  },
  {
    label: "Iteration 1",
    step: 3,
    el: () => (
      <>
        <Kicker>ITERATION 1</Kicker>
        <Title w={1880}>
          DESIGNING FOR 1PM <Red>AND</Red>
          <Red i={false}> 1AM</Red>
        </Title>
        <Text x={40} y={326} w={916} o={2}>
          Full autonomy and comprehension seem intuitive, but what about
        </Text>
        <Three y={525} o={3} items={["Sellers at a crowded venue", "Sellers who are a few drinks in", "Sellers who have to sell quickly"]} />
      </>
    ),
  },
  {
    label: "Iteration 2",
    step: 3,
    el: () => (
      <>
        <Kicker>ITERATION 2</Kicker>
        <Phones x={40} y={139} h={801} gap={75} screens={["final-sell", "final-delivery"]} o={1} />
        <List
          x={1086}
          y={274}
          o={3}
          items={[
            { t: "Simplified visual artifacts to improve visual hierarchy", green: true },
            { t: <>Removal of custom grouping to <B>avoid unnecessary decision making</B></>, green: true },
            { t: <>Intentional friction to ensure <B>user comprehension</B></>, green: true },
            { t: <>Direct and <B>plain language</B> to give users needed information</>, green: true },
          ]}
        />
      </>
    ),
  },
  {
    label: "Iteration 3",
    step: 3,
    el: () => (
      <>
        <Kicker>ITERATION 3</Kicker>
        <Title w={1788}>
          A HUGE KNOWLEDGE GAP
          <br />
          STILL EXISTS: FEEDBACK FOR
          <br />
          THE USERS
        </Title>
        <Text x={40} y={516} w={1730} lh={1} color="#5a5a5a" o={2}>
          Crucial to maintain trust and reduce user error
        </Text>
        <Box x={40} y={719} w={402} o={3}>
          Conduct manual transfer
        </Box>
        <Line x={442} y={754} w={202} o={4} />
        <Box x={644} y={719} w={249} red o={5}>
          Success/Error
        </Box>
        <Path x={894} y={693} w={291} h={134} path="M0 65.5H178V0M178 0H290.5M178 0V133.5H290.5" o={6} />
        <Box x={1184} y={649} w={147} o={7}>
          Payout
        </Box>
        <Box x={1184} y={789} w={250} o={8}>
          Transfer failed
        </Box>
      </>
    ),
  },
  {
    label: "Iteration 3",
    step: 3,
    el: () => (
      <>
        <Kicker>ITERATION 3</Kicker>
        <Phones x={42} y={100} h={860} gap={0} screens={["status-one"]} o={1} />
        <List
          x={847}
          y={344}
          o={3}
          items={[
            { t: "Prompting seller to complete this flow as fast as possible", green: true },
            { t: <>Transfer instructions accessible at any time to <B>increase information availability</B></>, green: true },
            { t: <>Ticket transfer status as user feedback to <B>increase trust</B></>, green: true },
          ]}
        />
      </>
    ),
  },
  {
    label: "Iteration 3",
    step: 3,
    el: () => (
      <>
        <Kicker>ITERATION 3</Kicker>
        <Title w={1788}>
          A FEEDBACK CENTER SHOULD
          <br />
          BE COMPREHENSIVE
        </Title>
        <Text x={40} y={389} w={1346} lh={1} o={2}>
          This is not a mandatory step but ensures there is something users can always look back on
        </Text>
        <Box x={50} y={584} w={291} o={3}>
          Transfer initiation
        </Box>
        <Line x={341} y={619} w={352} sw={3} arrow o={4} />
        <Text x={745} y={592} w={1100} lh={1.1} o={5}>
          Quick and easy to follow
        </Text>
        <Box x={50} y={753} w={417} o={6}>
          Feedback and completion
        </Box>
        <Line x={467} y={788} w={226} sw={3} arrow o={7} />
        <Text x={745} y={761} w={1100} lh={1.1} o={8}>
          Comprehensive, directing, and reassuring
        </Text>
      </>
    ),
  },
  {
    label: "Iteration 4",
    step: 3,
    el: () => (
      <>
        <Kicker>ITERATION 4</Kicker>
        <Phones x={40} y={104} h={874} gap={0} screens={["status-batch"]} o={1} />
        <List
          x={847}
          y={272}
          o={3}
          items={[
            { t: "Prompt seller to complete this flow as fast as possible", green: true },
            { t: <>Transfer instructions accessible at any time to <B>increase information availability</B></>, green: true },
            { t: <>Simplified visual hierarchy to <B>avoid divided user attention</B></>, green: true },
            { t: <>Hyper specific error message to <B>push users to required action</B></>, green: true },
          ]}
        />
      </>
    ),
  },
  {
    label: "Final designs",
    step: 3,
    el: () => (
      <>
        <Kicker>FINAL DESIGNS</Kicker>
        <Phones x={372} y={104} h={749} gap={23} spread={1175} room={187} screens={["final-sell", "final-delivery", "status-batch"]} o={1} />
        <Box x={394} y={876} w={320} pinned o={3}>
          Choose how to sell
        </Box>
        <Line x={713} y={911} w={129} pinned o={4} />
        <Box x={842} y={876} w={233} pinned o={5}>
          Send Tickets
        </Box>
        <Line x={1075} y={912} w={173} pinned o={6} />
        <Box x={1248} y={876} w={236} pinned o={7}>
          Check status
        </Box>
      </>
    ),
  },
  {
    label: "Post-launch care",
    step: 4,
    el: () => (
      <>
        <Kicker>POST-LAUNCH CARE</Kicker>
        <Title w={1668}>
          HELP CENTER COMPLAINTS
          <br />
          REDUCED BY <CountUp to={50} />%
        </Title>
        <Text x={40} y={389} w={1346} lh={1} o={2}>
          Analysis on PostHog shows the flow worked and the complaints on our help center about manual transfers
          reduced significantly by 50%
        </Text>
      </>
    ),
  },
  {
    label: "What I learned",
    step: 5,
    el: () => (
      <>
        <Kicker>WHAT I LEARNED</Kicker>
        <Title w={1544}>
          THE BEST UX HITS A
          <br />
          SWEET SPOT
        </Title>
        <Three
          o={2}
          items={[
            "I thought giving the users full autonomy was the obvious choice, but this proved me wrong",
            "I had to understand that real users rarely match the ideal user",
            "In a ticketing system, just the right amount of feedback and friction communicates trust and security",
          ]}
        />
      </>
    ),
  },
  {
    label: "Thank you",
    el: () => (
      <>
        <Big x={31} y={20} weight={500} o={0}>
          MANUAL TRANSFER
        </Big>
        <Para x={117} y={219} o={2} />
        <Big x={425} y={200} w={1460} weight={600} italic o={1}>
          MADE BETTER
        </Big>
        <Para x={235} y={383} o={3} />
        <Para x={251} y={399} o={4} />
        <Big x={31} y={873} weight={600} o={5}>
          THANK YOU
        </Big>
      </>
    ),
  },
];

SLIDES.forEach((sl, i) => {
  const last = SECTIONS[SECTIONS.length - 1];
  if (last && sl.group !== undefined && SLIDES[last.first].group === sl.group) last.count++;
  else SECTIONS.push({ first: i, count: 1 });
  sectionOf[i] = SECTIONS.length - 1;
});

/**
 * Shows slide `index`, keeping the previous one on screen just long enough to fade out under it.
 * Slides of one `group` stay mounted and only change `phase`. The progress bar along the bottom
 * (Figma 580:3168, made smaller) fills over the length of the whole presentation (a stepped slide
 * counts once, its steps filling its share) and names the step it's in; hovering it shows a preview
 * of the slide under the pointer, and a click jumps to its start. Its chevrons step.
 */
export default function CrowdVoltSlides({
  index,
  onNav,
  onJump,
}: {
  index: number;
  onNav: (d: number) => void;
  onJump: (i: number) => void;
}) {
  const [shown, setShown] = useState<{ cur: number; prev: number | null; dir: number }>({
    cur: index,
    prev: null,
    dir: 1,
  });
  const [hover, setHover] = useState<{ i: number; x: number } | null>(null);
  useEffect(() => {
    setShown((v) => {
      if (v.cur === index) return v;
      const g = SLIDES[index].group;
      const same = g !== undefined && g === SLIDES[v.cur].group;
      return { cur: index, prev: same ? null : v.cur, dir: index > v.cur ? 1 : -1 };
    });
  }, [index]);
  useEffect(() => {
    if (shown.prev === null) return;
    const t = window.setTimeout(() => setShown((v) => ({ ...v, prev: null })), 320);
    return () => window.clearTimeout(t);
  }, [shown.prev, shown.cur]);

  const cur = SLIDES[shown.cur];
  const prev = shown.prev !== null ? SLIDES[shown.prev] : null;
  const keyOf = (i: number) => SLIDES[i].group ?? `s${i}`;
  const step = cur.step;
  const N = SLIDES.length;
  const M = SECTIONS.length;
  // how far through the presentation: whole slides, and the steps within a stepped one
  const sec = SECTIONS[sectionOf[shown.cur]];
  const progress = (sectionOf[shown.cur] + (shown.cur - sec.first + 1) / sec.count) / M;
  const nav = (d: number) => (e: React.MouseEvent) => {
    e.stopPropagation();
    onNav(d);
  };
  // which slide a point on the bar stands for
  const at = (e: React.PointerEvent | React.MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 0.9999);
    return { i: SECTIONS[Math.floor(f * M)].first, x: e.clientX };
  };
  const hovered = hover ? SLIDES[hover.i] : null;

  return (
    <div className={st.root} style={{ "--dir": shown.dir } as CSS}>
      {prev && shown.prev !== null && (
        <div key={`p${keyOf(shown.prev)}`} className={`${st.stage} ${st.out}`} aria-hidden="true">
          {prev.el({ phase: prev.phase ?? 0 })}
        </div>
      )}
      <div key={`c${keyOf(shown.cur)}`} className={`${st.stage} ${st.in}`}>
        {cur.el({ phase: cur.phase ?? 0 })}
      </div>
      <div className={st.progress} data-on={step !== undefined}>
        <button type="button" className={`${st.chev} ${st.chevLeft}`} onClick={nav(-1)} aria-label="Previous slide">
          <img src="/casestudy/crowdvolt/chevron.svg" alt="" />
        </button>
        <div
          className={st.bar}
          role="slider"
          tabIndex={-1}
          aria-label="Slides"
          aria-valuemin={1}
          aria-valuemax={N}
          aria-valuenow={shown.cur + 1}
          aria-valuetext={STEPS[step ?? 0]}
          onPointerMove={(e) => e.pointerType === "mouse" && setHover(at(e))}
          onPointerLeave={() => setHover(null)}
          onClick={(e) => {
            e.stopPropagation();
            onJump(at(e).i);
          }}
        >
          <span className={st.fill} style={{ transform: `scaleX(${progress})` }} />
          <span key={step} className={st.barLabel}>
            {STEPS[step ?? 0]}
          </span>
        </div>
        <button type="button" className={`${st.chev} ${st.chevRight}`} onClick={nav(1)} aria-label="Next slide">
          <img src="/casestudy/crowdvolt/chevron.svg" alt="" />
        </button>
      </div>
      {/* the preview above the pointer: the slide itself, drawn at full size and scaled down */}
      {hover && hovered && (
        <div className={st.peek} style={{ "--px": `${hover.x}px` } as CSS} aria-hidden="true">
          <div className={st.peekScale}>
            <div className={st.root}>
              <div className={st.stage}>{hovered.el({ phase: hovered.phase ?? 0 })}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
