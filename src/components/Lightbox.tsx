"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Click any <img data-zoom> on the page to see it large.
 * Arrow keys / buttons step through the zoomable images of the current page, Esc closes.
 */
export function Lightbox() {
  const [list, setList] = useState<{ src: string; alt: string }[]>([]);
  const [i, setI] = useState(-1);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = i >= 0 && list.length > 0;

  const close = useCallback(() => {
    setI(-1);
    opener.current?.focus?.();
  }, []);
  const step = useCallback((d: number) => setI((n) => (n + d + list.length) % list.length), [list.length]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const img = (e.target as HTMLElement).closest<HTMLImageElement>("img[data-zoom]");
      if (!img) return;
      e.preventDefault();
      const all = [...document.querySelectorAll<HTMLImageElement>("img[data-zoom]")];
      setList(all.map((im) => ({ src: im.currentSrc || im.src, alt: im.alt })));
      setI(Math.max(0, all.indexOf(img)));
      opener.current = img;
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, close, step]);

  const cur = open ? list[i] : null;
  return (
    <div
      className="lightbox"
      data-open={open ? "true" : "false"}
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      aria-hidden={!open}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      {cur ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={cur.src} src={cur.src} alt={cur.alt} />
          <button ref={closeBtn} type="button" className="lb-btn lb-close" onClick={close} aria-label="Close image">
            ×
          </button>
          {list.length > 1 ? (
            <>
              <button type="button" className="lb-btn lb-prev" onClick={() => step(-1)} aria-label="Previous image">
                ‹
              </button>
              <button type="button" className="lb-btn lb-next" onClick={() => step(1)} aria-label="Next image">
                ›
              </button>
              <p className="lb-count" aria-live="polite">
                {i + 1} / {list.length}
              </p>
            </>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
