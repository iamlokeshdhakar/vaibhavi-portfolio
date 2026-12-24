import { calm } from "./util";

/**
 * Mouse wheels scroll in steps. This turns the steps into one continuous movement, with speed that builds and
 * fades instead of jumping. Trackpads and touch screens are smooth already and are left alone, and so are the
 * keyboard, the scrollbar, links and find in page: anything else that moves the page ends the glide.
 */
const SETTLE = 0.17;
let on = false;
let goal = 0;
let pos = 0;
let speed = 0;
let put = 0;
let last = 0;
let raf = 0;
let pad = 0;

export const gliding = () => on;
const stop = () => {
  on = false;
  speed = 0;
  cancelAnimationFrame(raf);
};

/** Moves the page to where it should be at this frame. Whoever draws first calls it, so page and drawing always agree. */
export function advance(now: number) {
  if (!on || now === last) return;
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
  last = now;
  if (Math.abs(scrollY - put) > 2) return stop();
  // A critically damped spring: no overshoot, and no sudden change of speed when another step arrives.
  const w = 2 / SETTLE;
  const x = w * dt;
  const e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const gap = pos - goal;
  const t = (speed + w * gap) * dt;
  speed = (speed - w * t) * e;
  pos = goal + (gap + t) * e;
  if (Math.abs(pos - goal) < 0.3 && Math.abs(speed) < 8) pos = goal;
  scrollTo({ top: pos, behavior: "instant" });
  put = scrollY;
  if (pos === goal) stop();
}
const frame = (now: number) => {
  advance(now);
  if (on) raf = requestAnimationFrame(frame);
};

/** Wheel steps come in multiples of 120. Trackpads report three times their distance, or odd amounts. */
function stepped(e: WheelEvent) {
  if (e.deltaMode) return true;
  const raw = Math.abs((e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY ?? 0);
  return raw >= 120 && raw % 120 === 0 && Math.abs(raw - 3 * Math.abs(e.deltaY)) > 1;
}

function wheel(e: WheelEvent) {
  if (e.defaultPrevented || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || document.documentElement.style.overflow === "hidden") return;
  if (e.timeStamp - pad < 200 || !stepped(e)) {
    pad = e.timeStamp;
    if (on) stop();
    return;
  }
  const end = document.documentElement.scrollHeight - innerHeight;
  const from = on ? goal : scrollY;
  const unit = e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? innerHeight * 0.9 : 1;
  const to = Math.min(end, Math.max(0, from + e.deltaY * unit));
  // At the top and bottom, let the step through to whatever is around the page.
  if (to === from && !on) return;
  e.preventDefault();
  goal = to;
  if (on) return;
  on = true;
  pos = put = scrollY;
  speed = last = 0;
  raf = requestAnimationFrame(frame);
}

export function glide() {
  if (calm() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  const ends = ["pointerdown", "keydown", "touchstart"] as const;
  addEventListener("wheel", wheel, { passive: false });
  ends.forEach((n) => addEventListener(n, stop, { passive: true }));
  return () => {
    stop();
    removeEventListener("wheel", wheel);
    ends.forEach((n) => removeEventListener(n, stop));
  };
}
