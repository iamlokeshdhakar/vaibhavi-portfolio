import { advance, gliding } from "@/lib/glide";
import { clamp, lerp, smooth } from "@/lib/util";
import { flatten } from "./path";
import { box, DOTTED, tangle, type DrawingName } from "./drawings";

export const N = 1000;
const TAIL = 90;
/** World units from the top of the screen to the bottom. */
export const VIEW = 6;
/** How far the eye is from the wall the drawing hangs on, in the same units. */
export const DEPTH = VIEW / 2 / Math.tan((30 * Math.PI) / 360);

/** Where a section keeps its picture on a wide screen. On a tall one it always sits above the words, except "hold". */
export type Frame = "right" | "left" | "center" | "hold" | "full";
export type Stage = { el: HTMLElement; steps: DrawingName[]; ground: string; line: string; frame: Frame };
export type Live = Stage & { top: number; height: number; pick: number | null };
type Shape = { points: Float32Array; radius: number; dots: [number, number][] };

/**
 * One thread for the whole site. The page lists the drawings it wants, in
 * order; scrolling pulls the same thousand points from one to the next.
 * This class only knows where the thread is. How it looks is up to
 * LineWorld (2D, for every device) and ThreadWorld (3D, for strong ones).
 */
export abstract class Thread {
  protected at = new Float32Array(N * 3);
  protected knobs = [0, 1].map(() => ({ x: 0, y: 0, size: 0 }));
  protected stages: Live[] = [];
  protected w = 1;
  protected h = 1;
  protected vw = 1;
  protected radius = 0.08;
  protected x = 0;
  protected y = 0;
  protected fresh = true;
  /** Whether the tangle sways by itself, which means drawing all the time. */
  protected sway = true;
  /** Draw every frame, or every second one on a device that can't keep up. */
  protected skip = 0;
  private odd = 0;
  private raw = new Map<string, Float32Array>();
  private shapes = new Map<string, Shape>();
  private raf = 0;
  private last = 0;
  /** The scroll position the drawing follows. It is the page's own, minus any stutter. */
  private flow = 0;
  /** 1 when the points sit exactly where the scroll puts them. It drops when they have to travel to a new drawing. */
  private grip = 1;
  private pace = new Pace();
  private time = 0;
  private tx = 0;
  private ty = 0;
  private tug = 0;
  private near = false;
  private gone = false;
  /** Milliseconds the drawing trails native scrolling, to even it out. */
  private lag = matchMedia("(pointer: coarse)").matches ? 70 : 40;
  private still = matchMedia("(prefers-reduced-motion: reduce)");

  constructor(
    private ruler: HTMLElement,
    private onFirst: () => void,
  ) {
    addEventListener("resize", this.resize);
    addEventListener("scroll", this.wake, { passive: true });
    if (matchMedia("(hover: hover)").matches) {
      addEventListener("pointermove", this.pointer, { passive: true });
      document.documentElement.addEventListener("pointerleave", this.leave);
    }
    document.addEventListener("visibilitychange", this.wake);
  }
  /** The screen has a new width or height. */
  protected abstract sized(): void;
  protected abstract draw(seen: Live[], y: number): void;
  /** How many times something can be given up, least noticeable first. */
  protected abstract readonly steps: number;
  /** Draw at this level from now on: 0 is the best. */
  protected abstract quality(level: number): void;
  /** Still slow at the lowest level. */
  protected hopeless() {}

  bind(stages: Stage[]) {
    this.stages = stages.map((s) => ({ ...s, top: 0, height: 0, pick: null }));
    this.wake();
  }
  /** Hold one drawing of a section, whatever the scroll says. null lets go. */
  pick(el: HTMLElement | null, step: number | null) {
    const s = this.stages.find((x) => x.el === el);
    if (s && s.pick !== step) {
      s.pick = step;
      this.grip = 0;
    }
    this.wake();
  }
  pluck() {
    this.tug = 1;
    this.wake();
  }

