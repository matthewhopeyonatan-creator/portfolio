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

import { useEffect, useRef } from "react";
import { storageItems } from "@/data/site";
import styles from "./StorageCanvas.module.css";

export default function StorageCanvas() {
  const host = useRef<HTMLDivElement>(null);
  const dummy = useRef<HTMLDivElement>(null);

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
      // mipmapped, so a 2000px poster shrunk to a ~300px piece stays clean instead of shimmering
      const loadImage = (src: string) =>
        PIXI.Assets.load<InstanceType<typeof PIXI.Texture>>({
          src,
          data: { autoGenerateMipmaps: true, scaleMode: "linear", maxAnisotropy: 8 },
        });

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
      // the lens is only on while the pointer is held: a filter redraws the canvas through a texture,
      // so it's drawn at the screen's own resolution ('inherit') and taken off again once it's flat,
      // leaving the pieces drawn straight to the screen, as sharp as they come
      const lens = new BulgePinchFilter({ radius: 1, strength: 0, center: { x: 0.5, y: 0.5 } });
      lens.resolution = "inherit";

      // enough pieces to fill the space either side of the window: the set twice while it's small
      const COPIES = storageItems.length < 30 ? 2 : 1;
      type Card = InstanceType<typeof PIXI.Container> & {
        data: {
          size: number;
          speed: number;
          home: { x: number; y: number };
          base: number;
          z: number;
          tw: number;
          th: number;
          loaded: boolean;
          dealt: boolean;
          pop: number; // the scale it pops in at, once dealt and loaded
        };
      };
      const cards: Card[] = [];
      for (let c = 0; c < COPIES; c++) {
        storageItems.forEach((item, k) => {
          const s = new PIXI.Container() as Card;
          // the piece's size is known up front (data/site.ts), so it can be laid out before its
          // picture arrives; the sprite is fitted to that size whatever the file's own size
          const img = new PIXI.Sprite(PIXI.Texture.EMPTY);
          img.anchor.set(0.5);
          s.addChild(img);
          const tw = item.w;
          const th = item.h;
          const fit = (t: InstanceType<typeof PIXI.Texture>) => {
            img.texture = t;
            img.scale.set(tw / t.width, th / t.height);
          };
          (s as unknown as { fit: typeof fit }).fit = fit;
          const video = item.video;
          if (video) {
            // a video starts as its still (so it never holds up the intro) and switches to the moving
            // version once that has loaded; 8px corners at the canvas's base size (images and stills
            // have theirs baked in)
            loadVideo(video)
              .then((vt) => {
                if (dead) return;
                fit(vt);
                (s as unknown as { fit: typeof fit }).fit = () => {}; // the still mustn't replace it
                s.data.loaded = true;
                reveal(s);
              })
              .catch(() => {});
            const r = (8 * Math.max(tw, th)) / 340;
            const m = new PIXI.Graphics().roundRect(-tw / 2, -th / 2, tw, th, r).fill(0xffffff);
            s.addChild(m);
            img.mask = m;
          }
          (s as unknown as { src: string }).src = item.src;
          s.eventMode = "static";
          s.cursor = "pointer";
          const size = gsap.utils.random(0.85, 1.2, 0.01);
          s.data = { size, speed: 0.6 + 0.4 * size, home: { x: 0, y: 0 }, base: 0, z: 0, tw, th, loaded: false, dealt: false, pop: 0 };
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

      // a piece shows once it's both been dealt and its picture has arrived (whichever comes last),
      // popping in; the pictures are asked for in the order they're dealt, so the head comes first
      const reveal = (s: Card) => {
        if (!s.data.loaded || !s.data.dealt || s.visible) return;
        s.visible = true;
        if (s.data.pop) {
          const to = s.scale.x;
          s.scale.set(to * 0.4);
          gsap.to(s.scale, { x: to, y: to, duration: 0.35, ease: "back.out(2)" });
        }
      };
      const byItem = new Map<string, Promise<InstanceType<typeof PIXI.Texture>>>();
      const allLoaded = Promise.all(
        cards.map((s) => {
          const src = (s as unknown as { src: string }).src;
          if (!byItem.has(src)) byItem.set(src, loadImage(src));
          return byItem
            .get(src)!
            .then((t) => {
              if (dead) return;
              (s as unknown as { fit: (t: InstanceType<typeof PIXI.Texture>) => void }).fit(t);
              s.data.loaded = true;
              reveal(s);
            })
            .catch(() => {
              s.data.loaded = true;
            });
        }),
      );

      // where the canvas has been moved to: drag (with its throw) + wheel, eased
      const move = { x: 0, y: 0, tx: 0, ty: 0 };
      const wheel = { x: 0, y: 0, tx: 0, ty: 0 };
      let live = false; // after the burst, positions follow the canvas
      let openCard: Card | null = null;
      const settling = new Set<Card>(); // pieces easing back to their place after being closed

      // sizes: the long side of a piece is ~340px (−15% / +20%); on phones smaller, ~38% of the
      // window's width, so a few sit on screen at once with room between them
      const longSide = () => (small() ? W() * 0.36 : Math.min(340, W() * 0.58));
      const sizeCards = () => {
        cards.forEach((s) => {
          s.data.base = (longSide() * s.data.size) / Math.max(s.data.tw, s.data.th);
          if (s !== openCard) s.scale.set(s.data.base);
        });
      };
      const half = (s: Card) => ({ x: (s.data.tw * s.data.base) / 2, y: (s.data.th * s.data.base) / 2 });

      // the field the pieces wrap around in, centred on the window. Its area is the pieces' own area
      // times a room factor (a touch of overlap on desktop, roomier gaps on phones), never less than
      // the window plus a piece each way, so the wrap never shows an empty edge
      let F = { x0: 0, y0: 0, w: 1, h: 1 };
      const field = () => F;
      const layout = () => {
        const area = cards.reduce((t, s) => t + 4 * half(s).x * half(s).y, 0);
        const room = small() ? 2.7 : 1.6;
        const aspect = W() / H();
        const L = longSide() * 1.2;
        const w = Math.max(W() + L, Math.sqrt(area * room * aspect));
        const h = Math.max(H() + L, w / aspect);
        F = { x0: W() / 2 - w / 2, y0: H() / 2 - h / 2, w, h };
        // start from an even grid (alternate rows offset half a cell), jittered a little
        const cols = Math.max(1, Math.round(Math.sqrt(cards.length * aspect)));
        const rows = Math.ceil(cards.length / cols);
        const cw = w / cols;
        const ch = h / rows;
        cards.forEach((s, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          s.data.home = {
            x: F.x0 + (c + 0.5 + (r % 2 ? 0.5 : 0)) * cw + gsap.utils.random(-0.2, 0.2) * cw,
            y: F.y0 + (r + 0.5) * ch + gsap.utils.random(-0.2, 0.2) * ch,
          };
        });
        // then ease apart any two that cover too much of each other (measured across the wrap), so no
        // piece is ever mostly hidden — on phones they keep a gap between them
        const gap = small() ? 22 : 0;
        const allow = small() ? 0 : 0.05; // share of the smaller piece another may cover
        const wrapD = (d: number, span: number) => d - span * Math.round(d / span);
        for (let it = 0; it < 60; it++) {
          let moved = false;
          for (let i = 0; i < cards.length; i++)
            for (let j = i + 1; j < cards.length; j++) {
              const a = cards[i];
              const b = cards[j];
              const ha = half(a);
              const hb = half(b);
              const dx = wrapD(b.data.home.x - a.data.home.x, w);
              const dy = wrapD(b.data.home.y - a.data.home.y, h);
              const ox = ha.x + hb.x + gap - Math.abs(dx);
              const oy = ha.y + hb.y + gap - Math.abs(dy);
              if (ox <= 0 || oy <= 0) continue;
              const small2 = Math.min(ha.x * ha.y, hb.x * hb.y) * 4;
              if (ox * oy <= allow * small2) continue;
              moved = true;
              // push along the easier axis, half each
              if (ox < oy) {
                const p = (ox / 2) * 0.6 * Math.sign(dx || 1);
                a.data.home.x -= p;
                b.data.home.x += p;
              } else {
                const p = (oy / 2) * 0.6 * Math.sign(dy || 1);
                a.data.home.y -= p;
                b.data.home.y += p;
              }
            }
          if (!moved) break;
        }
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
      // smooth scrolling: drag and wheel set where the canvas is headed, and it eases there each
      // frame (frame-rate independent), so every movement glides in and settles softly
      const tick = (t: { deltaMS: number }) => {
        const k = 1 - Math.pow(1 - 0.1, t.deltaMS / 16.67);
        const kd = 1 - Math.pow(1 - 0.18, t.deltaMS / 16.67);
        wheel.x += (wheel.tx - wheel.x) * k;
        wheel.y += (wheel.ty - wheel.y) * k;
        move.x += (move.tx - move.x) * kd;
        move.y += (move.ty - move.y) * kd;
        if (live) place();
      };
      app.ticker.add(tick);

      const drag = Draggable.create(dummy.current!, {
        trigger: app.canvas,
        inertia: true,
        allowContextMenu: true,
        onDrag() {
          move.tx = this.x;
          move.ty = this.y;
        },
        onThrowUpdate() {
          move.tx = this.x;
          move.ty = this.y;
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
        world.filters = [lens];
        gsap.to(lens, { strength: 0.25, duration: 0.4, delay: 0.1, ease: "power2.out", overwrite: true });
      };
      const onMove = (e: PointerEvent) => {
        if (reduce) return;
        const r = app.canvas.getBoundingClientRect();
        toLens(e.clientX - r.left, e.clientY - r.top);
      };
      const onUp = () =>
        gsap.to(lens, {
          strength: 0,
          duration: 0.5,
          ease: "power2.out",
          overwrite: true,
          onComplete: () => {
            world.filters = [];
          },
        });
      app.canvas.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);

      // open / close a piece: one movement on the shop's in-out curve — it grows as it travels to
      // the middle (as big as the window allows under the navbar, on the side margins), the rest
      // fading back in step; closing mirrors it, a little quicker, landing where the canvas has it
      const header = () => (document.querySelector("header") as HTMLElement | null)?.offsetHeight ?? 64;
      const room = () => (small() ? 20 : 40);
      // on phones the open piece keeps a little of the canvas showing round it
      const bigScale = (s: Card) =>
        Math.min(
          (W() * (small() ? 0.84 : 1) - room() * 2) / s.data.tw,
          ((H() - header()) * (small() ? 0.84 : 1) - room() * 2) / s.data.th,
        );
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
        requestAnimationFrame(() => {
          // a new window size gets a fresh, evenly spaced layout at the new piece size
          sizeCards();
          layout();
          sizeBackdrop();
          if (openCard) {
            openCard.scale.set(bigScale(openCard));
            openCard.position.set(W() / 2, middleY());
          }
        });
      };
      window.addEventListener("resize", onResize);

      // the intro, straight away: deal onto a stack in the middle at full strength, then burst out
      const cx = W() / 2;
      const cy = H() / 2;
      if (reduce) {
        cards.forEach((s) => {
          s.alpha = 0;
          s.zIndex = s.data.z;
          s.data.dealt = true;
          reveal(s);
        });
        live = true;
        place();
        gsap.to(cards, { alpha: 1, duration: 0.6, stagger: 0.01 });
        drag.enable();
      } else {
        // the snake: a scribbled S across the window — an S (three runs joined by two half-turns)
        // drawn loosely by hand: it wanders either side of the line, swells and tightens, and curls
        // over itself here and there. The pieces are dealt onto it head first, small, tilted along
        // the line, as their pictures arrive; then it slithers into the middle onto a stack and
        // bursts out over the canvas
        const side = small() ? 20 : 40;
        const topRoom = header() + (small() ? 40 : 56);
        const botRoom = small() ? 40 : 56;
        // the S on a plan of its own (runs 4 long, turns of radius 1), sampled finely, then drawn by
        // hand: a slow wander, a quicker wobble, and a few curls where the pen loops back on itself
        const rnd = (a: number, b: number) => a + Math.random() * (b - a);
        const ph = [rnd(0, 6.28), rnd(0, 6.28), rnd(0, 6.28), rnd(0, 6.28), rnd(0, 6.28)];
        const RUN = small() ? 2.2 : 4.5;
        const TURN = Math.PI;
        const LEN = 3 * RUN + 2 * TURN;
        const sAt = (d: number) => {
          if (d < RUN) return { x: RUN - d, y: 0 };
          d -= RUN;
          if (d < TURN) return { x: -Math.sin(d), y: 1 - Math.cos(d) };
          d -= TURN;
          if (d < RUN) return { x: d, y: 2 };
          d -= RUN;
          if (d < TURN) return { x: RUN + Math.sin(d), y: 3 - Math.cos(d) };
          d -= TURN;
          return { x: RUN - Math.min(d, RUN), y: 4 };
        };
        const raw: { x: number; y: number }[] = [];
        const N = 1200;
        for (let i = 0; i <= N; i++) {
          const d = (i / N) * LEN;
          const t = i / N;
          const p = sAt(d);
          let x = p.x + 0.28 * Math.sin(t * 7 + ph[0]) + 0.08 * Math.sin(t * 29 + ph[1]);
          let y = p.y + 0.3 * Math.sin(t * 9 + ph[2]) + 0.07 * Math.sin(t * 33 + ph[3]);
          // curls: where the bump is up, the pen spins a small loop
          const curl = Math.pow(Math.max(0, Math.sin(t * Math.PI * 4 + ph[4])), 8);
          x += 0.32 * curl * Math.cos(t * 120);
          y += 0.32 * curl * Math.sin(t * 120);
          raw.push({ x, y });
        }
        // fit it into the room under the navbar, inside the side margins
        const xs = raw.map((p) => p.x);
        const ys = raw.map((p) => p.y);
        const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
        const bw = W() - side * 2 - longSide() * 0.5;
        const bh = H() - topRoom - botRoom - longSide() * 0.3;
        const pts = raw.map((p) => ({
          x: W() / 2 + ((p.x - (x0 + x1) / 2) / (x1 - x0)) * bw,
          y: topRoom + longSide() * 0.15 + bh / 2 + ((p.y - (y0 + y1) / 2) / (y1 - y0)) * bh,
        }));
        // measure along it so the pieces sit evenly spaced
        const len = [0];
        for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
        const total = len[len.length - 1];
        const at = (d: number) => {
          let i = 1;
          while (i < len.length - 1 && len[i] < d) i++;
          const k = (d - len[i - 1]) / (len[i] - len[i - 1] || 1);
          const a = pts[i - 1];
          const b = pts[i];
          return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, angle: Math.atan2(b.y - a.y, b.x - a.x) };
        };
        const n = cards.length;
        const step = total / n;
        const snake = Math.min(0.9, (step * 2.1) / longSide()); // overlapping like scales
        const tl = gsap.timeline();
        const DEAL = Math.min(0.03, 1.6 / n);
        cards.forEach((s, i) => {
          const p = at(i * step + step / 2);
          s.zIndex = i;
          s.position.set(p.x, p.y);
          // tilted a little along the line (never upside down)
          let a = p.angle;
          if (a > Math.PI / 2) a -= Math.PI;
          if (a < -Math.PI / 2) a += Math.PI;
          s.rotation = a * 0.35 + rnd(-0.06, 0.06);
          s.scale.set(s.data.base * snake);
          s.data.pop = s.data.base * snake;
          tl.call(
            () => {
              s.data.dealt = true;
              reveal(s);
            },
            undefined,
            i * DEAL,
          );
        });
        // hold the snake until every picture is in (it fills in as they arrive), at most a few seconds
        const coil = n * DEAL + 0.45;
        tl.addPause(coil, () => {
          let go = false;
          const resume = () => {
            if (go || dead) return;
            go = true;
            cards.forEach((s) => {
              s.data.loaded = true;
              reveal(s);
            });
            gsap.delayedCall(0.3, () => tl.resume());
          };
          allLoaded.then(resume);
          gsap.delayedCall(8, resume);
        });
        // into the middle: the head first, the rest following it in, onto a stack
        cards.forEach((s, i) => {
          const sideways = Math.random() < 0.5;
          const nudge = gsap.utils.random([-24, 24]);
          const t = coil + i * 0.012;
          tl.to(s, { x: cx + (sideways ? nudge : 0), y: cy + (sideways ? 0 : nudge), rotation: 0, duration: 0.7, ease: inOut }, t);
          tl.to(s.scale, { x: s.data.base, y: s.data.base, duration: 0.7, ease: inOut }, t);
        });
        // the burst: every piece flies out to its spot together, staggered a hair
        const burst = coil + n * 0.012 + 0.75;
        cards.forEach((s, i) => {
          tl.to(s, { x: s.data.home.x, y: s.data.home.y, duration: 1.1, ease: "expo.out" }, burst + i * 0.006);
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
    </div>
  );
}
