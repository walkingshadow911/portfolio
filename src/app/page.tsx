import type { CSSProperties } from "react";
import Image from "next/image";
import observatory from "@/assets/observatory.png";
import { projects } from "@/data/projects";

// Where each thread is tied, in percent of the picture: x, y (the branch) and len (thread length).
// "wide" is for landscape screens, where the whole tree shows; "tall" is for phones,
// where only the right part of the tree fits. t = seconds per swing, so no two threads move together.
const ties: Record<string, { wide: number[]; tall: number[]; t: number[] }> = {
  storemitr: { wide: [44.5, 10.8, 11], tall: [65, 5.4, 26], t: [5.6, 3.4, 2.6] },
  spamgpt: { wide: [58, 13.8, 22.5], tall: [71.2, 34.2, 12], t: [6.4, 3.9, 2.9] },
  knightmare: { wide: [66, 5.3, 16], tall: [76, 36.6, 26], t: [5.1, 3.1, 2.4] },
  vera: { wide: [76, 36.6, 12], tall: [82.5, 38.7, 11], t: [6.9, 4.3, 3.2] },
};

export default function Home() {
  return (
    <main className="sky">
      <h1 className="sr-only">Sakshi Kumari · projects</h1>
      <div className="scene">
        <Image
          src={observatory}
          alt=""
          fill
          preload
          placeholder="blur"
          sizes="(max-aspect-ratio: 1672/941) 178vh, 100vw"
          className="object-cover"
        />
        {projects.map((p, i) => {
          const tie = ties[p.slug];
          if (!tie) return null;
          const [x, y, len] = tie.wide;
          const [px, py, plen] = tie.tall;
          const [t1, t2, t3] = tie.t;
          const style = {
            "--x": x,
            "--y": y,
            "--len": len,
            "--px": px,
            "--py": py,
            "--plen": plen,
            "--t1": `${t1}s`,
            "--t2": `${t2}s`,
            "--t3": `${t3}s`,
            "--d1": `${-i * 1.7}s`,
            "--d2": `${-i * 1.1}s`,
          } as CSSProperties;
          const href = p.app.url ?? p.repo;
          const inner = (
            <>
              <b>{p.name}</b>
              <span>{p.stack.slice(0, 3).join(" · ")}</span>
            </>
          );
          return (
            <div key={p.slug} className="thread" style={style}>
              <div className="lower">
                {href ? (
                  <a className="tag" href={href} target="_blank" rel="noopener noreferrer">
                    {inner}
                  </a>
                ) : (
                  <div className="tag">{inner}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
