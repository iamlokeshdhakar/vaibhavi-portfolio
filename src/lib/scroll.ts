/** One scroll listener for the whole page. Everyone is told once a frame, before the screen is painted. */
const all = new Set<() => void>();
let raf = 0;
const run = () => {
  raf = 0;
  all.forEach((f) => f());
};
const soon = () => {
  raf ||= requestAnimationFrame(run);
};
export function onScroll(f: () => void) {
  if (!all.size) {
    addEventListener("scroll", soon, { passive: true });
    addEventListener("resize", soon);
  }
  all.add(f);
  f();
  return () => {
    all.delete(f);
    if (all.size) return;
    removeEventListener("scroll", soon);
    removeEventListener("resize", soon);
  };
}
