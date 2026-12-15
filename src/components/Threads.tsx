"use client";

import { useEffect, useRef, type CSSProperties } from "react";

export type Item = { slug: string; name: string; stack: string[]; href?: string };

// Where each thread is tied, in percent of the picture: x, y (the branch) and len (thread length).
// "wide" is for landscape screens, where the whole tree shows; "tall" is for phones,
// where only the right part of the tree fits.
const ties: Record<string, { wide: number[]; tall: number[] }> = {
  storemitr: { wide: [44.5, 10.8, 11], tall: [65, 5.4, 26] },
  spamgpt: { wide: [58, 13.8, 22.5], tall: [71.2, 34.2, 12] },
  knightmare: { wide: [66, 5.3, 16], tall: [76, 36.6, 26] },
  vera: { wide: [76, 36.6, 12], tall: [82.5, 38.7, 11] },
};

// Each thread is three linked springs: upper length, lower length, tag (angles in degrees).
// K = stiffness, C = damping, F = how hard the wind pushes each part.
const K = [3.2, 6.5, 10];
const C = [0.9, 1.15, 1.5];
const F = [6, 16, 26];
const MAX_V = 140;
const MAX_A = 38;

// Wind that rolls across the tree from left to right, in uneven gusts.
const wind = (t: number, x: number) =>
  (0.65 + 0.35 * Math.sin(0.13 * t + x * 1.5)) *
  (0.55 * Math.sin(0.42 * t - x * 2.2) +
    0.3 * Math.sin(1.07 * t - x * 3.1 + 1.7) +
    0.15 * Math.sin(2.3 * t + x * 5 + 0.6));

export default function Threads({ items }: { items: Item[] }) {
  const threads = useRef<(HTMLDivElement | null)[]>([]);
  const lowers = useRef<(HTMLDivElement | null)[]>([]);
  const tags = useRef<(HTMLElement | null)[]>([]);
  const held = useRef(-1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const n = items.length;
    // Start mid-swing, so the threads settle in as they are lowered.
    const ang = items.map((_, i) => [0, (i % 2 ? 1 : -1) * 18, (i % 2 ? -1 : 1) * 10]);
    const vel = items.map(() => [0, 0, 0]);
    const across = items.map((it) => (ties[it.slug]?.wide[0] ?? 50) / 100);

    let raf = 0;
    let last = performance.now();
    let px = -1;
    let pt = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const t = now / 1000;
      for (let i = 0; i < n; i++) {
        const calm = held.current === i;
        const w = wind(t, across[i]) * (calm ? 0.25 : 1);
        const damp = calm ? 4 : 1;
        const A = ang[i];
        const V = vel[i];
        const a0 = -K[0] * A[0] - C[0] * damp * V[0] + F[0] * w;
        const a1 = -K[1] * A[1] - C[1] * damp * V[1] + F[1] * w - 0.6 * a0;
        const a2 = -K[2] * A[2] - C[2] * damp * V[2] + F[2] * w - 0.6 * a1;
        const acc = [a0, a1, a2];
        for (let j = 0; j < 3; j++) {
          V[j] = Math.max(-MAX_V, Math.min(MAX_V, V[j] + acc[j] * dt));
          A[j] = Math.max(-MAX_A, Math.min(MAX_A, A[j] + V[j] * dt));
        }
        const els = [threads.current[i], lowers.current[i], tags.current[i]];
        els.forEach((el, j) => {
          if (el) el.style.rotate = `${A[j].toFixed(2)}deg`;
        });
      }
      raf = requestAnimationFrame(frame);
    };

    // Sweeping the pointer through a thread flicks it in that direction.
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (px >= 0) {
        const vx = Math.max(-2.5, Math.min(2.5, (e.clientX - px) / Math.max(now - pt, 8)));
        if (Math.abs(vx) > 0.04) {
          for (let i = 0; i < n; i++) {
            const top = threads.current[i]?.getBoundingClientRect();
            const tag = tags.current[i]?.getBoundingClientRect();
            if (!top || !tag) continue;
            const V = vel[i];
            const y = e.clientY;
            const x = e.clientX;
            if (x > tag.left - 12 && x < tag.right + 12 && y > tag.top - 12 && y < tag.bottom + 12) {
              V[1] -= vx * 40;
              V[2] -= vx * 70;
            } else if (y > top.top && y < tag.top) {
              const ax = (top.left + top.right) / 2;
              const cx = (tag.left + tag.right) / 2;
              const f = (y - top.top) / (tag.top - top.top);
              if (Math.abs(x - (ax + (cx - ax) * f)) < 22) {
                V[0] -= vx * 22 * f;
                V[1] -= vx * 45 * f;
              }
            }
          }
        }
      }
      px = e.clientX;
      pt = now;
    };

    raf = requestAnimationFrame(frame);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [items]);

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
          <span className="card">
            <b>{p.name}</b>
            <span>{p.stack.join(" · ")}</span>
          </span>
        );
        const hold = {
          onPointerEnter: () => {
            held.current = i;
          },
          onPointerLeave: () => {
            held.current = -1;
          },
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
            <div
              className="lower"
              ref={(el) => {
                lowers.current[i] = el;
              }}
            >
              {p.href ? (
                <a
                  className="tag"
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  ref={(el) => {
                    tags.current[i] = el;
                  }}
                  {...hold}
                >
                  {card}
                </a>
              ) : (
                <div
                  className="tag"
                  ref={(el) => {
                    tags.current[i] = el;
                  }}
                  {...hold}
                >
                  {card}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