  /** Evenly spaced points along the drawing itself, with a fixed share kept for the two tails. */
  private sample(name: string) {
    let hit = this.raw.get(name);
    if (hit) return hit;
    const { d, scale = 1, shift = [0, 0] } = DOTTED[name];
    const path = flatten(d);
    const len = path.total;
    const p = (l: number): [number, number] => {
      const [x, y] = path.point(l);
      return [(x + shift[0]) * scale, -(y + shift[1]) * scale];
    };
    const edge = name === "signature" ? 520 : name === "phone" ? 157 : 340;
    let a = 0;
    let b = len;
    while (a < len / 2 && p(a)[0] < -edge) a += 6;
    while (b > len / 2 && p(b)[0] > edge) b -= 6;
    hit = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) {
      const l = i < TAIL ? (a * i) / TAIL : i >= N - TAIL ? b + ((len - b) * (i - (N - TAIL))) / (TAIL - 1) : a + ((b - a) * (i - TAIL)) / (N - 2 * TAIL);
      hit.set(p(l), i * 2);
    }
    // Round the corners a little, the way a real cord turns.
    for (let r = 0; r < 5; r++) for (let i = 1; i < N - 1; i++) for (const k of [0, 1]) hit[i * 2 + k] = (hit[i * 2 + k] * 2 + hit[i * 2 - 2 + k] + hit[i * 2 + 2 + k]) / 4;
    this.raw.set(name, hit);
    return hit;
  }

  /** Places a drawing in the free part of the screen: beside the words when wide, above them when tall. */
  private shape(name: DrawingName, place: Frame): Shape {
    const id = `${name}|${place}`;
    let s = this.shapes.get(id);
    if (s) return s;
    const wide = this.w > this.h * 0.95;
    const points = new Float32Array(N * 3);
    const frame = framed(place, wide, this.vw, this.h < (wide ? 480 : 640));
    let radius: number;
    let dots: [number, number][] = [];
    if (name === "tangle") {
      const k = Math.min(frame.w / 4.6, frame.h / 4);
      radius = 0.1 * Math.max(0.7, k);
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1);
        const [tx, ty, tz] = tangle(u);
        const e = smooth(clamp((u - 0.07) / 0.1)) * smooth(clamp((0.93 - u) / 0.1));
        const kx = frame.x + k * tx;
        const ky = frame.y + k * ty;
        const kz = k * tz;
        points.set([lerp(frame.x, kx, e), lerp(frame.y, ky, e), lerp(0, kz, e)], i * 3);
      }
    } else {
      const raw = this.sample(name);
      const [bw, bh] = box(name);
      const k = Math.min(frame.w / bw, frame.h / bh);
      radius = clamp(11 * k, 0.03, 0.085) * (name === "signature" ? 0.8 : 1);
      dots = (DOTTED[name].dots ?? []).map(([x, y]) => {
        const { scale = 1, shift = [0, 0] } = DOTTED[name];
        return [frame.x + (x + shift[0]) * scale * k, frame.y - (y + shift[1]) * scale * k];
      });
      for (let i = 0; i < N; i++) {
        // Crossing strands pass over each other instead of through.
        const z = name === "knot0" ? 0 : Math.sin(i * 0.052) * radius * 0.9 + (i / N - 0.5) * radius * 5;
        points.set([frame.x + raw[i * 2] * k, frame.y + raw[i * 2 + 1] * k, z], i * 3);
      }
    }
    if (name !== "knot0") this.tails(points, name, place, wide);
    s = { points, radius, dots };
    this.shapes.set(id, s);
    return s;
  }

  /**
   * The thread always comes from one edge of the screen and leaves by the other.
   * On wide screens it runs in low, under the words, and swings up to the drawing.
   */
  private tails(points: Float32Array, name: DrawingName, place: Frame, wide: boolean) {
    const first = name === "tangle" ? Math.round(N * 0.15) : TAIL;
    const edge = this.vw / 2 + 1.5;
    const low = -VIEW * 0.445;
    const draw = (from: number, step: number, dir: number, under: boolean) => {
      const at = (i: number) => [points[(from + i * step) * 3], points[(from + i * step) * 3 + 1], points[(from + i * step) * 3 + 2]];
      const [x, y, z] = at(first);
      const [x2, y2] = at(first + 5);
      const l = Math.hypot(x - x2, y - y2) || 1;
      const hx = (x - x2) / l;
      const hy = (y - y2) / l;
      const out = dir * edge;
      const reach = Math.abs(out - x);
      const flat = under ? low : clamp(y + hy * 0.6 - 0.12, -VIEW * 0.42, VIEW * (this.h < 480 ? 0.3 : 0.36));
      // The climb stays in the gap between the words and the drawing.
      const run = under ? clamp((x - this.vw * 0.065) * -dir, 0.75, 2.4) : reach;
      const h = under ? Math.min(0.9, run * 0.45) : Math.min(1.1, reach * 0.4);
      // One S-curve from the drawing to the low line, then straight on to the edge.
      const p = [[x, y], [x + hx * h, Math.min(y + hy * h, VIEW * (this.h < 480 ? 0.32 : 0.38))], [x + dir * run * (under ? 0.4 : 0.6), flat], [x + dir * run, flat]];
      const path: number[][] = [];
      for (let j = 0; j <= 80; j++) {
        const t = j / 80;
        const m = 1 - t;
        path.push([0, 1].map((c) => m * m * m * p[0][c] + 3 * m * m * t * p[1][c] + 3 * m * t * t * p[2][c] + t * t * t * p[3][c]));
      }
      path.push([out, flat]);
      const run2 = [0];
      for (let j = 1; j < path.length; j++) run2.push(run2[j - 1] + Math.hypot(path[j][0] - path[j - 1][0], path[j][1] - path[j - 1][1]));
      const total = run2[run2.length - 1];
      for (let i = 0; i < first; i++) {
        const want = (total * (first - i)) / first;
        let j = 1;
        while (j < path.length - 1 && run2[j] < want) j++;
        const f = clamp((want - run2[j - 1]) / (run2[j] - run2[j - 1] || 1));
        const o = (from + i * step) * 3;
        points[o] = lerp(path[j - 1][0], path[j][0], f);
        points[o + 1] = lerp(path[j - 1][1], path[j][1], f);
        points[o + 2] = lerp(-0.4, z, smooth(i / first));
      }
      // Ease the join.
      for (let k = 0; k < 24; k++)
        for (let i = first - 10; i < first + 10; i++) {
          const o = (from + i * step) * 3;
          for (const c of [0, 1, 2]) points[o + c] = (points[o + c] * 2 + points[o - 3 + c] + points[o + 3 + c]) / 4;
        }
    };
    draw(0, 1, -1, wide && place !== "left" && place !== "center");
    draw(N - 1, -1, 1, wide && place === "left");
  }

  protected resize = () => {
    // A phone's address bar changes the window height as you scroll. The ruler is 100lvh, which doesn't move.
    const w = document.documentElement.clientWidth;
    const h = this.ruler.offsetHeight || innerHeight;
    if (w === this.w && h === this.h) return this.wake();
    this.w = w;
    this.h = h;
    this.vw = (VIEW * w) / h;
    this.shapes.clear();
    this.fresh = true;
    this.pace.wait(800);
    this.sized();
    this.wake();
  };
  private pointer = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    this.tx = (e.clientX / this.w) * 2 - 1;
    this.ty = (e.clientY / this.h) * 2 - 1;
    this.near = true;
    this.wake();
  };
  private leave = () => {
    this.near = false;
    this.wake();
  };
  wake = () => {
    if (this.raf || document.hidden || this.gone) return;
    this.last = 0;
    this.raf = requestAnimationFrame(this.tick);
  };

  /** Which two drawings the scroll is between, and how far along. */
  private where(y: number) {
    const marks: { name: DrawingName; frame: Frame; at: number }[] = [];
    // A phone outline is always held, whatever the section does with its other drawings.
    const put = (s: Live, name: DrawingName): Frame => (name === "frame" && s.frame !== "full" ? "hold" : s.frame);
    for (const s of this.stages) {
      const run = Math.max(0, s.height - this.h);
      if (s.pick !== null && s.top < y + this.h * 0.5 && s.top + s.height > y + this.h * 0.5) return { a: s.steps[s.pick], b: s.steps[s.pick], af: put(s, s.steps[s.pick]), bf: put(s, s.steps[s.pick]), k: 0 };
      s.steps.forEach((name, i) => marks.push({ name, frame: put(s, name), at: s.top + (run * (i + 0.5)) / s.steps.length }));
    }
    let i = 0;
    while (i < marks.length - 1 && marks[i + 1].at <= y) i++;
    const a = marks[i];
    const b = marks[Math.min(i + 1, marks.length - 1)];
    const k = b.at > a.at ? clamp(((y - a.at) / (b.at - a.at) - 0.2) / 0.6) : 0;
    return { a: a.name, b: b.name, af: a.frame, bf: b.frame, k };
  }

  private tick = (now: number) => {
    this.raf = 0;
    if (this.gone || document.hidden || !this.stages.length) return;
    if (this.skip && !this.fresh && (this.odd = 1 - this.odd)) {
      this.raf = requestAnimationFrame(this.tick);
      return;
    }
    const ms = this.last ? now - this.last : 16.7;
    this.last = now;
    const still = this.still.matches;
    advance(now);
    if (!this.fresh) {
      const level = this.pace.read(ms / (1 + this.skip), now, this.steps);
      if (level === null) this.hopeless();
      else if (level >= 0) this.quality(level);
      if (this.gone) return;
    }
    const f = Math.min(6, ms / 16.7);
    if (!still) this.time += Math.min(0.1, ms / 1000);
    const pace = (k: number) => (still || this.fresh ? 1 : 1 - Math.pow(1 - k, f));
    const y = scrollY;
    if (still || this.fresh || gliding()) this.flow = y;
    else if (Math.abs(y - this.flow) > this.h * 1.3) {
      this.flow = y;
      this.grip = 0;
    } else this.flow = lerp(this.flow, y, 1 - Math.exp(-ms / this.lag));
    this.grip = Math.min(1, this.grip + ms / 800);
    this.stages.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      s.top = r.top + y;
      s.height = r.height;
    });
    const seen = this.stages.filter((s) => s.top < y + this.h - 0.5 && s.top + s.height > y + 0.5);
    if (!seen.length) return;

    const w = this.where(this.flow);
    const A = this.shape(w.a, w.af);
    const B = this.shape(w.b, w.bf);
    const loose = still || !this.sway ? 0 : (w.a === "tangle" ? 1 - w.k : 0) + (w.b === "tangle" ? w.k : 0);
    this.tug = still ? 0 : this.tug * Math.pow(0.94, f);
    const e1 = pace(lerp(0.06, 1, this.grip ** 3));
    let far = 0;
    const { at, time } = this;
    // The cord gives way around the pointer.
    const px = (this.tx * this.vw) / 2;
    const py = (-this.ty * VIEW) / 2;
    const reach = still || !this.near ? 0 : 0.75;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const o = i * 3;
      const mid = 1 - Math.abs(u - 0.5) * 2;
      const k = smooth(clamp(w.k * 1.32 - mid * 0.32));
      const lift = Math.sin(k * Math.PI);
      const s = loose * 0.09;
      let x = lerp(A.points[o], B.points[o], k) + Math.sin(time * 0.5 + u * 19) * s;
      let yy = lerp(A.points[o + 1], B.points[o + 1], k) + Math.cos(time * 0.43 + u * 23) * s + (this.tug > 0.003 ? Math.sin(u * 70 - time * 26) * this.tug * 0.16 * mid : 0);
      let z = lerp(A.points[o + 2], B.points[o + 2], k) + lift * (0.35 + Math.sin(u * 47) * 0.6);
      if (reach) {
        const dx = x - px;
        const dy = yy - py;
        const d = Math.hypot(dx, dy);
        if (d < reach) {
          const push = (1 - d / reach) ** 2 * 0.42;
          x += (dx / (d || 1)) * push;
          yy += (dy / (d || 1)) * push;
          z += push * 0.9;
        }
      }
      far = Math.max(far, Math.abs(x - at[o]), Math.abs(yy - at[o + 1]), Math.abs(z - at[o + 2]));
      at[o] += (x - at[o]) * e1;
      at[o + 1] += (yy - at[o + 1]) * e1;
      at[o + 2] += (z - at[o + 2]) * e1;
    }
    this.radius = lerp(this.radius, lerp(A.radius, B.radius, w.k), e1);
    const D = w.k < 0.5 ? A : B;
    const settled = clamp(1 - Math.abs(w.k < 0.5 ? w.k : 1 - w.k) * 5) * (far < 0.25 ? 1 : 0);
    this.knobs.forEach((m, i) => {
      const p = D.dots[i];
      if (p) [m.x, m.y] = p;
      m.size = lerp(m.size, p ? settled * this.radius * 1.5 : 0, pace(0.2));
    });
    this.x = lerp(this.x, still ? 0 : this.tx, pace(0.06));
    this.y = lerp(this.y, still ? 0 : this.ty, pace(0.06));
    this.draw(seen, y);
    if (this.fresh) {
      this.fresh = false;
      this.onFirst();
    }
    const drift = Math.abs(this.x - (still ? 0 : this.tx)) + Math.abs(this.y - (still ? 0 : this.ty));
    const busy = far > 0.004 || drift > 0.002 || this.tug > 0.003 || this.grip < 1 || Math.abs(y - this.flow) > 0.2;
    if (busy || loose > 0) this.raf = requestAnimationFrame(this.tick);
    else this.last = 0;
  };

  destroy() {
    this.gone = true;
    cancelAnimationFrame(this.raf);
    removeEventListener("resize", this.resize);
    removeEventListener("scroll", this.wake);
    removeEventListener("pointermove", this.pointer);
    document.documentElement.removeEventListener("pointerleave", this.leave);
    document.removeEventListener("visibilitychange", this.wake);
  }
}

