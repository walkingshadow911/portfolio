import type { CSSProperties } from "react";

// Life in the picture: stars, a shooting star, the sunrise glow and rays, valley mist,
// leaves falling from the tree and motes of light. All placed in the picture's percentages.
// A seeded random keeps server and browser markup identical.

const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rnd = seeded(7);
const r = (a: number, b: number) => +(a + (b - a) * rnd()).toFixed(2);

const stars = Array.from({ length: 16 }, () => ({ x: r(3, 40), y: r(2, 30), s: r(1.5, 3), t: r(2.4, 5.2), d: -r(0, 5) }));

const motes = Array.from({ length: 16 }, () => ({
  x: r(28, 96),
  y: r(55, 96),
  s: r(4, 8),
  t: r(9, 17),
  d: -r(0, 17),
  dx: r(-40, 40),
  dy: -r(80, 200),
  o: r(0.5, 0.95),
}));

const leafColours = ["#b8c94b", "#93b03c", "#d6d36a"];
const leaves = Array.from({ length: 7 }, (_, i) => ({
  x: r(46, 92),
  y: r(4, 30),
  s: r(10, 16),
  t: r(14, 22),
  d: -r(0, 22),
  dx: r(-22, -4),
  dy: r(45, 75),
  sw: r(2.2, 3.6),
  c: leafColours[i % 3],
}));

const css = (o: Record<string, string | number>) => o as CSSProperties;

export default function Ambience() {
  return (
    <>
      <div className="sun" />
      <div className="rays" />
      <div className="mist" />
      {stars.map((s, i) => (
        <span
          key={`s${i}`}
          className="star"
          style={css({ left: `${s.x}%`, top: `${s.y}%`, "--s": `${s.s}px`, "--t": `${s.t}s`, "--d": `${s.d}s` })}
        />
      ))}
      <span className="shoot" />
      {leaves.map((l, i) => (
        <span
          key={`l${i}`}
          className="leaf"
          style={css({
            left: `${l.x}%`,
            top: `${l.y}%`,
            "--t": `${l.t}s`,
            "--d": `${l.d}s`,
            "--dx": `${l.dx}vw`,
            "--dy": `${l.dy}vh`,
            "--sw": `${l.sw}s`,
          })}
        >
          <span className="leaf-sway">
            <svg viewBox="0 0 20 12" width={l.s * 1.6} height={l.s} aria-hidden="true">
              <path d="M1 6 C5 0 14 0 19 6 C14 12 5 12 1 6 Z" fill={l.c} />
              <path d="M1 6 H17" stroke="rgb(60 80 20 / 0.45)" strokeWidth="0.8" />
            </svg>
          </span>
        </span>
      ))}
      {motes.map((m, i) => (
        <span
          key={`m${i}`}
          className="mote"
          style={css({
            left: `${m.x}%`,
            top: `${m.y}%`,
            "--s": `${m.s}px`,
            "--t": `${m.t}s`,
            "--d": `${m.d}s`,
            "--dx": `${m.dx}px`,
            "--dy": `${m.dy}px`,
            "--o": m.o,
          })}
        />
      ))}
    </>
  );
}
