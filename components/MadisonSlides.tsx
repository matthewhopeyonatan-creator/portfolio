"use client";

import st from "./MadisonSlides.module.css";

type CSS = React.CSSProperties & Record<`--${string}`, string | number>;

/**
 * The 25Madison case study in the interview presenter (/casestudy#25madison). So far its first
 * slide, Figma 592:7859: "KAI — Branding for non designers", "Internal Tools @ 25madison", over
 * a sunrise — three blurred circles (Figma's layer blur 515) centred on the frame's bottom edge
 * that rise up from below the window when the slide opens. The text sits on the deck's 40px
 * margins: the bottom row on the bottom margin, the left line on the left one, the right line on
 * the right one.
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

export default function MadisonSlides({ active }: { active: boolean }) {
  return (
    <div className={st.root} data-on={active}>
      {/* remounted each time the slide opens, so the sun rises again */}
      {active && (
        <div className={st.slide}>
          <div className={st.sun} aria-hidden="true">
            {SUN.map((o, i) => (
              <span
                key={i}
                className={st.disc}
                style={{ "--cx": o.cx, "--dy": o.dy, "--w": o.w, "--h": o.h, "--b": o.b, background: o.c } as CSS}
              />
            ))}
          </div>
          <div className={st.text}>
            <div className={st.left}>
              <p className={st.name}>KAI</p>
              <p className={st.line}>Branding for non designers</p>
            </div>
            <p className={st.line}>Internal Tools @ 25madison</p>
          </div>
        </div>
      )}
    </div>
  );
}
