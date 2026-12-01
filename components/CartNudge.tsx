"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { useCart } from "@/components/cart/CartContext";
import styles from "./CartNudge.module.css";

/**
 * Under each shelf. With something in the cart: "There's a souvenir waiting for you in [eyes] your
 * cart" — over the band the mouse pointer becomes the navbar's cart, and a click anywhere opens the
 * cart. With the cart empty: "Add something to [eyes] your cart for a souvenir" — the pointer becomes
 * an up arrowhead and a click anywhere glides up to the projects (opening the product design tab).
 * Either way the little square's eyes follow the pointer, and "your cart" is the real control for
 * the keyboard, with the navbar's hover underline.
 */

const VW = 36; // the tomato's drawing: an oval 36 × 30, its sprout drawn above it (outside the box)
const VH = 30;
const REACH = 4.2; // how far the eyes can look, in drawing units
const TAU = 60; // ms — the eyes ease after the cart

export default function CartNudge() {
  const { open, count } = useCart();
  const empty = count === 0;
  const linkRef = useRef<HTMLAnchorElement>(null);
  const bandRef = useRef<HTMLParagraphElement>(null);
  const faceRef = useRef<SVGSVGElement>(null);
  const eyesRef = useRef<SVGGElement>(null);
  const curRef = useRef<HTMLSpanElement>(null);
  const look = useRef({ tx: 0, ty: 0, x: 0, y: 0 });
  const raf = useRef(0);

  const tick = () => {
    if (raf.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const l = look.current;
      const f = reduce ? 1 : 1 - Math.exp(-dt / TAU);
      l.x += (l.tx - l.x) * f;
      l.y += (l.ty - l.y) * f;
      if (Math.abs(l.tx - l.x) < 0.01 && Math.abs(l.ty - l.y) < 0.01) {
        l.x = l.tx;
        l.y = l.ty;
      }
      eyesRef.current?.setAttribute("transform", `translate(${l.x.toFixed(2)} ${l.y.toFixed(2)})`);
      if (l.x === l.tx && l.y === l.ty) {
        raf.current = 0;
        return;
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // the eyes look toward a point on the page: further away, the more they turn, up to REACH
  const lookAt = (px: number, py: number) => {
    const face = faceRef.current;
    if (!face) return;
    const r = face.getBoundingClientRect();
    const dx = px - (r.left + r.width / 2);
    const dy = py - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy) || 1;
    const pull = Math.min(d / 160, 1) * REACH;
    look.current.tx = (dx / d) * pull;
    look.current.ty = (dy / d) * pull;
    tick();
  };

  const move = (e: PointerEvent) => {
    lookAt(e.clientX, e.clientY);
    const band = bandRef.current;
    const cur = curRef.current;
    if (e.pointerType !== "mouse" || !band || !cur) return;
    const b = band.getBoundingClientRect();
    cur.style.transform = `translate(${e.clientX - b.left}px, ${e.clientY - b.top}px)`;
    cur.dataset.on = "";
  };

  const leave = () => {
    if (curRef.current) delete curRef.current.dataset.on;
    look.current.tx = 0;
    look.current.ty = 0;
    tick();
  };

  const press = (e: React.MouseEvent) => {
    faceRef.current?.animate([{ scale: 1 }, { scale: 0.9, offset: 0.3 }, { scale: 1 }], {
      duration: 420,
      easing: "cubic-bezier(0.3, 1.6, 0.5, 1)", // --ease-pop
    });
    if (!empty) {
      open();
      return;
    }
    // empty cart: up to the projects. The link's own click glides there (SmoothScroll); a click
    // elsewhere in the band is passed on to it
    window.dispatchEvent(new CustomEvent("shelf:open", { detail: "product" }));
    if (!linkRef.current?.contains(e.target as Node)) linkRef.current?.click();
  };

  return (
    <p
      ref={bandRef}
      className={styles.nudge}
      data-reveal="up"
      onPointerMove={move}
      onPointerEnter={move}
      onPointerLeave={leave}
      onClick={press}
    >
      {empty ? "Add something to" : "There’s a souvenir waiting for you in"}{" "}
      <svg
        ref={faceRef}
        className={styles.face}
        viewBox={`0 0 ${VW} ${VH}`}
        aria-hidden
      >
        {/* a little tomato: the oval body with its calyx and stem on top */}
        <ellipse className={styles.square} cx={VW / 2} cy={VH / 2} rx={VW / 2 - 0.5} ry={VH / 2 - 0.5} />
        {/* the calyx, solid ink like the eyes: a five-pointed star of sepals sitting on the top
            with a short stem standing up out of it */}
        <rect className={styles.eye} x="16.7" y="-6.5" width="2.6" height="8.5" rx="1" />
        <path className={styles.eye} d="M9.82 0.34 L18.00 -0.40 L26.18 0.34 L20.56 3.45 L23.67 7.43 L19.04 5.38 L17.46 9.18 L16.76 5.28 L12.33 7.43 L15.44 3.45 Z" strokeLinejoin="round" />
        <g ref={eyesRef}>
          <ellipse className={styles.eye} cx="14.1" cy="15" rx="2.6" ry="4.15" />
          <ellipse className={styles.eye} cx="21.9" cy="15" rx="2.6" ry="4.15" />
        </g>
      </svg>{" "}
      {/* its click (mouse or keyboard) bubbles up to the band, which does the rest */}
      {empty ? (
        <>
          <a ref={linkRef} href="#seasonal-picks" className={styles.cart}>
            your cart
          </a>{" "}
          for a souvenir
        </>
      ) : (
        <button type="button" className={styles.cart}>
          your cart
        </button>
      )}
      <span ref={curRef} className={styles.cursor} data-kind={empty ? "up" : "cart"} aria-hidden />
    </p>
  );
}
