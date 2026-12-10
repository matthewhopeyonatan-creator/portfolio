"use client";

/* eslint-disable @next/next/no-img-element */
import { Fragment, useEffect, useState } from "react";
import TicketmasterPhones from "./TicketmasterPhones";
import st from "./CrowdVoltSlides.module.css";

/**
 * The CrowdVolt case study for /casestudy, built from the portfolio deck (Figma Slides
 * r3rMWYUcp2aXOS6PhlEjSD, slides 4–21) as real elements — type, boxes, lines, the logo cluster, the
 * the CrowdVolt phone screens (TicketmasterPhones, already rebuilt in code).
 *
 * Every slide is laid out in the deck's own coordinates (1920 × 1080, content from x/y 40) on a
 * stage that keeps a fixed 40px margin to the window and scales everything inside by --s
 * (1 deck px). Elements rise in one after another (--d = their order); lines and connectors wipe
 * on in reading order; the outgoing slide fades away quicker than the new one arrives. Direction
 * (--dir) flips the rise when going back.
 */

type Screens = React.ComponentProps<typeof TicketmasterPhones>["screens"];
type CSS = React.CSSProperties & Record<`--${string}`, string | number>;

const d = (n: number): CSS => ({ "--d": n });

/** shared by the Figma-revised slides: 1 px of the 1728 × 1117 frame (--k), centred on the window */
const fk = (n: number) => `calc(${n} * var(--k))`;
/** frame position for the Figma-revised slides. Across, positions use --kw (the frame's px over the
    full width), so a composition always spreads out to the 40px side margins; down, positions and
    every size use --k (the same, also held to the room above the progress bar), centred between
    the 40px top margin and 24px above the bar with the frame's `ref` y (its centre, 558.5, unless a
    slide says otherwise) on that centre — on a short window things get smaller, not narrower */
const kw = (n: number) => `calc(${n} * var(--kw))`;
const mid = (x: number, y: number, w?: number, h?: number, ref?: number): CSS => ({
  left: kw(x - 40),
  top:
    ref !== undefined
      ? `calc((var(--H) - 55 * var(--kw) - 24px) / 2 + ${fk(y - ref)})`
      : `calc((var(--H) - 55 * var(--kw) - 24px) / 2 + (${y} - var(--ref, 558.5)) * var(--k))`,
  ...(w !== undefined ? { width: kw(w) } : {}),
  ...(h !== undefined ? { height: fk(h) } : {}),
});

/** an app icon from the deck (rounded square, Figma's 31.245 corner) */
function App({ src, alt, x, y, size, o, inline, drop = 0 }: { src: string; alt: string; x?: number; y?: number; size: number; o: number; inline?: boolean; drop?: number }) {
  const style: CSS = inline
    ? { width: fk(size), height: fk(size), marginTop: fk(drop), ...d(o), "--float": `${3.4 + o * 0.17}s` }
    : { ...mid(x!, y!), width: fk(size), height: fk(size), ...d(o), "--float": `${3.2 + o * 0.23}s` }; // square: both sides on --k
  return (
    <span className={`${st.a} ${st.logo} ${st.app} ${inline ? st.appInline : ""}`} style={style}>
      <img src={`/casestudy/crowdvolt/${src}.webp`} alt={alt} draggable={false} />
    </span>
  );
}

