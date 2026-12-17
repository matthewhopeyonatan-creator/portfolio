"use client";

/**
 * /storage — an endless canvas of work (after davidebaratta.com/archive, which is PixiJS + GSAP).
 *
 * It plays by itself once the work has loaded: the pieces deal onto a stack in the middle, fast and
 * at full strength, each landing a little off true; then the stack bursts out over a loose,
 * overlapping grid. From there the canvas goes on forever in every direction — drag (with a throw
 * that glides to a stop), or scroll / trackpad either way. Pieces that leave one edge come back on
 * the other, and each moves at a speed tied to its size, so the bigger ones feel nearer. While the
 * pointer is held down a lens bulges the whole canvas around it. Click a piece to bring it to the
 * middle, as big as the window allows, the rest fading back; click it, the background or Esc to
 * put it back. Videos play on the canvas, muted and looping.
 *
 * No vertical page scroll here: the page is locked to the window and Lenis is paused. PixiJS and
 * GSAP are loaded only on this page (dynamic imports). The canvas is transparent, so the shop's
 * page colour (and dark mode) shows through.
 */

import { useEffect, useRef, useState } from "react";
import { storageItems } from "@/data/site";
import styles from "./StorageCanvas.module.css";

export default function StorageCanvas() {
  const host = useRef<HTMLDivElement>(null);
  const dummy = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [started, setStarted] = useState(false);

  // the page doesn't scroll: lock it to the window and pause Lenis while we're here
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("storage-locked");
    window.dispatchEvent(new CustomEvent("scroll-lock", { detail: true }));
    window.scrollTo(0, 0);
    return () => {
      html.classList.remove("storage-locked");
      window.dispatchEvent(new CustomEvent("scroll-lock", { detail: false }));
    };
  }, []);

  useEffect(() => {
    let dead = false;
    let cleanup = () => {};
    const videos: HTMLVideoElement[] = [];

    (async () => {
      const [PIXI, { BulgePinchFilter }, { gsap }, { Draggable }, { InertiaPlugin }, { CustomEase }] = await Promise.all([
        import("pixi.js"),
        import("pixi-filters"),
        import("gsap"),
        import("gsap/Draggable"),
        import("gsap/InertiaPlugin"),
        import("gsap/CustomEase"),
      ]);
      if (dead || !host.current) return;
      gsap.registerPlugin(Draggable, InertiaPlugin, CustomEase);
      // the shop's own curve for things moving on screen (--ease-in-out)
      const inOut = CustomEase.create("storageInOut", "0.77,0,0.175,1");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const app = new PIXI.Application();
      await app.init({
        resizeTo: host.current,
        antialias: true,
        backgroundAlpha: 0,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio, 2),
      });
      if (dead) {
        app.destroy(true, { children: true });
        return;
      }
      host.current.appendChild(app.canvas);

      // load every piece (videos as muted, looping video textures)
      let loaded = 0;
      const done = () => setProgress(Math.round((++loaded / storageItems.length) * 100));
      const loadVideo = (src: string) =>
        new Promise<InstanceType<typeof PIXI.Texture>>((resolve, reject) => {
          const v = document.createElement("video");
          Object.assign(v, { src, muted: true, loop: true, playsInline: true, autoplay: true, preload: "auto", crossOrigin: "anonymous" });
          v.setAttribute("playsinline", "");
          videos.push(v);
          v.addEventListener(
            "loadeddata",
            () => {
              v.play().catch(() => {});
              resolve(PIXI.Texture.from(v));
            },
            { once: true },
          );
          v.addEventListener("error", reject, { once: true });
          v.load();
        });
      const textures = await Promise.all(
        storageItems.map((it) =>
          (it.video ? loadVideo(it.video).catch(() => PIXI.Assets.load(it.src)) : PIXI.Assets.load(it.src)).then((t) => {
            done();
            return t;
          }),
        ),
      );
      if (dead) {
        app.destroy(true, { children: true });
        return;
      }

      const W = () => app.screen.width;
      const H = () => app.screen.height;
      const small = () => W() < 768;

      // backdrop: catches clicks between the pieces (closes an open one)
      const backdrop = new PIXI.Graphics();
      backdrop.eventMode = "static";
      app.stage.addChild(backdrop);

      // everything sits in one container so the lens bends it all together
      const world = new PIXI.Container();
      world.sortableChildren = true;
      app.stage.addChild(world);
      const lens = new BulgePinchFilter({ radius: 1, strength: 0, center: { x: 0.5, y: 0.5 } });
      world.filters = reduce ? [] : [lens];

      // enough pieces to fill the space either side of the window: the set twice while it's small
      const COPIES = storageItems.length < 30 ? 2 : 1;
      type Card = InstanceType<typeof PIXI.Sprite> & {
        data: { size: number; speed: number; home: { x: number; y: number }; base: number; z: number };
      };
      const cards: Card[] = [];
      for (let c = 0; c < COPIES; c++) {
        textures.forEach((tex) => {
          const s = new PIXI.Sprite(tex) as Card;
          s.anchor.set(0.5);
          s.eventMode = "static";
          s.cursor = "pointer";
          const size = gsap.utils.random(0.8, 1.25, 0.01);
          s.data = { size, speed: 0.6 + 0.4 * size, home: { x: 0, y: 0 }, base: 0, z: 0 };
          s.visible = false;
          world.addChild(s);
          cards.push(s);
        });
      }
      // shuffle so copies of the same piece don't sit together; layer them at random so overlaps vary
      for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
      }
      cards.forEach((s) => (s.data.z = Math.floor(Math.random() * 100)));

      // where the canvas has been moved to: drag (with its throw) + wheel, eased
      const move = { x: 0, y: 0 };
      const wheel = { x: 0, y: 0, tx: 0, ty: 0 };
      let live = false; // after the burst, positions follow the canvas
      let openCard: Card | null = null;
      const settling = new Set<Card>(); // pieces easing back to their place after being closed

      // sizes: the long side of a piece is ~min(340, 58% of the window's width), −20% / +25%
      const sizeCards = () => {
        const longSide = Math.min(340, W() * 0.58);
        cards.forEach((s) => {
          s.data.base = (longSide * s.data.size) / Math.max(s.texture.width, s.texture.height);
          if (s !== openCard) s.scale.set(s.data.base);
        });
      };

      // the field the pieces wrap around in, centred on the window: as many windows as it takes to
      // hold ~10 pieces each (at least two windows wide and tall); a loose grid (alternate rows offset
      // half a cell) with a wide jitter, so pieces overlap their neighbours
      const span = Math.max(2, Math.sqrt(cards.length / 10));
      const field = () => ({ x0: (0.5 - span / 2) * W(), y0: (0.5 - span / 2) * H(), w: span * W(), h: span * H() });
      const layout = () => {
        const f = field();
        const cols = Math.ceil(Math.sqrt(cards.length * (f.w / f.h)));
        const rows = Math.ceil(cards.length / cols);
        const cw = f.w / cols;
        const ch = f.h / rows;
        cards.forEach((s, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          s.data.home = {
            x: f.x0 + (c + 0.5) * cw + gsap.utils.random(-0.38, 0.38) * cw + (r % 2 ? cw / 2 : 0),
            y: f.y0 + (r + 0.5) * ch + gsap.utils.random(-0.38, 0.38) * ch,
          };
        });
      };
      const sizeBackdrop = () => {
        backdrop.clear().rect(0, 0, W(), H()).fill({ color: 0xffffff, alpha: 0.001 });
        world.filterArea = new PIXI.Rectangle(-0.25 * W(), -0.25 * H(), 1.5 * W(), 1.5 * H());
        lens.radius = Math.max(W(), H()) * 1.5;
      };
      sizeCards();
      layout();
      sizeBackdrop();

      const spot = (s: Card) => {
        const f = field();
        return {
          x: gsap.utils.wrap(f.x0, f.x0 + f.w, s.data.home.x + (move.x + wheel.x) * s.data.speed),
          y: gsap.utils.wrap(f.y0, f.y0 + f.h, s.data.home.y + (move.y + wheel.y) * s.data.speed),
        };
      };
      const place = () => {
        for (const s of cards) {
          if (s === openCard || settling.has(s)) continue;
          const p = spot(s);
          s.position.set(p.x, p.y);
        }
      };
      const tick = () => {
        wheel.x += (wheel.tx - wheel.x) * 0.12;
        wheel.y += (wheel.ty - wheel.y) * 0.12;
        if (live) place();
      };
      app.ticker.add(tick);

      const drag = Draggable.create(dummy.current!, {
        trigger: app.canvas,
        inertia: true,
        allowContextMenu: true,
        onDrag() {
          move.x = this.x;
          move.y = this.y;
        },
        onThrowUpdate() {
          move.x = this.x;
          move.y = this.y;
        },
      })[0];
      drag.disable();

      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        if (!live || openCard) return;
        const k = e.deltaMode === 1 ? 32 : 1; // lines → px
        const sideways = e.shiftKey && !e.deltaX; // shift + wheel scrolls across
        wheel.tx -= (sideways ? e.deltaY : e.deltaX) * k;
        if (!sideways) wheel.ty -= e.deltaY * k;
      };
      app.canvas.addEventListener("wheel", onWheel, { passive: false });

      // the lens: bulges around the pointer while it's held down
      const toLens = (x: number, y: number) => {
        const a = world.filterArea!;
        lens.center = { x: (x - a.x) / a.width, y: (y - a.y) / a.height };
      };
      const onDown = (e: PointerEvent) => {
        if (reduce || !live || openCard) return;
        const r = app.canvas.getBoundingClientRect();
        toLens(e.clientX - r.left, e.clientY - r.top);
        gsap.to(lens, { strength: 0.25, duration: 0.4, delay: 0.1, ease: "power2.out", overwrite: true });
      };
      const onMove = (e: PointerEvent) => {
        if (reduce) return;
        const r = app.canvas.getBoundingClientRect();
        toLens(e.clientX - r.left, e.clientY - r.top);
      };
      const onUp = () => gsap.to(lens, { strength: 0, duration: 0.5, ease: "power2.out", overwrite: true });
      app.canvas.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);

      // open / close a piece: one movement on the shop's in-out curve — it grows as it travels to
      // the middle (as big as the window allows under the navbar, on the side margins), the rest
      // fading back in step; closing mirrors it, a little quicker, landing where the canvas has it
      const header = () => (document.querySelector("header") as HTMLElement | null)?.offsetHeight ?? 64;
      const room = () => (small() ? 20 : 40);
      const bigScale = (s: Card) =>
        Math.min((W() - room() * 2) / s.texture.width, (H() - header() - room() * 2) / s.texture.height);
      const middleY = () => header() + (H() - header()) / 2;
      const OPEN = reduce ? 0.3 : 0.8;
      const CLOSE = reduce ? 0.25 : 0.65;
      const close = (s: Card) => {
        if (openCard === s) openCard = null;
        settling.add(s);
        const to = spot(s);
        gsap.to(s.scale, { x: s.data.base, y: s.data.base, duration: CLOSE, ease: inOut, overwrite: true });
        gsap.to(s, {
          x: to.x,
          y: to.y,
          duration: CLOSE,
          ease: inOut,
          overwrite: true,
          onComplete: () => {
            settling.delete(s);
            s.zIndex = s.data.z;
          },
        });
        gsap.to(
          cards.filter((c) => c !== s),
          { alpha: 1, duration: CLOSE, ease: inOut, overwrite: true },
        );
        drag.enable();
      };
      const open = (s: Card) => {
        if (openCard) close(openCard);
        settling.delete(s);
        openCard = s;
        drag.disable();
        s.zIndex = 1000;
        const k = bigScale(s);
        gsap.to(s.scale, { x: k, y: k, duration: OPEN, ease: inOut, overwrite: true });
        gsap.to(s, { x: W() / 2, y: middleY(), alpha: 1, duration: OPEN, ease: inOut, overwrite: true });
        gsap.to(
          cards.filter((c) => c !== s),
          { alpha: 0.2, duration: OPEN, ease: inOut, overwrite: true },
        );
      };

      // a click is a press and release on the same piece without moving more than a few px
      let press: { card: Card | null; x: number; y: number } | null = null;
      cards.forEach((s) => {
        s.on("pointerdown", (e) => {
          press = { card: s, x: e.global.x, y: e.global.y };
        });
        s.on("pointerup", (e) => {
          if (!live || !press || press.card !== s) return;
          if (Math.hypot(e.global.x - press.x, e.global.y - press.y) > 6) return;
          press = null;
          if (openCard === s) close(s);
          else open(s);
        });
      });
      backdrop.on("pointerdown", (e) => {
        press = { card: null, x: e.global.x, y: e.global.y };
      });
      backdrop.on("pointerup", (e) => {
        if (openCard && press && !press.card && Math.hypot(e.global.x - press.x, e.global.y - press.y) <= 6) close(openCard);
        press = null;
      });
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape" && openCard) close(openCard);
      };
      window.addEventListener("keydown", onKey);

      const onResize = () => {
        const prev = field();
        requestAnimationFrame(() => {
          const f = field();
          cards.forEach((s) => {
            s.data.home = {
              x: f.x0 + ((s.data.home.x - prev.x0) / prev.w) * f.w,
              y: f.y0 + ((s.data.home.y - prev.y0) / prev.h) * f.h,
            };
          });
          sizeCards();
          sizeBackdrop();
          if (openCard) {
            openCard.scale.set(bigScale(openCard));
            openCard.position.set(W() / 2, middleY());
          }
        });
      };
      window.addEventListener("resize", onResize);

      // the intro, straight away: deal onto a stack in the middle at full strength, then burst out
      setStarted(true);
      const cx = W() / 2;
      const cy = H() / 2;
      if (reduce) {
        cards.forEach((s) => {
          s.alpha = 0;
          s.visible = true;
          s.zIndex = s.data.z;
        });
        live = true;
        place();
        gsap.to(cards, { alpha: 1, duration: 0.6, stagger: 0.01 });
        drag.enable();
      } else {
        const tl = gsap.timeline();
        const DEAL = 0.04;
        cards.forEach((s, i) => {
          const sideways = Math.random() < 0.5;
          const nudge = gsap.utils.random([-40, 40]);
          s.zIndex = i;
          tl.call(
            () => {
              s.position.set(cx + (sideways ? nudge : 0), cy + (sideways ? 0 : nudge));
              s.visible = true;
            },
            undefined,
            i * DEAL,
          );
          tl.to(s, { x: cx, y: cy, duration: 0.35, ease: "power2.out" }, i * DEAL);
        });
        // the burst: every piece flies out to its spot together, staggered a hair
        const burst = cards.length * DEAL + 0.3;
        cards.forEach((s, i) => {
          tl.to(s, { x: s.data.home.x, y: s.data.home.y, duration: 1.1, ease: "expo.out" }, burst + i * 0.01);
        });
        tl.call(() => cards.forEach((s) => (s.zIndex = s.data.z)), undefined, burst + 0.15);
        tl.call(() => {
          live = true;
          drag.enable();
        });
      }

      cleanup = () => {
        app.canvas.removeEventListener("wheel", onWheel);
        app.canvas.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("resize", onResize);
        drag.kill();
        gsap.killTweensOf(cards);
        app.destroy(true, { children: true });
      };
    })();

    return () => {
      dead = true;
      cleanup();
      videos.forEach((v) => {
        v.pause();
        v.removeAttribute("src");
        v.load();
      });
    };
  }, []);

  return (
    <div className={styles.stage} data-lenis-prevent>
      <div ref={host} className={styles.canvas} aria-label="Storage: drag around to look through the work" />
      <div ref={dummy} className={styles.dummy} aria-hidden />
      {!started && (
        <p className={styles.loading} aria-live="polite">
          {progress}%
        </p>
      )}
    </div>
  );
}
