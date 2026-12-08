"use client";

import { Fragment, useRef } from "react";

/**
 * Letters lift and grow as the pointer passes over them (mouse/pen only).
 * Screen readers get the plain text; the per-letter spans are hidden from them.
 * Words stay unbroken so line-wrapping is identical to plain text.
 */
export function MagneticText({ text, reach = 140, grow = 0.18 }: { text: string; reach?: number; grow?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  const move = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ref.current.querySelectorAll<HTMLElement>(".mag-l").forEach((l) => {
      const r = l.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const t = Math.max(0, 1 - Math.hypot(dx, dy * 1.6) / reach);
      const ease = t * t * (3 - 2 * t);
      l.style.transform = ease ? `translateY(${(-ease * 0.06).toFixed(3)}em) scale(${(1 + ease * grow).toFixed(3)})` : "";
      l.style.marginInline = ease ? `${(ease * grow * 0.22).toFixed(3)}em` : ""; // push neighbours apart
      l.dataset.hot = ease > 0.6 ? "true" : "false";
    });
  };
  const leave = () => {
    ref.current?.querySelectorAll<HTMLElement>(".mag-l").forEach((l) => {
      l.style.transform = "";
      l.style.marginInline = "";
      l.dataset.hot = "false";
    });
  };

  const words = text.split(" ");
  return (
    <span ref={ref} className="mag" onPointerMove={move} onPointerLeave={leave}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, wi) => (
          <Fragment key={wi}>
            <span className="mag-w">
              {[...w].map((ch, ci) => (
                <span key={ci} className="mag-l">
                  {ch}
                </span>
              ))}
            </span>
            {wi < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </span>
  );
}