/** Watches how fast frames come and picks a level. It ignores start-up and single hiccups, and gives quality back. */
class Pace {
  private level = 0;
  private ready = 0;
  private times: number[] = [];
  private good = 0;
  private need = 4;
  private rose = 0;
  /** Whether this screen turned out to run at 30 frames a second whatever is drawn. */
  private saver = false;
  private hung = 0;
  constructor() {
    this.wait(2500);
  }
  wait(ms: number) {
    this.ready = Math.max(this.ready, performance.now() + ms);
    this.times.length = 0;
  }
  /** The new level, -1 for no change, or null when nothing is left to give up. */
  read(ms: number, now: number, steps: number) {
    if (now < this.ready) return -1;
    // One long pause is the computer doing something else. Several in a row are not.
    this.hung = ms > 120 ? this.hung + 1 : 0;
    if (ms > 120 && this.hung < 4) return -1;
    if (this.hung > 11) return null;
    this.times.push(ms);
    if (this.times.length < 40) return -1;
    const t = this.times.sort((a, b) => a - b);
    const mid = t[20];
    // Exactly 30 frames a second, without wobble, can be a power-saving screen rather than a slow computer.
    // If giving things up changes nothing, it is, and everything comes back.
    const steady = mid > 31 && mid < 35 && t[35] - t[4] < 3;
    this.times = [];
    if (steady && !this.saver && this.level >= Math.min(3, steps)) {
      this.saver = true;
      this.wait(300);
      return (this.level = 0);
    }
    if (mid > 21 && !(steady && this.saver)) {
      this.good = 0;
      if (now - this.rose < 5000) this.need = Math.min(64, this.need * 3);
      if (this.level >= steps) return mid > 34 ? null : -1;
      this.wait(300);
      // When it is really slow, don't try every step.
      return (this.level = Math.min(steps, this.level + (mid > 40 ? 2 : 1)));
    }
    // Only give quality back when there is clearly room for it.
    if (mid > 18.5) this.good = 0;
    else if (this.level && ++this.good >= this.need) {
      this.good = 0;
      this.rose = now;
      this.wait(300);
      return --this.level;
    }
    return -1;
  }
}

