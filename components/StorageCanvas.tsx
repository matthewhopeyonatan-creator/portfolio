"use client";

/**
 * /storage — an endless canvas of work (after davidebaratta.com/archive, which is PixiJS + GSAP).
 *
 * "play" sits alone in the middle. A click: the pieces deal themselves onto a stack in the middle,
 * fast, each nudged a little off true; then the stack bursts out over a loose, jittered grid.
 * From there the canvas goes on forever in every direction — drag (with a throw that glides to a
 * stop), or scroll / trackpad either way. Pieces that leave one edge come back on the other, and
 * each moves at a speed tied to its size, so the bigger ones feel nearer. While the pointer is
 * held down a lens bulges the whole canvas around it. Click a piece to bring it to the middle,
 * big, the rest faded back; click it, the background or Esc to put it back.
 *
 * No vertical page scroll here: the page is locked to the window and Lenis is paused. PixiJS and
 * GSAP are loaded only on this page (dynamic imports). The canvas is transparent, so the shop's
 * page colour (and dark mode) shows through.
 */

import { useEffect, useRef, useState } from "react";
import { storageItems } from "@/data/site";
import styles from "./StorageCanvas.module.css";

type Phase = "idle" | "loading" | "playing";

export default function StorageCanvas() {
  const host = useRef<HTMLDivElement>(null);
  const dummy = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const start = useRef<(() => void) | null>(null);
  const wantStart = useRef(false);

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

    (async () => {
      const [PIXI, { BulgePinchFilter }, { gsap }, { Draggable }, { InertiaPlugin }] = await Promise.all([
        import("pixi.js"),
        import("pixi-filters"),
        import("gsap"),
        import("gsap/Draggable"),
        import("gsap/InertiaPlugin"),
      ]);
      if (dead || !host.current) return;
      gsap.registerPlugin(Draggable, InertiaPlugin);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const app = new PIXI.Application();
      await app.init({ resizeTo: host.current, antialias: true, backgroundAlpha: 0, autoDensity: true, resolution: Math.min(window.devicePixelRatio, 2) });
      if (dead) {
        app.destroy(true, { children: true });
        return;
      }
      host.current.appendChild(app.canvas);

      // load every piece (the percentage shows only if "play" is clicked before they're in)
      let loaded = 0;
      const textures = await Promise.all(
        storageItems.map((it) =>
          PIXI.Assets.load(it.src).then((t) => {
            loaded++;
            setProgress(Math.round((loaded / storageItems.length) * 100));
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
      const backdrop = new PIXI.Graphics().rect(0, 0, 1, 1).fill({ color: 0xffffff, alpha: 0.001 });
      backdrop.eventMode = "static";
      app.stage.addChild(backdrop);

      // everything sits in one container so the lens bends it all together
      const world = new PIXI.Container();
      world.sortableChildren = true;
      app.stage.addChild(world);
      const lens = new BulgePinchFilter({ radius: 1, strength: 0, center: { x: 0.5, y: 0.5 } });
      world.filters = reduce ? [] : [lens];

      // enough copies of the set to fill the space either side of the window
      const COPIES = Math.max(3, Math.ceil(27 / storageItems.length));
      type Card = InstanceType<typeof PIXI.Sprite> & {
        data: { size: number; speed: number; home: { x: number; y: number }; openAt: { x: number; y: number }; base: number };
      };
      const cards: Card[] = [];
      for (let c = 0; c < COPIES; c++) {
        textures.forEach((tex) => {
          const s = new PIXI.Sprite(tex) as Card;
          s.anchor.set(0.5);
          s.eventMode = "static";
          s.cursor = "pointer";
          const size = gsap.utils.random(0.8, 1.2, 0.01);
          s.data = { size, speed: 0.6 + 0.4 * size, home: { x: 0, y: 0 }, openAt: { x: 0, y: 0 }, base: 0 };
          s.alpha = 0;
          world.addChild(s);
          cards.push(s);
        });
      }
      // shuffle so copies of the same piece don't sit together
      for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
      }

      // sizes: the long side of a piece is ~min(300, 50% of the window's width), ±20%
      const sizeCards = () => {
        const longSide = Math.min(300, W() * 0.5);
        cards.forEach((s) => {
          s.data.base = (longSide * s.data.size) / Math.max(s.texture.width, s.texture.height);
          s.scale.set(s.data.base);
        });
      };

      // the field the pieces wrap around in: 2.2 windows wide and tall, centred on the window
      const field = () => ({ x0: -0.6 * W(), y0: -0.6 * H(), w: 2.2 * W(), h: 2.2 * H() });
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
            x: f.x0 + (c + 0.5) * cw + gsap.utils.random(-0.2, 0.2) * cw,
            y: f.y0 + (r + 0.5) * ch + gsap.utils.random(-0.2, 0.2) * ch,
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

      // where the canvas has been moved to: drag (with its throw) + wheel, eased
      const move = { x: 0, y: 0 };
      const wheel = { x: 0, y: 0, tx: 0, ty: 0 };
      let live = false; // after the burst, positions follow the canvas
      let openCard: Card | null = null;

      const place = () => {
        const f = field();
        const ox = move.x + wheel.x;
        const oy = move.y + wheel.y;
        for (const s of cards) {
          if (s === openCard) continue;
          s.x = gsap.utils.wrap(f.x0, f.x0 + f.w, s.data.home.x + ox * s.data.speed);
          s.y = gsap.utils.wrap(f.y0, f.y0 + f.h, s.data.home.y + oy * s.data.speed);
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
        wheel.tx -= (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * k;
        if (!(e.shiftKey && !e.deltaX)) wheel.ty -= e.deltaY * k;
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

      // open / close a piece
      const bigScale = (s: Card) => {
        const fit = Math.min(W() * (small() ? 0.86 : 0.7), (H() - 160) * 0.86);
        return fit / Math.max(s.texture.width, s.texture.height);
      };
      const close = (s: Card) => {
        if (openCard === s) openCard = null;
        app.canvas.dataset.open = "";
        const back = s.data.openAt;
        gsap.to(s.scale, { x: s.data.base, y: s.data.base, duration: 0.35, ease: "power3.inOut", overwrite: true });
        gsap.to(s, {
          x: back.x,
          y: back.y,
          duration: 0.35,
          ease: "power3.inOut",
          overwrite: true,
          onComplete: () => {
            s.zIndex = 0;
          },
        });
        gsap.to(cards.filter((c) => c !== s), { alpha: 1, duration: 0.3, overwrite: true });
        drag.enable();
      };
      const open = (s: Card) => {
        if (openCard) close(openCard);
        openCard = s;
        app.canvas.dataset.open = "true";
        drag.disable();
        s.data.openAt = { x: s.x, y: s.y };
        s.zIndex = 10;
        const k = bigScale(s);
        gsap.to(s.scale, { x: k, y: k, duration: 0.5, ease: "power3.inOut", overwrite: true });
        gsap.to(s, { x: W() / 2, y: H() / 2, alpha: 1, duration: 0.5, ease: "power3.inOut", overwrite: true });
        gsap.to(cards.filter((c) => c !== s), { alpha: 0.3, duration: 0.35, overwrite: true });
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
            const k = bigScale(openCard);
            openCard.scale.set(k);
            openCard.position.set(W() / 2, H() / 2);
          }
        });
      };
      window.addEventListener("resize", onResize);

      // the intro: deal onto a stack in the middle, fast, then burst out
      start.current = () => {
        const cx = W() / 2;
        const cy = H() / 2;
        if (reduce) {
          live = true;
          place();
          gsap.to(cards, { alpha: 1, duration: 0.6, stagger: 0.01 });
          drag.enable();
          return;
        }
        const tl = gsap.timeline();
        cards.forEach((s, i) => {
          const sideways = Math.random() < 0.5;
          const nudge = gsap.utils.random([-40, 40]);
          s.position.set(cx + (sideways ? nudge : 0), cy + (sideways ? 0 : nudge));
          s.zIndex = i;
          tl.to(s, { alpha: 1, duration: 0.25, ease: "power1.out" }, i * 0.045);
          tl.to(s, { x: cx, y: cy, duration: 0.35, ease: "power2.out" }, i * 0.045);
        });
        // the burst: every piece flies out to its spot together, staggered a hair
        const burst = cards.length * 0.045 + 0.25;
        cards.forEach((s, i) => {
          tl.to(s, { x: s.data.home.x, y: s.data.home.y, duration: 1.1, ease: "expo.out" }, burst + i * 0.012);
        });
        tl.call(() => {
          cards.forEach((s) => (s.zIndex = 0));
          live = true;
          drag.enable();
        });
      };
      if (wantStart.current) start.current();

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
      start.current = null;
    };
  }, []);

  const play = () => {
    setPhase(progress >= 100 ? "playing" : "loading");
    wantStart.current = true;
    start.current?.();
  };
  useEffect(() => {
    if (phase === "loading" && progress >= 100) setPhase("playing");
  }, [phase, progress]);

  return (
    <div className={styles.stage} data-phase={phase} data-lenis-prevent>
      <div ref={host} className={styles.canvas} aria-label="Storage: drag around to look through the work" />
      <div ref={dummy} className={styles.dummy} aria-hidden />
      {phase !== "playing" && (
        <button type="button" className={styles.play} onClick={play} disabled={phase === "loading"}>
          {phase === "loading" ? `${progress}%` : "play"}
        </button>
      )}
    </div>
  );
}
