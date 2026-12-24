/**
 * Turns an SVG path into short straight steps with a running length. Browsers can do this
 * themselves (getPointAtLength), but asking a thousand times freezes a phone for seconds.
 * Understands the commands the drawings use: M, L, H, V, C and A, all absolute.
 */
export function flatten(d: string) {
  const xs: number[] = [];
  const ys: number[] = [];
  const run: number[] = [];
  let x = 0;
  let y = 0;
  const to = (nx: number, ny: number) => {
    run.push(xs.length ? run[run.length - 1] + Math.hypot(nx - xs[xs.length - 1], ny - ys[ys.length - 1]) : 0);
    xs.push(nx);
    ys.push(ny);
  };
  for (const [, cmd, body] of d.matchAll(/([A-Z])([^A-Z]*)/g)) {
    const n = (body.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    const size = { M: 2, L: 2, H: 1, V: 1, C: 6, A: 7 }[cmd];
    if (!size) throw new Error(`path command ${cmd}`);
    for (let i = 0; i + size <= n.length; i += size) {
      const a = n.slice(i, i + size);
      const x0 = x;
      const y0 = y;
      if (cmd === "H") x = a[0];
      else if (cmd === "V") y = a[0];
      else [x, y] = a.slice(-2);
      if (cmd === "C") {
        const [x1, y1, x2, y2] = a;
        const parts = Math.min(40, 8 + Math.ceil((Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x - x2, y - y2)) / 14));
        for (let j = 1; j <= parts; j++) {
          const t = j / parts;
          const m = 1 - t;
          const [p, q, r, s] = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t];
          to(p * x0 + q * x1 + r * x2 + s * x, p * y0 + q * y1 + r * y2 + s * y);
        }
      } else if (cmd === "A") arc(x0, y0, a[0], a[1], a[3], a[4], x, y, to);
      else to(x, y);
    }
  }
  const total = run[run.length - 1];
  let at = 1;
  return {
    total,
    /** Point at a given length. Quick when asked in order. */
    point(l: number): [number, number] {
      if (l < run[at - 1]) at = 1;
      while (at < run.length - 1 && run[at] < l) at++;
      const k = Math.min(1, Math.max(0, (l - run[at - 1]) / (run[at] - run[at - 1] || 1)));
      return [xs[at - 1] + (xs[at] - xs[at - 1]) * k, ys[at - 1] + (ys[at] - ys[at - 1]) * k];
    },
  };
}

/** Circular and oval arcs without rotation, the way SVG describes them. */
function arc(x0: number, y0: number, rx: number, ry: number, large: number, sweep: number, x: number, y: number, to: (x: number, y: number) => void) {
  const px = (x0 - x) / 2;
  const py = (y0 - y) / 2;
  const over = Math.sqrt((px / rx) ** 2 + (py / ry) ** 2);
  if (over > 1) [rx, ry] = [rx * over, ry * over];
  const a = (rx * py) ** 2 + (ry * px) ** 2;
  const f = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - a) / (a || 1)));
  const cx = (f * rx * py) / ry;
  const cy = (-f * ry * px) / rx;
  const from = Math.atan2((py - cy) / ry, (px - cx) / rx);
  let turn = Math.atan2((-py - cy) / ry, (-px - cx) / rx) - from;
  if (sweep && turn < 0) turn += Math.PI * 2;
  if (!sweep && turn > 0) turn -= Math.PI * 2;
  const parts = Math.max(4, Math.ceil((Math.abs(turn) * Math.max(rx, ry)) / 9));
  for (let j = 1; j <= parts; j++) {
    const t = from + (turn * j) / parts;
    to(cx + (x0 + x) / 2 + rx * Math.cos(t), cy + (y0 + y) / 2 + ry * Math.sin(t));
  }
}
