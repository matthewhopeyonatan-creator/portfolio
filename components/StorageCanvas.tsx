"use client";

/**
 * /storage — an endless canvas of work (after davidebaratta.com/archive, which is PixiJS + GSAP).
 *
 * It plays by itself: a ring of small posters fills in round "welcome to my storage room" while the
 * work loads, then folds into the middle and bursts out over an even, spaced-out grid (no overlaps).
 * From there the canvas goes on forever in every direction — drag (with a throw that glides to a
 * stop), or scroll / trackpad either way, eased. Pieces that leave one edge come back on the other,
 * all moving together so the spacing holds. While the pointer is held down a lens bulges the canvas
 * around it. Click a piece to bring it to the middle, as big as the window allows, the rest fading
 * back; any click or Esc puts it back. Videos play on the canvas, muted and looping.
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
  const welcome = useRef<HTMLParagraphElement>(null);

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
          layer: number; // 0 back, 1 front
          tw: number;
          th: number;
          loaded: boolean;
          dealt: boolean;
          pop: number; // the scale it pops in at, once dealt and loaded
        };
      };
      const cards: Card[] = [];
      const later: (() => void)[] = []; // video loads, started once the pictures are in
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
            // version once that has loaded (asked for only after the pictures, so it doesn't slow
            // them)
            later.push(() =>
              loadVideo(video)
                .then((vt) => {
                  if (dead) return;
                  fit(vt);
                  (s as unknown as { fit: typeof fit }).fit = () => {}; // the still mustn't replace it
                })
                .catch(() => {}),
            );
          }
          (s as unknown as { src: string }).src = item.src;
          s.eventMode = "static";
          s.cursor = "pointer";
          const size = gsap.utils.random(0.85, 1.2, 0.01);
          s.data = { size, speed: 1, home: { x: 0, y: 0 }, base: 0, z: 0, layer: 0, tw, th, loaded: false, dealt: false, pop: 0 };
          s.visible = false;
          world.addChild(s);
          cards.push(s);
        });
      }
      // shuffle so copies of the same piece don't sit together, then deal them into two layers, back
      // and front, alternately (so neighbours on the grid are on different layers): within a layer
      // nothing touches; a front piece may lie slightly over a back one
      for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
      }
      cards.forEach((s, i) => {
        s.data.layer = i % 2;
        s.data.z = s.data.layer * 100 + Math.floor(Math.random() * 100);
      });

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
      // started after the loading ring has asked for its posters, so those come first
      let allLoaded: Promise<unknown> = Promise.resolve();
      const loadAll = () =>
        (allLoaded = Promise.all(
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
      ).then(() => later.forEach((f) => f())));

      // where the canvas has been moved to: drag (with its throw) + wheel, eased
      const move = { x: 0, y: 0, tx: 0, ty: 0 };
      const wheel = { x: 0, y: 0, tx: 0, ty: 0 };
      let live = false; // after the burst, positions follow the canvas
      let openCard: Card | null = null;
      const settling = new Set<Card>(); // pieces easing back to their place after being closed

      // sizes: the long side of a piece is ~340px (−15% / +20%); on phones smaller, ~38% of the
      // window's width, so a few sit on screen at once with room between them
      const longSide = () => (small() ? W() * 0.4 : Math.min(340, W() * 0.58));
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
        const room = small() ? 1.45 : 1.5;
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
        // then ease pieces apart (measured across the wrap): two on the same layer never touch and keep
        // a clear gap; a front piece may cover a back one only slightly (at most ~15% of the smaller),
        // so the layers overlap a little and nothing is ever mostly hidden. Every piece scrolls at the
        // same speed, so this holds however far the canvas is dragged
        const gap = small() ? 12 : 24;
        const cross = small() ? 0.1 : 0.15;
        const wrapD = (d: number, span: number) => d - span * Math.round(d / span);
        for (let it = 0; it < 200; it++) {
          let moved = false;
          for (let i = 0; i < cards.length; i++)
            for (let j = i + 1; j < cards.length; j++) {
              const a = cards[i];
              const b = cards[j];
              const ha = half(a);
              const hb = half(b);
              const dx = wrapD(b.data.home.x - a.data.home.x, w);
              const dy = wrapD(b.data.home.y - a.data.home.y, h);
              const same = a.data.layer === b.data.layer;
              const g = same ? gap : 0;
              const ox = ha.x + hb.x + g - Math.abs(dx);
              const oy = ha.y + hb.y + g - Math.abs(dy);
              if (ox <= 0 || oy <= 0) continue;
              const small2 = Math.min(ha.x * ha.y, hb.x * hb.y) * 4;
              if (!same && ox * oy <= cross * small2) continue;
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
      let ringTick: ((dt: number) => void) | null = null; // the loading ring, while it turns
      const tick = (t: { deltaMS: number }) => {
        const k = 1 - Math.pow(1 - 0.1, t.deltaMS / 16.67);
        const kd = 1 - Math.pow(1 - 0.18, t.deltaMS / 16.67);
        wheel.x += (wheel.tx - wheel.x) * k;
        wheel.y += (wheel.ty - wheel.y) * k;
        move.x += (move.tx - move.x) * kd;
        move.y += (move.ty - move.y) * kd;
        if (live) place();
        ringTick?.(t.deltaMS / 1000);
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
          // while a piece is open, a click anywhere (another piece included) only puts it back
          if (openCard) close(openCard);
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
      const cy = header() + (H() - header()) / 2;
      const hello = welcome.current;
      if (reduce) {
        loadAll();
        // a fade instead: the line shows until the pictures are in, then the canvas fades up
        cards.forEach((s) => {
          s.alpha = 0;
          s.zIndex = s.data.z;
          s.data.dealt = true;
          reveal(s);
        });
        live = true;
        place();
        const go = () => {
          if (dead) return;
          cards.forEach((s) => {
            s.data.loaded = true;
            reveal(s);
          });
          if (hello) gsap.to(hello, { opacity: 0, duration: 0.4 });
          gsap.to(cards, { alpha: 1, duration: 0.6, stagger: 0.01 });
          drag.enable();
        };
        Promise.race([allLoaded, new Promise((r) => setTimeout(r, 10000))]).then(go);
      } else {
        // loading (after yzavoku.com): small posters, all one size (3:4, slight corners, no circles),
        // set one after another round a circle about "welcome to my storage room" until it's whole,
        // each as soon as its picture is in; the circle turns slowly. Once it's whole and everything
        // has loaded, the posters fly into the middle one after another onto the stack — the line
        // fading and softening away as they close in — and the stack bursts out over the canvas.
        // The ring's posters are their own little sprites (the canvas's pieces wait, hidden, in the
        // middle), so the canvas keeps every piece at its real shape
        const N = small() ? 18 : 26;
        const tw = small() ? 30 : 42; // poster size, px (3:4)
        const th = (tw * 4) / 3;
        const corner = small() ? 2 : 3;
        const radius = Math.min(small() ? 130 : 240, Math.min(W() / 2 - room(), (H() - header()) / 2 - room()) - th / 2);
        const posters = storageItems.filter((it) => !it.video && it.h / it.w > 1.2 && it.h / it.w < 1.6);
        for (let i = posters.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [posters[i], posters[j]] = [posters[j], posters[i]];
        }
        const ringLayer = new PIXI.Container();
        ringLayer.position.set(cx, cy);
        app.stage.addChild(ringLayer);
        type Thumb = { box: InstanceType<typeof PIXI.Container>; ready: boolean; a: number };
        const thumbs: Thumb[] = Array.from({ length: N }, (_, i) => {
          const it = posters[i % posters.length];
          const box = new PIXI.Container();
          const img = new PIXI.Sprite(PIXI.Texture.EMPTY);
          img.anchor.set(0.5);
          const m = new PIXI.Graphics().roundRect(-tw / 2, -th / 2, tw, th, corner).fill(0xffffff);
          box.addChild(img, m);
          img.mask = m;
          box.visible = false;
          ringLayer.addChild(box);
          const t: Thumb = { box, ready: false, a: -Math.PI / 2 + (i / N) * Math.PI * 2 };
          box.position.set(Math.cos(t.a) * radius, Math.sin(t.a) * radius);
          loadImage(it.src)
            .then((tex) => {
              img.texture = tex;
              const k = Math.max(tw / tex.width, th / tex.height); // cover the 3:4 frame
              img.scale.set(k);
              t.ready = true;
            })
            .catch(() => (t.ready = true));
          return t;
        });
        loadAll();
        // set them round in turn, clockwise from the top, never faster than one every 55ms
        let next = 0;
        let wait = 0;
        let spin = 0;
        let whole: () => void = () => {};
        const ringDone = new Promise<void>((r) => (whole = r));
        ringTick = (dt) => {
          spin += dt * 0.12;
          ringLayer.rotation = spin;
          thumbs.forEach((t) => (t.box.rotation = -spin)); // the posters stay upright
          wait -= dt;
          if (next < N && wait <= 0 && thumbs[next].ready) {
            const box = thumbs[next].box;
            box.visible = true;
            box.alpha = 0;
            box.scale.set(0.6);
            gsap.to(box, { alpha: 1, duration: 0.3, ease: "power2.out" });
            gsap.to(box.scale, { x: 1, y: 1, duration: 0.35, ease: "back.out(2)" });
            next++;
            wait = 0.055;
            if (next === N) whole();
          }
        };
        if (hello) gsap.fromTo(hello, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out" });

        let went = false;
        const converge = () => {
          if (went || dead) return;
          went = true;
          cards.forEach((s) => {
            s.data.loaded = true;
          });
          const tl = gsap.timeline({ delay: 0.5 });
          // the canvas's pieces wait in a stack in the middle, out of sight until the posters land
          tl.call(() => {
            cards.forEach((s) => {
              s.zIndex = s.data.z;
              s.position.set(cx + gsap.utils.random(-16, 16), cy + gsap.utils.random(-16, 16));
              // poster size for now: they grow to full size as they burst out
              s.scale.set(th / Math.max(s.data.tw, s.data.th));
              s.rotation = 0;
              s.alpha = 0;
              s.data.dealt = true;
              s.data.pop = 0;
              reveal(s);
            });
          });
          // the line softens and fades as the circle closes on it
          if (hello) tl.to(hello, { opacity: 0, filter: "blur(6px)", scale: 0.96, duration: 0.55, ease: "power2.out" }, 0);
          // the posters fly in one after another, in the order they were set, staying small
          const IN = 0.7;
          const GAP = Math.min(0.03, 0.8 / N);
          thumbs.forEach((t, i) => {
            const at = i * GAP;
            tl.to(t.box, { x: 0, y: 0, duration: IN, ease: inOut }, at);
          });
          const landed = (N - 1) * GAP + IN;
          // as the last lands the stack takes their place
          tl.to(cards, { alpha: 1, duration: 0.25, ease: "none" }, landed - 0.25);
          tl.to(ringLayer, { alpha: 0, duration: 0.25, ease: "none" }, landed - 0.15);
          tl.call(() => {
            ringTick = null;
            ringLayer.destroy({ children: true });
          }, undefined, landed + 0.1);
          // the burst: every piece flies out to its spot together, staggered a hair
          const burst = landed + 0.15;
          cards.forEach((s, i) => {
            tl.to(s, { x: s.data.home.x, y: s.data.home.y, duration: 1.1, ease: "expo.out" }, burst + i * 0.006);
            tl.to(s.scale, { x: s.data.base, y: s.data.base, duration: 1.1, ease: "expo.out" }, burst + i * 0.006);
          });
          tl.call(() => {
            live = true;
            drag.enable();
          });
        };
        // fold in once the circle is whole and everything has loaded (or after 12s whatever)
        Promise.all([ringDone, allLoaded]).then(converge);
        gsap.delayedCall(12, () => {
          thumbs.forEach((t) => (t.ready = true));
          gsap.delayedCall(N * 0.06 + 0.2, converge);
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
      <p ref={welcome} className={styles.welcome}>
        welcome to my storage room
      </p>
    </div>
  );
}
