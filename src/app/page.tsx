import Image from "next/image";
import observatory from "@/assets/observatory.png";
import Ambience from "@/components/Ambience";
import Motion from "@/components/Motion";
import Threads, { type Item } from "@/components/Threads";
import { projects } from "@/data/projects";

const items: Item[] = projects.map((p) => ({
  slug: p.slug,
  name: p.name,
  stack: p.stack.slice(0, 3),
  href: p.app.url ?? p.repo,
}));

export default function Home() {
  return (
    <main className="sky">
      <h1 className="sr-only">Sakshi Kumari · projects</h1>
      <Motion>
        <div className="scene">
          <Image
            src={observatory}
            alt=""
            fill
            preload
            draggable={false}
            quality={92}
            placeholder="blur"
            sizes="(max-aspect-ratio: 1672/941) 178vh, 100vw"
            className="object-cover"
          />
          <Ambience />
          <Threads items={items} />
        </div>
      </Motion>
      <div className="vignette" aria-hidden="true" />
    </main>
  );
}