/** Centre and size of the picture, in world units. globals.css uses the same numbers for .art and .held. */
export function framed(place: Frame, wide: boolean, vw: number, short: boolean) {
  const held = place === "hold" || place === "full";
  if (!wide) {
    if (place === "full") return { x: 0, y: VIEW * (short ? -0.03 : 0.01), w: vw, h: VIEW * (short ? 0.78 : 0.86) };
    if (held) return { x: 0, y: VIEW * (short ? 0.17 : 0.145), w: vw, h: VIEW * (short ? 0.46 : 0.57) };
    return { x: 0, y: VIEW * (short ? 0.19 : 0.2), w: vw * 0.88, h: VIEW * (short ? 0.37 : 0.4) };
  }
  if (held) return { x: vw * 0.235, y: VIEW * (short ? -0.055 : -0.02), w: vw * 0.44, h: VIEW * (short ? 0.76 : 0.84) };
  if (place === "center") return { x: 0, y: VIEW * (short ? 0.1 : 0.14), w: vw * 0.86, h: VIEW * (short ? 0.44 : 0.5) };
  return { x: vw * (place === "left" ? -0.235 : 0.235), y: VIEW * (short ? -0.02 : 0.02), w: vw * 0.4, h: VIEW * (short ? 0.64 : 0.7) };
}
