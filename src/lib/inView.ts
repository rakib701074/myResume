/**
 * One shared IntersectionObserver for every scroll-driven animation (Reveal, ReplayOnView).
 * Callbacks fire with `true` when the element is meaningfully visible and `false` once it has fully left
 * the viewport, so animations can replay each time the element comes back.
 */
type Options = { minRatio?: number; minPx?: number };
type Entry = { cb: (visible: boolean) => void; minRatio: number; minPx: number };

const entries = new WeakMap<Element, Entry>();
let io: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver {
  if (!io) {
    io = new IntersectionObserver(
      (list) => {
        for (const e of list) {
          const reg = entries.get(e.target);
          if (!reg) continue;
          if (!e.isIntersecting || e.intersectionRatio === 0) reg.cb(false);
          else if (e.intersectionRatio >= reg.minRatio || e.intersectionRect.height >= reg.minPx) reg.cb(true);
        }
      },
      { threshold: [0, 0.02, 0.05, 0.1, 0.2, 0.3, 0.4, 0.6] },
    );
  }
  return io;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Observe `el`; returns an unsubscribe function. No-op (returns a no-op) without IntersectionObserver. */
export function observeInView(el: Element, cb: (visible: boolean) => void, { minRatio = 0.1, minPx = 120 }: Options = {}): () => void {
  if (typeof IntersectionObserver === "undefined") {
    cb(true);
    return () => {};
  }
  const observer = getObserver();
  entries.set(el, { cb, minRatio, minPx });
  observer.observe(el);
  return () => {
    observer.unobserve(el);
    entries.delete(el);
  };
}
