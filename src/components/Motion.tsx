"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Gives the scene a little depth (it drifts gently against the mouse)
// and a soft light that follows the cursor.
export default function Motion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const light = glow.current;
    if (!el || !light || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let gx = -500;
    let gy = -500;
    let lx = gx;
    let ly = gy;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = -(e.clientX / window.innerWidth - 0.5) * 16;
      ty = -(e.clientY / window.innerHeight - 0.5) * 10;
      gx = e.clientX;
      gy = e.clientY;
      light.style.opacity = "1";
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) light.style.opacity = "0";
    };
    const frame = () => {
      cx += (tx - cx) * 0.045;
      cy += (ty - cy) * 0.045;
      lx += (gx - lx) * 0.18;
      ly += (gy - ly) * 0.18;
      el.style.translate = `${cx.toFixed(2)}px ${cy.toFixed(2)}px`;
      light.style.translate = `${lx.toFixed(1)}px ${ly.toFixed(1)}px`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseout", onOut);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseout", onOut);
    };
  }, []);

  return (
    <>
      <div className="parallax" ref={ref}>
        {children}
      </div>
      <div className="glow" ref={glow} aria-hidden="true" />
    </>
  );
}
