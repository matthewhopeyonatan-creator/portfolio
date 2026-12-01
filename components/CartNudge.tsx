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

// the tomato's drawing: Matthew's hand-drawn body (Figma 561:737) and calyx (561:740), in the body's
// own 165 × 132 export box; the calyx is drawn above it, outside the box
const VW = 165;
const VH = 132;
const REACH = 19; // how far the eyes can look, in drawing units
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
        {/* a little hand-drawn tomato: the body (its outline open at the top) and the calyx with its
            curled stem, placed as in Figma */}
        <path className={styles.square} d="M60.5052 3.23296C59.3256 3.30803 55.4378 3.97024 48.6755 5.71968C41.339 7.61768 35.3134 11.6896 29.0727 16.1587C25.2931 18.8653 20.8351 23.2123 16.8499 27.3769C9.29383 35.2734 5.43302 41.2094 3.83842 44.1431C2.31803 46.9403 1.72292 50.0842 1.30956 55.0809C0.586145 63.8257 1.28176 71.3238 1.85795 75.3039C3.03775 83.4535 8.0182 91.5867 14.6346 100.452C16.7361 103.268 20.1332 106.163 24.6114 109.541C29.0897 112.918 34.8095 116.473 40.5719 119.47C51.7314 125.275 59.662 127.725 66.9368 128.901C72.288 129.767 81.1295 130.322 87.1594 130.619C96.1603 131.062 102.115 129.978 107.769 128.778C118.311 126.542 126.329 121.434 133.207 115.64C136.387 112.961 140.643 107.36 145.414 100.783C150.186 94.2061 154.995 86.454 157.786 81.7922C161.332 75.8688 162.249 73.1487 162.982 70.1604C163.912 66.3728 163.75 58.6001 163.295 48.6145C162.939 40.7861 161.046 36.1821 159.811 33.6713C158.563 31.133 152.337 24.3562 143.933 15.1599C139.609 10.4275 136.445 8.8948 130.129 6.60233C125.439 4.89977 117.551 2.62387 110.831 1.00024" />
        <path className={`${styles.square} ${styles.leaf}`} transform="translate(27.47 -42.15)" d="M44.6061 33.6761C44.5702 33.6761 35.901 33.6761 18.4121 34.0002C11.6165 34.1261 8.27928 35.7864 5.29051 37.7457C3.8023 38.7214 2.23459 40.6295 1.03435 42.5057C0.458303 43.4061 7.18213 43.7773 17.1388 43.6837C26.3474 43.597 31.5406 43.428 32.7156 44.2061C35.1615 45.8261 34.258 56.8178 34.9466 64.2634C35.0381 65.2521 35.4883 66.1389 35.901 66.6032C36.3137 67.0674 36.8229 67.0575 37.3046 66.7477C38.3986 66.044 42.4866 57.7235 48.4595 46.1726C50.5782 42.0754 51.0244 41.6545 51.502 41.404C51.9796 41.1534 52.521 41.1101 53.1182 41.3056C54.4354 41.7368 59.5411 46.8145 66.9806 53.9261C70.8423 57.6175 72.7817 58.4978 73.8917 58.9569C74.8774 59.3645 75.9377 59.3962 76.8006 59.0585C78.9958 58.1992 76.1966 48.3528 74.0421 37.9126C73.7363 36.4306 74.9533 36.1212 80.9998 35.6021C87.0464 35.0831 98.2271 34.332 103.954 33.6762C109.681 33.0203 109.616 32.4826 109.284 32.0556C108.563 31.1253 106.916 30.7582 102.013 29.8685C97.9578 29.1327 90.6497 28.2518 84.7935 27.7505C78.9374 27.2492 74.7361 27.2646 70.2304 27.7465C60.9843 28.7355 55.4973 30.2923 54.2313 30.2136C53.0348 30.1393 52.4714 23.266 51.6111 14.4065C50.8448 6.51526 36.5265 4.85861 35.901 2.82422C34.9051 -0.414425 32.6556 1.5486 31.6502 2.02307C30.5752 2.53038 26.077 10.5584 31.2485 11.1758C45.0564 12.8242 44.1416 21.0161 44.6659 27.7398C44.869 30.1904 44.9445 30.6892 45.0564 31.2994C45.1683 31.9096 45.3144 32.6162 45.5886 33.6986" />
        <g ref={eyesRef}>
          <ellipse className={styles.eye} cx="65" cy="72" rx="11.5" ry="18.5" />
          <ellipse className={styles.eye} cx="100" cy="72" rx="11.5" ry="18.5" />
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
