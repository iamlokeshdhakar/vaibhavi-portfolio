import { advance } from "./glide";
import { calm, clamp, spring } from "./util";

/** Seconds the drawings take to catch up with the page. Higher is calmer, lower is tighter. */
const EASE = 0.28;
/** The fastest the drawings ever play, in screens of scroll a second. */
const TOP = 1.4;
/**
 * The scroll position that drawings and words follow. The page itself moves as fast as the hand does; this comes
 * after it with a speed that builds and fades, so a quick flick doesn't whip the thread from one drawing to the next.
 */
export const eased = { y: 0, jumps: 0 };
let speed = 0;
let last = 0;
/** Moves it on by one frame. Whoever draws first calls it; later calls in the same frame change nothing. */
export function follow(now: number) {
  if (now === last) return;
  const ms = now - last;
  last = now;
  advance(now);
  const gap = eased.y - scrollY;
  const far = Math.abs(gap) > innerHeight * 1.3;
  // Too far behind to play everything in between: go straight there, and let the thread travel to its new drawing.
  if (far) eased.jumps++;
  if (far || calm() || (Math.abs(gap) < 0.3 && Math.abs(speed) < 8)) {
    eased.y = scrollY;
    speed = 0;
    return;
  }
  // A spring that only feels part of a long pull settles at a steady speed.
  const most = TOP * innerHeight * EASE;
  const pull = clamp(gap, -most, most);
  const [left, v] = spring(pull, speed, EASE, ms > 100 ? 1 / 60 : Math.min(0.05, ms / 1000));
  eased.y += left - pull;
  speed = v;
}

/** One scroll listener for the whole page. Everyone is told once a frame, before the screen is painted, until the eased position has arrived. */
const all = new Set<() => void>();
let raf = 0;
const run = (now: number) => {
  raf = 0;
  follow(now);
  all.forEach((f) => f());
  if (all.size && eased.y !== scrollY) soon();
};
const soon = () => {
  raf ||= requestAnimationFrame(run);
};
export function onScroll(f: () => void) {
  if (!all.size) {
    eased.y = scrollY;
    speed = 0;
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
