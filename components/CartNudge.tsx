"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { useCart } from "@/components/cart/CartContext";
import styles from "./CartNudge.module.css";

/**
 * Under the project trays: "There's a souvenir waiting for you in [eyes] your cart". The whole
 * band is the cart's: over it the mouse pointer becomes the navbar's cart (drawn in the ink, so it
 * follows the theme), the little square's eyes follow it, and a click anywhere in the band opens
 * the cart. "your cart" stays a real button for the keyboard, with the navbar's hover underline.
 */

const VB = 32; // the square's drawing: 32 × 32
const REACH = 4.4; // how far the eyes can look, in drawing units
const TAU = 60; // ms — the eyes ease after the cart

export default function CartNudge() {
  const { open } = useCart();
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

  const press = () => {
    faceRef.current?.animate([{ scale: 1 }, { scale: 0.9, offset: 0.3 }, { scale: 1 }], {
      duration: 420,
      easing: "cubic-bezier(0.3, 1.6, 0.5, 1)", // --ease-pop
    });
    open();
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
      There’s a souvenir waiting for you in{" "}
      <svg
        ref={faceRef}
        className={styles.face}
        viewBox={`0 0 ${VB} ${VB}`}
        aria-hidden
      >
        {/* 4px corners: the drawing is 32 units across 1.6em (38.4px at 24px), so 4px = 3.33 units */}
        <rect className={styles.square} x="0.5" y="0.5" width={VB - 1} height={VB - 1} rx="3.33" />
        <g ref={eyesRef}>
          <ellipse className={styles.eye} cx="12.1" cy="16" rx="2.6" ry="4.15" />
          <ellipse className={styles.eye} cx="19.9" cy="16" rx="2.6" ry="4.15" />
        </g>
      </svg>{" "}
      {/* its click (mouse or keyboard) bubbles up to the band, which opens the cart */}
      <button type="button" className={styles.cart}>
        your cart
      </button>
      <span ref={curRef} className={styles.cursor} aria-hidden />
    </p>
  );
}
