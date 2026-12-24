export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (k: number) => k * k * (3 - 2 * k);
/** One frame of a critically damped spring: no overshoot, and no sudden change of speed when the goal moves. Gives the new gap to the goal and the new speed. */
export function spring(gap: number, speed: number, settle: number, dt: number): [number, number] {
  const w = 2 / settle;
  const e = Math.exp(-w * dt);
  const t = (speed + w * gap) * dt;
  return [(gap + t) * e, (speed - w * t) * e];
}
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
