"use client";

import { useEffect, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";

export type Item = { slug: string; name: string; stack: string[]; href?: string };

// Where each thread is tied, in percent of the picture: x, y (the branch) and len (thread length).
// "wide" is for landscape screens, where the whole tree shows; "tall" is for phones,
// where only the right part of the tree fits.
const ties: Record<string, { wide: number[]; tall: number[] }> = {
  storemitr: { wide: [41.7, 12, 34], tall: [65, 5.4, 16.6] },
  spamgpt: { wide: [50.4, 8.2, 53.8], tall: [71.2, 34.2, 12.8] },
  ideaboard: { wide: [58.2, 13.5, 26.5], tall: [75.5, 7, 9] },
  knightmare: { wide: [66.5, 5.1, 18.9], tall: [76.5, 37, 27] },
  vera: { wide: [77, 37.5, 18.5], tall: [82.5, 38.7, 11.3] },
};

// Each thread is a taut pendulum (angle th, in radians) with its card tilting on the end (ph).
const G = 1540; // "gravity" in px/s²: a 400px thread swings once every ~3.2s
const DAMP = 1.1; // how fast a swing dies down
const BREEZE = 0.06; // keeps the threads alive without flapping
const CARD_K = 40;
const CARD_C = 5;
const MAX = 1.0; // furthest a thread can be pulled, in radians
const MAX_OM = 4.5; // fastest a thread can swing, so a quick flick can't fling a card

const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));

// A light breeze that rolls across the tree from left to right.
const wind = (t: number, x: number) =>
  (0.65 + 0.35 * Math.sin(0.13 * t + x * 1.5)) *
  (0.6 * Math.sin(0.42 * t - x * 2.2) + 0.4 * Math.sin(0.9 * t - x * 3.1 + 1.7));

type Drag = { i: number; id: number; x0: number; y0: number; moved: boolean; start: number; p0: number; target: number };
type Sim = { th: number[]; om: number[]; ph: number[]; pv: number[]; drag: Drag | null; held: number; suppress: boolean };

// A ring of light and a few sparks where the sky was clicked.
function burst(x: number, y: number) {
  const add = (cls: string, style: Record<string, string>) => {
    const el = document.createElement("span");
    el.className = cls;
    Object.entries(style).forEach(([k, v]) => el.style.setProperty(k, v));
    el.addEventListener("animationend", () => el.remove());
    document.body.appendChild(el);
  };
  add("ripple", { left: `${x}px`, top: `${y}px` });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.random() * 0.5;
    const r = 30 + Math.random() * 40;
    add("spark", { left: `${x}px`, top: `${y}px`, "--sx": `${Math.cos(a) * r}px`, "--sy": `${Math.sin(a) * r}px` });
  }
}

