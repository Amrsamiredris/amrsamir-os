"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Desktop-like behaviour for a routed window, without turning the route into client state:
 *  - Esc closes the window (goes to `closeHref`), unless the lightbox is open or you're typing
 *  - double-click the title bar to zoom the window to the full desktop (and back)
 *  - each page inside the window fades in when you switch pages from the sidebar
 */
export function WindowBehaviour({ closeHref, stageSelector = ".door-stage" }: { closeHref: string; stageSelector?: string }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    router.prefetch(closeHref);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (document.querySelector(".lightbox[data-open='true']")) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      router.push(closeHref);
    };
    const stage = document.querySelector<HTMLElement>(stageSelector);
    const bar = stage?.querySelector<HTMLElement>(".win-bar");
    const onDbl = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("a, button")) return;
      if (!stage) return;
      stage.dataset.max = stage.dataset.max === "true" ? "false" : "true";
    };
    window.addEventListener("keydown", onKey);
    bar?.addEventListener("dblclick", onDbl);
    return () => {
      window.removeEventListener("keydown", onKey);
      bar?.removeEventListener("dblclick", onDbl);
    };
  }, [router, closeHref, stageSelector]);

  // Re-trigger the page fade on in-window navigation and start each page at the top.
  useEffect(() => {
    const el = document.querySelector<HTMLElement>(`${stageSelector} .door-content`);
    const scroller = document.querySelector<HTMLElement>(`${stageSelector} .door-scroll`);
    if (scroller) scroller.scrollTop = 0;
    if (!el) return;
    el.classList.remove("page-in");
    void el.offsetWidth; // restart the CSS animation
    el.classList.add("page-in");
  }, [pathname, stageSelector]);

  return null;
}
