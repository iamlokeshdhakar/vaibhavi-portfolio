import { clamp } from "@/lib/util";
import { DEPTH, N, Thread, VIEW, type Live } from "./thread";

const COUNT = Math.ceil(N / 2) + 1;
const PIECE = 9;
/** Size of the shadow canvas compared with the screen. */
const SOFT = 0.2;
type Inks = { rim: string; body: string; band: string; shine: string; shadow: string; coats: Coat[] };
/** One layer of paint: its colour, its width and how far it sits toward the lamp, both in cord radii. */
type Coat = [color: string, width: number, shift: number];
/** How the cord goes from its dark edge to its shine: position, brightness (below 0 is darker, above is lighter). */
const TONES = [[0, -0.5], [0.1, -0.26], [0.26, -0.05], [0.5, 0], [0.7, 0.08], [0.84, 0.22], [0.92, 0.42], [1, 0.9]];
const COATS = 9;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: number[], b: number, k: number) => `rgb(${a.map((v) => Math.round(v + (b - v) * k)).join(" ")})`;
function inks(line: string, ground: string): Inks {
  const c = rgb(line);
  const pale = c[1] > 200;
  const dark = rgb(ground)[1] < 100;
  const coats = Array.from({ length: COATS }, (_, i): Coat => {
    const t = i / (COATS - 1);
    const n = Math.max(1, TONES.findIndex((o) => o[0] >= t));
    const [a, b] = [TONES[n - 1], TONES[n]];
    const v = a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]);
    const k = v < 0 ? v * (pale ? 0.62 : 1) : v * (pale ? 1.1 : 0.92);
    return [mix(c, k < 0 ? 0 : 255, Math.min(1, Math.abs(k))), 2.1 * (1 - t) ** 0.8 + 0.16, 0.56 * t];
  });
  return { coats, rim: mix(c, 0, pale ? 0.3 : 0.48), body: mix(c, 0, pale ? 0.04 : 0.04), band: mix(c, 255, pale ? 0.5 : 0.24), shine: `rgb(255 255 255 / ${pale ? 0.9 : 0.62})`, shadow: dark ? "rgb(0 0 0 / 0.36)" : "rgb(60 2 10 / 0.12)" };
}

/**
 * The thread painted in 2D: a dark rim, the colour, a lighter band and a line of
 * shine, with a shadow on the wall. No WebGL and no library. Every section on screen has its own
 * canvas, cut off by the section itself, so the colours change exactly at the edge however fast you scroll.
 */