/** Figma 580:3142 — "CrowdVolt is a secondary ticket marketplace", the other ticket apps around it */
function MarketSlide() {
  return (
    <div className={st.cover} style={{ "--ref": 547 } as CSS}>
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
        <p className={`${st.centreLine} ${st.reveal}`} style={mid(40, 476, 1648, undefined, 525)}>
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

/** a flow box on the frame's units (border 2, Regular 32, −0.02em) */
function NBox({ children, x, y, w, red, o }: { children: React.ReactNode; x: number; y: number; w: number; red?: boolean; o: number }) {
  return (
    <div className={`${st.a} ${st.nBox} ${red ? st.redBox : ""}`} style={{ ...mid(x, y, w, 70), ...d(o) }}>
      {children}
    </div>
  );
}
/** a connector in its own frame box, drawn on with a wipe */
function NPath({ x, y, w, h, path, o, red }: { x: number; y: number; w: number; h: number; path: string; o: number; red?: boolean }) {
  return (
    <svg
      className={`${st.wipe} ${red ? st.redLine : ""}`}
      style={{ ...mid(x, y, w, h), ...d(o) }}
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={path} strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
/** slides its piece off the side it belongs to when `out` */
function Split({ side, out, lag = 0, children }: { side: -1 | 1; out: boolean; lag?: number; children: React.ReactNode }) {
  return (
    <div className={st.split} data-out={out} style={{ "--side": side, "--lag": `${lag}ms` } as CSS}>
      {children}
    </div>
  );
}

/**
 * Figma 582:3397 → 582:3428, one group over two steps. The transfer flow with CrowdVolt Inventory
 * cutting in; the next step pulls the flow apart, its pieces sliding off left and right, to show
 * "Comprehensive, efficient, reduce errors, sellable" underneath.
 */
const NEED_ROW = [
  { label: "Seller’s Wallet", x: 133, w: 248 },
  { label: "Open Ticketmaster", x: 444, w: 322 },
  { label: "Find Ticket", x: 829, w: 205 },
  { label: "Input Info", x: 1097, w: 184 },
  { label: "Buyer’s Wallet", x: 1344, w: 251 },
];
/** the outer pieces leave first, so nothing overtakes on its way out */
const lagFor = (cx: number) => Math.round((1 - Math.abs(cx - 864) / 864) * 160);
function NeedsSlide({ phase }: { phase: number }) {
  const out = phase > 0;
  return (
    <div className={st.cover}>
      {out && (
        <p className={`${st.statement} ${st.revealStatement}`} style={mid(160, 303, 1408)}>
          COMPREHENSIVE,
          <br />
          EFFICIENT,
          <br />
          REDUCE ERRORS,
          <br />
          SELLABLE
        </p>
      )}
      {NEED_ROW.map((b, i) => {
        const side = b.x + b.w / 2 < 864 ? -1 : 1;
        return (
          <Split key={b.label} side={side} out={out} lag={lagFor(b.x + b.w / 2)}>
            <NBox x={b.x} y={416} w={b.w} o={i * 2}>
              {b.label}
            </NBox>
            {i < NEED_ROW.length - 1 && (
              <NPath
                x={b.x + b.w}
                y={441}
                w={63}
                h={20}
                path={i === NEED_ROW.length - 2 ? "M0 10H63M52 2L63 10L52 18" : "M0 10H63"}
                o={i * 2 + 1}
              />
            )}
          </Split>
        );
      })}
      <Split side={-1} out={out} lag={lagFor(865)}>
        <NPath x={860} y={486} w={330} h={145} path="M330 0V66H0V145" red o={9} />
        <NBox x={697} y={631} w={337} red o={10}>
          CrowdVolt Inventory
        </NBox>
      </Split>
      <Split side={1} out={out} lag={lagFor(1248)}>
        {/* 439 wide so the arrowhead (which pokes 8 past the line) sits inside the wipe's clip */}
        <NPath x={1033} y={486} w={439} h={179.5} path="M0 179.5H431V0M423 9.5L431 0L439 9.5" red o={11} />
      </Split>
    </div>
  );
}

/**
 * Figma 582:3459 → 582:3482, one group over two steps. Operations, Design and Engineering branch from
 * one point; the next step lifts the diagram up and to the left (−204, −223) and the big sketch
 * photo comes in beside it. Each step's composition is centred above the bar on its own: the
 * diagram is laid out where 582:3482 has it and, on the first step, shifted back to the centre.
 */
function SketchSlide({ phase }: { phase: number }) {
  const label = (t: string, x: number, y: number, o: number) => (
    <p className={`${st.a} ${st.branch}`} style={{ ...mid(x - 204, y - 223), ...d(o) }}>
      {t}
    </p>
  );
  // the first step's own centre is y 586 (diagram 347–825); the second's is 514 (124–904)
  const from = { "--fx": kw(204), "--fy": fk(347 - 586 - (124 - 514)) } as CSS;
  return (
    <div className={st.cover} style={{ "--ref": 514 } as CSS}>
      <div className={st.lift} data-phase={phase} style={from}>
        <svg className={st.wipe} style={{ ...mid(362, 172, 627, 350), ...d(0) }} viewBox="0 0 627 350" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0L339.5 97.5L627 54.5M339.5 97.5L74 350" strokeWidth={1} vectorEffect="non-scaling-stroke" className={st.branchLine} />
        </svg>
        {label("Operations", 316, 347, 1)}
        {label("Design", 1253, 420, 2)}
        {label("Engineering", 420, 776, 3)}
      </div>
      {phase === 1 && (
        <img
          className={`${st.a} ${st.photo} ${st.sketch}`}
          style={{ ...mid(845, 451, 738, 453), ...d(4) }}
          src="/casestudy/crowdvolt/sketch-2.webp"
          alt="Paper sketches of the batching screens"
          draggable={false}
        />
      )}
    </div>
  );
}

/** a phone screen from the CrowdVolt flow (TicketmasterPhones), its top left on the frame's (x, y);
    `scale` = frame px per screen px (the slide's phones are drawn at Figma's own size) */
function NPhone({ screen, x, y, scale = 1, o, h }: { screen: Screens[number]; x: number; y: number; scale?: number; o: number; h?: number }) {
  return (
    <div
      className={`${st.a} ${st.phones} ${st.nPhone}`}
      style={{ ...mid(x, y), ...d(o), "--pu": `calc(${scale} * var(--k))`, ...(h ? { "--min-h": fk(h) } : {}) } as CSS}
    >
      <TicketmasterPhones screens={[screen]} still />
    </div>
  );
}

/** the white outline (1px, corner 24) that singles out part of a screen; placed from the phone it
    rings (`ax`, its frame x) so it stays on it when the phones scale on --k */
function Ring({ x, y, w, h, ax, o }: { x: number; y: number; w: number; h: number; ax: number; o: number }) {
  return <span className={st.ring} style={{ ...mid(ax, y, undefined, h), left: `calc(${kw(ax - 40)} + ${fk(x - ax)})`, width: fk(w), ...d(o) }} />;
}

/** the "Why group tickets?" sheet risen from the foot of the second iteration-1 phone, clipped to it */
function GroupSheet() {
  return (
    <div className={st.sheetClip} style={{ ...mid(887.5, 600, undefined, 388.2), width: fk(375.5) }}>
      <div className={st.sheet} style={{ "--pu": "calc(0.934 * var(--k))" } as CSS}>
        <span className={st.sheetGrab} />
        <img className={st.sheetArt} src="/casestudy/crowdvolt/group-tickets.webp" alt="" draggable={false} />
        <p className={st.sheetTitle}>Why group tickets?</p>
        <p className={st.sheetText}>
          Groups set how buyers can purchase your tickets. Smaller increments mean more flexibility, and a better
          chance of you selling the tickets.
        </p>
      </div>
    </div>
  );
}

/**
 * Figma 582:3502 → 582:4627 → 582:5179, one group over three steps: the first batching screens —
 * custom batching with its "I understand" checkbox, and the options with the "Why group tickets?"
 * sheet risen over them; then white rings pick out the options, the checkbox and the sheet; then
 * it all drops to 30% under "They're users, not employees".
 */
function Iter1Slide({ phase }: { phase: number }) {
  return (
    <div className={st.cover}>
      <div className={st.dim} data-on={phase > 1}>
        <NPhone screen="explore-6-check" x={465} y={130} scale={0.934} o={0} />
        <NPhone screen="explore-4" x={887.5} y={130} scale={0.934} o={2} />
        <GroupSheet />
        {phase > 0 && (
          <>
            <Ring x={439} y={265} w={426} h={582} ax={465} o={0} />
            <Ring x={434} y={870} w={426} h={144} ax={465} o={2} />
            <Ring x={876} y={654} w={403} h={360} ax={887.5} o={4} />
          </>
        )}
      </div>
      {phase > 1 && (
        <p className={`${st.statement} ${st.revealStatement}`} style={mid(160, 431, 1408)}>
          THEY’RE USERS,
          <br />
          NOT <span className={st.it}>EMPLOYEES</span>
        </p>
      )}
    </div>
  );
}

/** Figma 582:5726 — "The optimal user does not exist", the kinds of seller scattered under it */
const USERS: [string, number, number][] = [
  ["drunk at 1am", 241.5, 530],
  ["frustrated D-1 show", 747.5, 530],
  ["first time seller", 1285, 530],
  ["first time user", 435.5, 690],
  ["long time user", 1079, 690],
  ["veteran raver", 1478, 690],
  ["really need to sell al the tickets", 486.5, 860],
  ["selling at a show", 1254, 860],
];
function OptimalSlide() {
  return (
    <div className={st.cover} style={{ "--ref": 519 } as CSS}>
      <p className={`${st.a} ${st.statement}`} style={{ ...mid(160, 146, 1408), ...d(0) }}>
        THE OPTIMAL USER
        <br />
        DOES <span className={st.it}>NOT</span> EXIST
      </p>
      {USERS.map(([t, cx, y], i) => (
        <p key={t} className={`${st.a} ${st.userTag}`} style={{ ...mid(cx - 400, y, 800), ...d(4 + i) }}>
          {t}
        </p>
      ))}
    </div>
  );
}

/** Figma 582:6290 — the second iteration: how to sell (with its checkbox) and ticket delivery, ringed */
function Iter2Slide() {
  // with the two iteration-1 screens before them on the left (asked for): each pair at 0.85, slid
  // apart about its own middle (frame x 861.5 / 864.5) so the two sit 100 apart, centred between
  // the margins
  const pair = (dx: number, cx: number): CSS => ({
    transform: `translateX(calc(${dx} * var(--kw))) scale(0.85)`,
    transformOrigin: `calc(40px + ${cx - 40} * var(--kw)) 50%`,
  });
  return (
    <div className={st.cover} style={{ "--ref": 570 } as CSS}>
      <div className={st.cover} style={pair(-432, 861.5)}>
        <NPhone screen="explore-6-check" x={465} y={130} scale={0.934} o={0} />
        <NPhone screen="explore-4" x={887.5} y={130} scale={0.934} o={1} />
        <GroupSheet />
      </div>
      <div className={st.cover} style={pair(386.5, 864.5)}>
        {/* stretched to the length of the screen before each, tops lined up with theirs (asked for) */}
        <NPhone screen="sell-v2-check" x={424} y={130} o={4} h={858} />
        <NPhone screen="final-delivery" x={901} y={130} o={6} h={815} />
        <Ring x={413} y={446} w={426} h={406} ax={424} o={10} />
        <Ring x={412} y={873} w={426} h={109} ax={424} o={12} />
        <Ring x={891} y={439} w={426} h={308} ax={901} o={14} />
      </div>
    </div>
  );
}

/** Figma 582:7154 — conduct manual transfer → success / error → payout or transfer failed */
function OutcomeSlide() {
  return (
    <div className={st.cover}>
      <NBox x={167} y={524} w={402} o={0}>
        Conduct manual transfer
      </NBox>
      <NPath x={569} y={548} w={202} h={20} path="M0 10H202" o={1} />
      <NBox x={771} y={524} w={249} red o={3}>
        Success/Error
      </NBox>
      <NPath x={1020.5} y={497.5} w={290.5} h={133.5} path="M0 61.5H177.5M177.5 0V133.5M177.5 0H290.5M177.5 133.5H290.5" o={4} />
      <NBox x={1311} y={454} w={147} o={6}>
        Payout
      </NBox>
      <NBox x={1311} y={594} w={250} o={7}>
        Transfer failed
      </NBox>
    </div>
  );
}

/** Figma 582:7492 — what each half of the flow has to be */
function NeedsTwoSlide() {
  return (
    <div className={st.cover}>
      <NBox x={191} y={439} w={291} o={0}>
        Transfer initiation
      </NBox>
      <NPath x={482} y={464} w={352} h={20} path="M0 10H352M341 -1L352 10L341 21" o={1} />
      <p className={`${st.a} ${st.flowNote}`} style={{ ...mid(886, 447, 800), ...d(3) }}>
        Quick and easy to follow
      </p>
      <NBox x={191} y={608} w={417} o={4}>
        Feedback and completion
      </NBox>
      <NPath x={608} y={633} w={226} h={20} path="M0 10H226M215 -1L226 10L215 21" o={5} />
      <p className={`${st.a} ${st.flowNote}`} style={{ ...mid(886, 616, 800), ...d(7) }}>
        Comprehensive, directing, and reassuring
      </p>
    </div>
  );
}

/** Figma 582:7528 — the feedback center telling the seller what went wrong */
function ErrorSlide() {
  return (
    <div className={st.cover} style={{ "--ref": 541 } as CSS}>
      <NPhone screen="status-error" x={663} y={104} o={0} />
    </div>
  );
}

/** a big centred statement that moves up on the next step, a line coming in under it:
    582:7658 → 582:7795 and 582:7808 → 582:7823. Each step's composition is centred in the room
    above the bar: the title alone first (Figma y `y0`, its centre `c0`), then the title and the
    line together (`y1`, `c1`) — the title slides between the two */
function LiftSlide({ phase, y0, c0, y1, c1, title, sub }: { phase: number; y0: number; c0: number; y1: number; c1: number; title: React.ReactNode; sub: React.ReactNode }) {
  return (
    <div className={st.cover} style={{ "--ref": c1 } as CSS}>
      <div className={st.liftTitle} data-phase={phase} style={{ "--from": fk(y0 - c0 - (y1 - c1)) } as CSS}>
        <p className={`${st.a} ${st.statement}`} style={{ ...mid(160, y1, 1408), ...d(0) }}>
          {title}
        </p>
      </div>
      {phase === 1 && (
        <p className={`${st.a} ${st.centreLine} ${st.subline}`} style={{ ...mid(40, 637, 1648), ...d(6) }}>
          {sub}
        </p>
      )}
    </div>
  );
}

/** Figma 582:7836 — what I learned, three numbered columns */
const LEARNED: [number, number, string][] = [
  [39, 456.1, "I thought giving the users full autonomy was the obvious choice, but this proved me wrong"],
  [631.74, 451.34, "I had to understand that real users rarely match the ideal user"],
  [1231.14, 451.34, "In a ticketing system, just the right amount of feedback and friction communicates trust and security"],
];
const CIRCLES = [39, 631.74, 1232.09];
function LearnedSlide() {
  return (
    <div className={st.cover} style={{ "--ref": 505 } as CSS}>
      {LEARNED.map(([x, y, t], i) => (
        <Fragment key={i}>
          <span className={`${st.a} ${st.numRing}`} style={{ ...mid(CIRCLES[i], 361.9), width: fk(68.5), height: fk(68.5), ...d(i * 2) } as CSS}>
            {i + 1}
          </span>
          <p className={`${st.a} ${st.learned}`} style={{ ...mid(x, y), width: fk(472.86), ...d(i * 2 + 1) }}>
            {t}
          </p>
        </Fragment>
      ))}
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
  { label: "The needs", step: 2, group: "needs", phase: 0, el: (p) => <NeedsSlide phase={p.phase} /> },
  { label: "The needs", step: 2, group: "needs", phase: 1, el: (p) => <NeedsSlide phase={p.phase} /> },
  { label: "Get to designing", step: 3, group: "sketch", phase: 0, el: (p) => <SketchSlide phase={p.phase} /> },
  { label: "Get to designing", step: 3, group: "sketch", phase: 1, el: (p) => <SketchSlide phase={p.phase} /> },
  ...[0, 1, 2].map((phase): Slide => ({ label: "Iteration 1", step: 3, group: "iter1", phase, el: (p) => <Iter1Slide phase={p.phase} /> })),
  { label: "The optimal user", step: 3, el: () => <OptimalSlide /> },
  { label: "Iteration 2", step: 3, el: () => <Iter2Slide /> },
  { label: "Success or error", step: 3, el: () => <OutcomeSlide /> },
  { label: "Feedback", step: 3, el: () => <NeedsTwoSlide /> },
  { label: "Transfer error", step: 3, el: () => <ErrorSlide /> },
  ...[0, 1].map((phase): Slide => ({
    label: "Designed in Figma",
    step: 4,
    group: "figma",
    phase,
    el: (p) => <LiftSlide phase={p.phase} y0={394} c0={522} y1={303} c1={502} title={<>DESIGNED IN FIGMA,<br />LAUNCHED IN CODE</>} sub={<>Building the front-end code enabled this new feature<br />to launch within the day of hand-off</>} />,
  })),
  ...[0, 1].map((phase): Slide => ({
    label: "We watched",
    step: 4,
    group: "watched",
    phase,
    el: (p) => <LiftSlide phase={p.phase} y0={431} c0={559} y1={303} c1={502} title={<>WE WATCHED,<br />AND ANALYZED</>} sub={<>Post launch analysis on PostHog and communication with the operations teams.<br />Help center complaints regarding this flow reduced by 50%</>} />,
  })),
  { label: "What I learned", step: 5, el: () => <LearnedSlide /> },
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