export default function Threads({ items }: { items: Item[] }) {
  const threads = useRef<(HTMLDivElement | null)[]>([]);
  const tags = useRef<(HTMLElement | null)[]>([]);
  const cards = useRef<(HTMLSpanElement | null)[]>([]);
  const sim = useRef<Sim | null>(null);

  // The tie point on screen. The thread box has no width, so its top corner on the
  // side it swings away from is the knot.
  const pointerAngle = (i: number, x: number, y: number) => {
    const el = threads.current[i];
    const s = sim.current;
    if (!el || !s) return 0;
    const r = el.getBoundingClientRect();
    const ax = s.th[i] > 0 ? r.right : r.left;
    return -Math.atan2(x - ax, y - r.top);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const n = items.length;
    const s: Sim = {
      th: items.map((_, i) => (i % 2 ? 1 : -1) * 0.05),
      om: items.map(() => 0),
      ph: items.map(() => 0),
      pv: items.map(() => 0),
      drag: null,
      held: -1,
      suppress: false,
    };
    sim.current = s;
    const across = items.map((it) => (ties[it.slug]?.wide[0] ?? 50) / 100);

    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const t = now / 1000;
      for (let i = 0; i < n; i++) {
        const thread = threads.current[i];
        if (!thread) continue;
        const L = Math.max(thread.offsetHeight, 40);
        const calm = s.held === i;
        const w = wind(t, across[i]) * (calm ? 0.2 : 1);
        let acc: number;
        const d = s.drag;
        if (d && d.i === i && d.moved) {
          const next = d.target;
          const om = (next - s.th[i]) / Math.max(dt, 1e-3);
          const smooth = clamp(s.om[i] + (om - s.om[i]) * 0.35, MAX_OM);
          acc = (smooth - s.om[i]) / Math.max(dt, 1e-3);
          s.om[i] = smooth;
          s.th[i] = next;
        } else {
          acc = -(G / L) * Math.sin(s.th[i]) - DAMP * (calm ? 3 : 1) * s.om[i] + BREEZE * w;
          s.om[i] = clamp(s.om[i] + acc * dt, MAX_OM);
          const th = s.th[i] + s.om[i] * dt;
          // At the limit the thread stops dead rather than sticking there.
          if (Math.abs(th) > MAX && Math.sign(th) === Math.sign(s.om[i])) s.om[i] = 0;
          s.th[i] = clamp(th, MAX);
        }
        // The card lags behind the thread, then settles; gravity keeps it hanging
        // mostly upright even when the thread is pulled far over.
        const pacc = -CARD_K * (s.ph[i] + 0.7 * s.th[i]) - CARD_C * s.pv[i] - 0.5 * clamp(acc, 30) + 0.03 * w;
        s.pv[i] = clamp(s.pv[i] + pacc * dt, 8);
        s.ph[i] = clamp(s.ph[i] + s.pv[i] * dt, 1);
        thread.style.rotate = `${s.th[i].toFixed(4)}rad`;
        const tag = tags.current[i];
        if (tag) tag.style.rotate = `${s.ph[i].toFixed(4)}rad`;
      }
      raf = requestAnimationFrame(frame);
    };

    // Sweeping the pointer through a thread nudges it along.
    let px = -1;
    let pt = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (px >= 0 && !s.drag) {
        const vx = clamp((e.clientX - px) / Math.max(now - pt, 8), 2.5);
        if (Math.abs(vx) > 0.04) {
          for (let i = 0; i < n; i++) {
            const top = threads.current[i]?.getBoundingClientRect();
            const card = cards.current[i]?.getBoundingClientRect();
            if (!top || !card) continue;
            const { clientX: x, clientY: y } = e;
            if (x > card.left && x < card.right && y > card.top && y < card.bottom) {
              s.pv[i] -= vx * 0.9;
            } else if (y > top.top && y < card.top) {
              const ax = (top.left + top.right) / 2;
              const cx = (card.left + card.right) / 2;
              const f = (y - top.top) / (card.top - top.top);
              if (Math.abs(x - (ax + (cx - ax) * f)) < 18) {
                s.om[i] -= vx * 0.35 * f;
                s.pv[i] -= vx * 0.8 * f;
              }
            }
          }
        }
      }
      px = e.clientX;
      pt = now;
    };

    // Clicking the sky sends a gust outward from that point.
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest?.(".tag")) return;
      for (let i = 0; i < n; i++) {
        const card = cards.current[i]?.getBoundingClientRect();
        if (!card) continue;
        const dx = card.left + card.width / 2 - e.clientX;
        const dy = card.top + card.height / 2 - e.clientY;
        const push = 1.6 * Math.exp(-Math.hypot(dx, dy) / 420) * (dx > 0 ? -1 : 1);
        s.om[i] = clamp(s.om[i] + push, MAX_OM);
        s.pv[i] = clamp(s.pv[i] + push * 1.5, 8);
      }
      burst(e.clientX, e.clientY);
    };

    raf = requestAnimationFrame(frame);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      sim.current = null;
    };
  }, [items]);

  // Grab a card to pull its thread; let go and it swings back. A click without a pull opens it.
  const handlers = (i: number) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      const s = sim.current;
      if (!s || e.button !== 0) return;
      s.suppress = false;
      e.currentTarget.setPointerCapture(e.pointerId);
      const p0 = pointerAngle(i, e.clientX, e.clientY);
      s.drag = { i, id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false, start: s.th[i], p0, target: s.th[i] };
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      const s = sim.current;
      const d = s?.drag;
      if (d && d.i === i && d.id === e.pointerId) {
        if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 6) {
          d.moved = true;
          tags.current[i]?.classList.add("dragging");
        }
        if (d.moved) d.target = clamp(d.start + pointerAngle(i, e.clientX, e.clientY) - d.p0, MAX);
        return;
      }
      const card = cards.current[i];
      if (!card || e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty("--rx", `${(nx * 16).toFixed(1)}deg`);
      card.style.setProperty("--ry", `${(-ny * 16).toFixed(1)}deg`);
      card.style.setProperty("--mx", `${((nx + 0.5) * 100).toFixed(0)}%`);
      card.style.setProperty("--my", `${((ny + 0.5) * 100).toFixed(0)}%`);
    },
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => {
      const s = sim.current;
      if (!s?.drag || s.drag.i !== i || s.drag.id !== e.pointerId) return;
      if (s.drag.moved) s.suppress = true;
      s.drag = null;
      tags.current[i]?.classList.remove("dragging");
    },
    onLostPointerCapture: () => {
      const s = sim.current;
      if (s?.drag?.i === i) s.drag = null;
      tags.current[i]?.classList.remove("dragging");
    },
    onPointerEnter: () => {
      if (sim.current) sim.current.held = i;
    },
    onPointerLeave: () => {
      if (sim.current && sim.current.held === i) sim.current.held = -1;
      const card = cards.current[i];
      ["--rx", "--ry", "--mx", "--my"].forEach((k) => card?.style.removeProperty(k));
    },
  });

  return (
    <>
      {items.map((p, i) => {
        const tie = ties[p.slug];
        if (!tie) return null;
        const [x, y, len] = tie.wide;
        const [tx, ty, tlen] = tie.tall;
        const style = {
          "--x": x,
          "--y": y,
          "--len": len,
          "--px": tx,
          "--py": ty,
          "--plen": tlen,
          "--i": i,
        } as CSSProperties;
        const card = (
          <span
            className="card"
            ref={(el) => {
              cards.current[i] = el;
            }}
          >
            <b>{p.name}</b>
            <span className="more">
              <span>
                {p.stack.join(" · ")}
                {p.href && <i aria-hidden="true">↗</i>}
              </span>
            </span>
          </span>
        );
        const setTag = (el: HTMLElement | null) => {
          tags.current[i] = el;
        };
        return (
          <div
            key={p.slug}
            className="thread"
            style={style}
            ref={(el) => {
              threads.current[i] = el;
            }}
          >
            {p.href ? (
              <a
                className="tag"
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                draggable={false}
                ref={setTag}
                onClick={(e) => {
                  if (sim.current?.suppress) {
                    e.preventDefault();
                    sim.current.suppress = false;
                  }
                }}
                {...handlers(i)}
              >
                {card}
              </a>
            ) : (
              <div className="tag" ref={setTag} {...handlers(i)}>
                {card}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}