export class LineWorld extends Thread {
  /** The tangle still floats, but the browser moves the finished picture (see .wall canvas in globals.css). */
  protected sway = false;
  private pool: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; dim: CanvasRenderingContext2D; home: HTMLElement | null }[] = [];
  private paints = new Map<string, Inks>();
  private px = new Float32Array(COUNT);
  private py = new Float32Array(COUNT);
  private pz = new Float32Array(COUNT);
  private sx = new Float32Array(COUNT);
  private sy = new Float32Array(COUNT);
  /** Computers get many thin coats of paint, so the cord looks round. Phones get four. */
  private rich = !matchMedia("(pointer: coarse)").matches;
  private fine = this.rich;
  /** What gives way when frames come slowly: sharpness, then the thin coats, then every other frame. */
  private ladder = this.rich ? [[1, 1, 0], [0.8, 1, 0], [0.8, 0, 0], [0.67, 0, 0], [0.67, 0, 1]] : [[1, 0, 0], [0.67, 0, 0], [0.67, 0, 1]];
  protected readonly steps = this.ladder.length - 1;
  private dpr = 1;
  private share = 1;

  constructor(ruler: HTMLElement, onFirst: () => void) {
    super(ruler, onFirst);
    for (let i = 0; i < 2; i++) {
      // Drawn by the processor on purpose. Many phone graphics chips are slow at curved strokes, and this costs the same everywhere.
      const [dim, ctx] = [0, 1].map(() => document.createElement("canvas").getContext("2d", { willReadFrequently: true }));
      if (!ctx || !dim) throw new Error("no canvas");
      this.pool.push({ canvas: ctx.canvas, ctx, dim, home: null });
    }
    this.resize();
  }

  protected sized() {
    // Sharp on a computer, a little less on a phone, and never more than five million dots.
    const top = matchMedia("(pointer: coarse)").matches ? Math.min(devicePixelRatio, 1.5) : clamp(devicePixelRatio, 1.5, 2);
    this.dpr = Math.max(Math.min(1, devicePixelRatio), Math.min(top, Math.sqrt(5e6 / (this.w * this.h))) * this.share);
    for (const p of this.pool) {
      p.canvas.width = Math.round(this.w * this.dpr);
      p.canvas.height = Math.round(this.h * this.dpr);
      p.dim.canvas.width = Math.ceil(this.w * SOFT);
      p.dim.canvas.height = Math.ceil(this.h * SOFT);
    }
  }
  protected quality(level: number) {
    const [share, fine, skip] = this.ladder[level];
    this.share = share;
    this.fine = !!fine;
    this.skip = skip;
    this.sized();
  }

  /** A canvas already in this section, or one from a section that has left the screen. */
  private sheet(s: Live, seen: Live[]) {
    const wall = s.el.querySelector<HTMLElement>(".wall");
    if (!wall) return null;
    let p = this.pool.find((c) => c.home === wall);
    if (!p) {
      const taken = seen.map((o) => o.el.querySelector(".wall"));
      p = this.pool.find((c) => !taken.includes(c.home));
      if (!p) return null;
      p.home = wall;
      wall.append(p.dim.canvas, p.canvas);
    }
    return p;
  }

  protected draw(seen: Live[], y: number) {
    const { at, px, py, pz, sx, sy } = this;
    const scale = this.h / VIEW;
    const back = DEPTH / (DEPTH + 1.7);
    const cx = this.w / 2;
    const cy = this.h / 2;
    // Fewer points on small screens, where the steps are shorter anyway.
    const step = this.w > 700 ? 2 : 3;
    const count = Math.ceil(N / step) + 1;
    for (let j = 0; j < count; j++) {
      const o = Math.min(N - 1, j * step) * 3;
      const z = at[o + 2];
      const p = (DEPTH / (DEPTH - z)) * scale;
      px[j] = cx + at[o] * p;
      py[j] = cy - at[o + 1] * p;
      pz[j] = z;
      // The lamp hangs up and to the left, so the shadow falls down and to the right.
      sx[j] = cx + (at[o] + (z + 1.7) * 0.43) * back * scale;
      sy[j] = cy - (at[o + 1] - (z + 1.7)) * back * scale;
    }
    const r = this.radius * scale;
    const over = this.crossings(count, r);

    for (const s of seen) {
      const sheet = this.sheet(s, seen);
      if (!sheet) continue;
      const g = sheet.ctx;
      const ink = this.ink(s);
      const top = Math.max(0, s.top - y) - 60;
      const end = Math.min(this.h, s.top + s.height - y) + 60;
      g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      g.clearRect(0, 0, this.w, this.h);
      // The shadow is painted small and stretched, which softens it for free.
      const d = sheet.dim;
      d.setTransform(SOFT, 0, 0, SOFT, 0, 0);
      d.clearRect(0, 0, this.w, this.h);
      d.lineJoin = "bevel";
      this.run(d, sx, sy, 0, count - 1, 0, 0);
      d.strokeStyle = ink.shadow;
      for (const k of [3, 1.7]) {
        d.lineWidth = r * k;
        d.stroke();
      }
      this.cord(g, ink, r, 0, count - 1, count - 1, 0);
      // Where it crosses itself, the nearer strand is painted once more on top, rim first.
      for (const c of over) if (py[c.i] > top && py[c.i] < end) this.cord(g, ink, r, Math.max(1, c.from), Math.min(count - 2, c.to), count - 1, 1);
      for (const k of this.knobs) {
        if (k.size < 0.004) continue;
        const kr = k.size * scale;
        const kx = cx + k.x * scale;
        const ky = cy - k.y * scale;
        for (const [f, d, c] of this.fine ? ink.coats.map(([c, w, m]) => [w / 2.26, m * 0.75, c] as const) : [[1, 0, ink.rim], [0.84, 0.1, ink.body], [0.42, 0.28, ink.band], [0.14, 0.4, ink.shine]] as const) {
          g.beginPath();
          g.arc(kx - kr * d, ky - kr * d, kr * f, 0, 7);
          g.fillStyle = c;
          g.fill();
        }
      }
    }
  }

  /** The cord between two points: rim, colour, band of light and shine. */
  private cord(g: CanvasRenderingContext2D, ink: Inks, r: number, a: number, b: number, last: number, more: number) {
    const { px, py } = this;
    g.lineCap = "butt";
    if (this.fine) {
      g.lineJoin = "round";
      ink.coats.forEach(([color, width, shift], i) => {
        const on = more * Math.floor(i / 3);
        this.run(g, px, py, Math.max(0, a - on), Math.min(last, b + on), -r * shift * 0.62, -r * shift * 0.8);
        g.strokeStyle = color;
        g.lineWidth = Math.max(0.7, r * width);
        g.stroke();
      });
      return;
    }
    g.lineJoin = "round";
    this.run(g, px, py, a, b, 0, 0);
    g.strokeStyle = ink.rim;
    g.lineWidth = r * 2.1;
    g.stroke();
    // On a touch-up each layer runs a step further than the one under it, so no cut end shows.
    a = Math.max(0, a - more);
    b = Math.min(last, b + more);
    this.run(g, px, py, a, b, -r * 0.1, -r * 0.14);
    g.strokeStyle = ink.body;
    g.lineWidth = r * 1.62;
    g.stroke();
    g.lineJoin = "bevel";
    a = Math.max(0, a - more);
    b = Math.min(last, b + more);
    this.run(g, px, py, a, b, -r * 0.24, -r * 0.32);
    g.strokeStyle = ink.band;
    g.lineWidth = r * 0.8;
    g.stroke();
    a = Math.max(0, a - more);
    b = Math.min(last, b + more);
    this.run(g, px, py, a, b, -r * 0.32, -r * 0.44);
    g.strokeStyle = ink.shine;
    g.lineWidth = Math.max(0.8, r * 0.22);
    g.stroke();
  }

  /** Every place the cord crosses itself, with the strand that is nearer. Farthest first. */
  private crossings(count: number, r: number) {
    const { px, py, pz } = this;
    const box: number[][] = [];
    for (let a = 0; a < count - 1; a += PIECE) {
      const b = Math.min(count - 1, a + PIECE);
      let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
      for (let j = a; j <= b; j++) {
        x0 = Math.min(x0, px[j]);
        x1 = Math.max(x1, px[j]);
        y0 = Math.min(y0, py[j]);
        y1 = Math.max(y1, py[j]);
      }
      box.push([a, b, x0, y0, x1, y1]);
    }
    const out: { i: number; z: number; from: number; to: number }[] = [];
    for (let m = 0; m < box.length; m++)
      for (let n = m + 1; n < box.length; n++) {
        const [a, b, x0, y0, x1, y1] = box[m];
        const [c, d, u0, v0, u1, v1] = box[n];
        if (x0 > u1 || u0 > x1 || y0 > v1 || v0 > y1) continue;
        for (let i = a; i < b; i++)
          for (let j = Math.max(c, i + 3); j < d; j++) {
            const ax = px[i + 1] - px[i];
            const ay = py[i + 1] - py[i];
            const bx = px[j + 1] - px[j];
            const by = py[j + 1] - py[j];
            const det = ax * by - ay * bx;
            if (!det) continue;
            const ex = px[j] - px[i];
            const ey = py[j] - py[i];
            const t = (ex * by - ey * bx) / det;
            const u = (ex * ay - ey * ax) / det;
            if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
            const k = pz[i] > pz[j] ? i : j;
            const long = Math.hypot(px[k + 1] - px[k], py[k + 1] - py[k]) || 1;
            // Shallow crossings overlap for longer.
            const angle = Math.abs(det) / ((Math.hypot(ax, ay) || 1) * (Math.hypot(bx, by) || 1));
            const slant = Math.max(0.3, angle);
            const reach = Math.min(14, Math.ceil((r * 1.5) / slant / long));
            let from = k - reach;
            let to = k + 1 + reach;
            if (this.fine) {
              // The repainted piece has to end clear of the other strand, or its ends show. If it never gets clear, leave it.
              const other = k === i ? j : i;
              while (from > k - 26 && !this.clear(from, other, r)) from--;
              while (to < k + 27 && !this.clear(to, other, r)) to++;
              if (!this.clear(from, other, r) || !this.clear(to, other, r)) continue;
            }
            out.push({ i: k, z: pz[k], from, to });
          }
      }
    return out.sort((p, q) => p.z - q.z);
  }

  private clear(i: number, other: number, r: number) {
    const { px, py } = this;
    const last = Math.ceil(N / 2);
    if (i < 0 || i > last) return true;
    for (let j = Math.max(0, other - 30); j <= Math.min(last, other + 30); j++) if (Math.abs(j - i) > 2 && Math.hypot(px[i] - px[j], py[i] - py[j]) < r * 2.1) return false;
    return true;
  }

  private run(g: CanvasRenderingContext2D, xs: Float32Array, ys: Float32Array, a: number, b: number, dx: number, dy: number) {
    g.beginPath();
    g.moveTo(xs[a] + dx, ys[a] + dy);
    if (!this.fine) {
      for (let j = a + 1; j <= b; j++) g.lineTo(xs[j] + dx, ys[j] + dy);
      return;
    }
    // Curves from middle to middle, with the points pulling on them, so no corner shows.
    for (let j = a + 1; j < b; j++) g.quadraticCurveTo(xs[j] + dx, ys[j] + dy, (xs[j] + xs[j + 1]) / 2 + dx, (ys[j] + ys[j + 1]) / 2 + dy);
    g.lineTo(xs[b] + dx, ys[b] + dy);
  }
  private ink(s: Live) {
    const id = s.line + s.ground;
    let v = this.paints.get(id);
    if (!v) this.paints.set(id, (v = inks(s.line, s.ground)));
    return v;
  }

  destroy() {
    super.destroy();
    for (const p of this.pool) {
      p.canvas.remove();
      p.dim.canvas.remove();
      for (const c of [p.canvas, p.dim.canvas]) c.width = c.height = 0;
    }
  }
}
