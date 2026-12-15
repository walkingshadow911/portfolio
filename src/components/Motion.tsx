"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Gives the scene a little depth: it drifts gently against the mouse.
export default function Motion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = -(e.clientX / window.innerWidth - 0.5) * 16;
      ty = -(e.clientY / window.innerHeight - 0.5) * 10;
    };
    const frame = () => {
      cx += (tx - cx) * 0.045;
      cy += (ty - cy) * 0.045;
      el.style.translate = `${cx.toFixed(2)}px ${cy.toFixed(2)}px`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="parallax" ref={ref}>
      {children}
    </div>
  );
}
