import * as T from "three";
import { clamp, lerp, smooth } from "@/lib/util";
import { box, DOTTED, tangle, type DrawingName } from "./drawings";

const N = 1000;
const SIDES = 12;
const TAIL = 90;
/** World units per drawing unit when a drawing is 640 units tall and fills its frame. */
const VIEW = 6;

/** Where a section keeps its picture on a wide screen. On a tall one it always sits above the words, except "hold". */
export type Frame = "right" | "left" | "center" | "hold" | "full";
export type Stage = { el: HTMLElement; steps: DrawingName[]; ground: string; line: string; frame: Frame };
type Live = Stage & { top: number; height: number; pick: number | null; groundC: T.Color; lineC: T.Color; light: boolean; glow: number };
type Shape = { points: Float32Array; radius: number; dots: [number, number][] };

/**
 * One thread for the whole site. The page lists the drawings it wants, in
 * order; scrolling pulls the same thousand points from one to the next.
 */
export class ThreadWorld {
  private gl: T.WebGLRenderer;
  private scene = new T.Scene();
  private cam = new T.PerspectiveCamera(30, 1, 0.1, 60);
  private geo = new T.BufferGeometry();
  private mat = new T.MeshPhysicalMaterial({ roughness: 0.24, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 1.1 });
  private wall = new T.MeshStandardMaterial({ roughness: 1, envMapIntensity: 0.12 });
  /** The same wall without the lighting maths, for slower machines. */
  private plain = new T.MeshBasicMaterial();
  private back!: T.Mesh;
  private key = new T.DirectionalLight("#ffe6da", 2.5);
  private thin = new T.BufferGeometry();
  /** Stands in for the soft shadow on slower machines: the same cord, flattened onto the wall. */
  private flat = new T.Mesh(this.thin, new T.MeshBasicMaterial({ color: "#3a0206", transparent: true, depthFunc: T.LessDepth }));
  private dots: T.Mesh[] = [];
  private pos = new Float32Array(N * (SIDES + 1) * 3);
  private nor = new Float32Array(N * (SIDES + 1) * 3);
  private at = new Float32Array(N * 3);
  private raw = new Map<string, Float32Array>();
  private shapes = new Map<string, Shape>();
  private stages: Live[] = [];
  private w = 1;
  private h = 1;
  private vw = 1;
  private dpr = 1;
  private radius = 0.08;
  private raf = 0;
  private last = 0;
  private slow = 16;
  private light = 0;
  private time = 0;
  private x = 0;
  private y = 0;
  private tx = 0;
  private ty = 0;
  private fresh = true;
  private tug = 0;
  private near = false;
  private gone = false;
  private still: MediaQueryList;

  constructor(
    private canvas: HTMLCanvasElement,
    private onFirst: () => void,
  ) {
    this.gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.gl.toneMapping = T.ACESFilmicToneMapping;
    this.gl.toneMappingExposure = 1.45;
    this.gl.shadowMap.enabled = true;
    this.gl.shadowMap.type = T.PCFShadowMap;
    this.gl.shadowMap.autoUpdate = false;
    this.gl.setScissorTest(true);

    // A photographer's studio: soft boxes in the dark, seen only as reflections.
    const studio = new T.Scene();
    studio.background = new T.Color("#2a0a0c");
    const softbox = (w: number, h: number, p: [number, number, number], c: string, k: number) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
      m.position.set(...p);
      m.lookAt(0, 0, 0);
      studio.add(m);
    };
    softbox(9, 2.2, [0, 8, 2], "#ffece2", 8);
    softbox(1.4, 9, [-8, 1, 3], "#ffd9cc", 6);
    softbox(1, 8, [8, 0, -3], "#ff9a80", 7);
    softbox(10, 1, [0, -7, -2], "#a01828", 4);
    softbox(4, 4, [3, 3, 9], "#ffffff", 1.7);
    const pm = new T.PMREMGenerator(this.gl);
    this.scene.environment = pm.fromScene(studio, 0.015).texture;
    pm.dispose();

    this.geo.setIndex(skin(1, 1));
    this.geo.setAttribute("position", new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage));
    this.geo.setAttribute("normal", new T.BufferAttribute(this.nor, 3).setUsage(T.DynamicDrawUsage));
    this.thin.setIndex(skin(4, 3)).setAttribute("position", this.geo.attributes.position);
    const tube = new T.Mesh(this.geo, this.mat);
    tube.frustumCulled = false;
    tube.castShadow = tube.receiveShadow = true;
    this.wall.map = this.plain.map = pool();
    const wall = new T.Mesh(new T.PlaneGeometry(46, 26), this.wall);
    wall.position.z = -1.7;
    wall.receiveShadow = true;
    this.back = wall;
    for (let i = 0; i < 2; i++) {
      const d = new T.Mesh(new T.SphereGeometry(1, 24, 18), this.mat);
      d.castShadow = true;
      d.scale.setScalar(0.0001);
      this.dots.push(d);
    }
    this.key.position.set(-3, 7, 7);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(1536, 1536);
    this.key.shadow.radius = 6;
    this.key.shadow.bias = -0.002;
    this.key.shadow.normalBias = 0.03;
    this.flat.frustumCulled = this.flat.matrixAutoUpdate = this.flat.visible = false;
    this.flat.matrix.set(1, 0, 3 / 7, (3 / 7) * 1.7, 0, 1, -1, -1.7, 0, 0, 0, -1.68, 0, 0, 0, 1);
    this.scene.add(tube, wall, this.flat, this.key, ...this.dots);

    this.still = matchMedia("(prefers-reduced-motion: reduce)");
    addEventListener("resize", this.resize);
    addEventListener("scroll", this.wake, { passive: true });
    addEventListener("pointermove", this.pointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", this.leave);
    document.addEventListener("visibilitychange", this.wake);
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      document.documentElement.classList.replace("has-world", "no-world");
    });
    canvas.addEventListener("webglcontextrestored", () => {
      document.documentElement.classList.replace("no-world", "has-world");
      this.wake();
    });
    this.resize();
  }

  bind(stages: Stage[]) {
    this.stages = stages.map((s) => {
      const groundC = new T.Color(s.ground);
      const lineC = new T.Color(s.line);
      // Pale thread goes grey under studio light unless it carries a little of its own.
      return { ...s, top: 0, height: 0, pick: null, groundC, lineC, light: groundC.g > 0.3, glow: lineC.g > 0.6 ? 0.42 : 0.08 };
    });
    this.wake();
  }
  /** Hold one drawing of a section, whatever the scroll says. null lets go. */
  pick(el: HTMLElement | null, step: number | null) {
    const s = this.stages.find((x) => x.el === el);
    if (s) s.pick = step;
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
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    const len = path.getTotalLength();
    const p = (l: number): [number, number] => {
      const q = path.getPointAtLength(l);
      return [(q.x + shift[0]) * scale, -(q.y + shift[1]) * scale];
    };
    const edge = name === "signature" ? 520 : name === "phone" ? 175 : 340;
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
    const frame = framed(place, wide, this.vw);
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
      const flat = under ? low : clamp(y + hy * 0.6 - 0.12, -VIEW * 0.42, VIEW * 0.4);
      // The climb stays in the gap between the words and the drawing.
      const run = under ? clamp((x - this.vw * 0.065) * -dir, 0.75, 2.4) : reach;
      const h = under ? Math.min(0.9, run * 0.45) : Math.min(1.1, reach * 0.4);
      // One S-curve from the drawing to the low line, then straight on to the edge.
      const p = [[x, y], [x + hx * h, y + hy * h], [x + dir * run * (under ? 0.4 : 0.6), flat], [x + dir * run, flat]];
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

  private resize = () => {
    const w = document.documentElement.clientWidth;
    const h = this.canvas.parentElement!.offsetHeight || innerHeight;
    if (w === this.w && h === this.h) return this.wake();
    this.w = w;
    this.h = h;
    this.vw = (VIEW * w) / h;
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    const s = Math.max(5, this.vw / 2 + 1);
    Object.assign(this.key.shadow.camera, { left: -s, right: s, top: 5, bottom: -6, near: 1, far: 20 });
    this.key.shadow.camera.updateProjectionMatrix();
    this.shapes.clear();
    this.fresh = true;
    this.setDpr(Math.min(devicePixelRatio, w < 800 ? 2 : 1.75));
    this.wake();
  };
  private setDpr(d: number) {
    this.dpr = d;
    this.gl.setPixelRatio(d);
    this.gl.setSize(this.w, this.h, false);
  }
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
    const k = b.at > a.at ? clamp(((y - a.at) / (b.at - a.at) - 0.27) / 0.46) : 0;
    return { a: a.name, b: b.name, af: a.frame, bf: b.frame, k };
  }

  private tick = (now: number) => {
    this.raf = 0;
    if (this.gone || document.hidden || !this.stages.length) return;
    const ms = this.last ? now - this.last : 16.7;
    this.last = now;
    const still = this.still.matches;
    if (!this.fresh) this.govern(ms);
    const f = Math.min(6, ms / 16.7);
    if (!still) this.time += Math.min(0.1, ms / 1000);
    const pace = (k: number) => (still || this.fresh ? 1 : 1 - Math.pow(1 - k, f));
    const y = scrollY;
    this.stages.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      s.top = r.top + y;
      s.height = r.height;
    });
    const seen = this.stages.filter((s) => s.top < y + this.h - 0.5 && s.top + s.height > y + 0.5);
    if (!seen.length) return;

    const w = this.where(y);
    const A = this.shape(w.a, w.af);
    const B = this.shape(w.b, w.bf);
    const loose = still ? 0 : (w.a === "tangle" ? 1 - w.k : 0) + (w.b === "tangle" ? w.k : 0);
    this.tug = still ? 0 : this.tug * Math.pow(0.94, f);
    const e1 = pace(0.16);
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
      const k = smooth(clamp(w.k * 1.5 - mid * 0.5));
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
    this.dots.forEach((m, i) => {
      const p = D.dots[i];
      if (p) m.position.set(p[0], p[1], 0.05);
      m.scale.setScalar(Math.max(0.0001, lerp(m.scale.x, p ? settled * this.radius * 1.5 : 0, pace(0.2))));
    });
    this.tube();

    this.x = lerp(this.x, still ? 0 : this.tx, pace(0.06));
    this.y = lerp(this.y, still ? 0 : this.ty, pace(0.06));
    const depth = VIEW / 2 / Math.tan((this.cam.fov * Math.PI) / 360);
    this.cam.position.set(this.x * 0.75, -this.y * 0.4, depth);
    this.cam.lookAt(0, 0, 0);

    // Each section is printed on its own ground, so the thread changes colour exactly at the edge.
    this.gl.shadowMap.needsUpdate = this.gl.shadowMap.enabled;
    for (const s of seen) {
      const top = Math.max(0, s.top - y);
      const end = Math.min(this.h, s.top + s.height - y);
      this.gl.setScissor(0, this.h - end, this.w, end - top);
      this.wall.color.copy(s.groundC);
      this.plain.color.copy(s.groundC).multiplyScalar(s.light ? 0.88 : 1.05);
      this.wall.emissive.copy(s.groundC);
      this.wall.emissiveIntensity = s.light ? 0.3 : 0.05;
      this.flat.material.color.set(s.light ? "#3a0206" : "#000000");
      this.flat.material.opacity = s.light ? 0.13 : 0.55;
      this.mat.color.copy(s.lineC);
      this.mat.emissive.copy(s.lineC);
      this.mat.emissiveIntensity = s.glow;
      this.gl.render(this.scene, this.cam);
    }
    if (this.fresh) {
      this.fresh = false;
      this.onFirst();
    }
    const drift = Math.abs(this.x - (still ? 0 : this.tx)) + Math.abs(this.y - (still ? 0 : this.ty));
    if (loose > 0 || far > 0.0015 || drift > 0.002 || this.tug > 0.003) this.raf = requestAnimationFrame(this.tick);
    else this.last = 0;
  };

  private tube() {
    const { at, pos, nor, radius } = this;
    let nx = 0;
    let ny = 0;
    let nz = 1;
    for (let i = 0; i < N; i++) {
      const a = Math.max(0, i - 1) * 3;
      const b = Math.min(N - 1, i + 1) * 3;
      let tx = at[b] - at[a];
      let ty = at[b + 1] - at[a + 1];
      let tz = at[b + 2] - at[a + 2];
      let l = Math.hypot(tx, ty, tz) || 1;
      tx /= l; ty /= l; tz /= l;
      const d = nx * tx + ny * ty + nz * tz;
      nx -= tx * d; ny -= ty * d; nz -= tz * d;
      l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      const bx = ty * nz - tz * ny;
      const by = tz * nx - tx * nz;
      const bz = tx * ny - ty * nx;
      for (let j = 0; j <= SIDES; j++) {
        const c = COS[j];
        const s = SIN[j];
        const o = (i * (SIDES + 1) + j) * 3;
        const qx = nx * c + bx * s;
        const qy = ny * c + by * s;
        const qz = nz * c + bz * s;
        nor[o] = qx; nor[o + 1] = qy; nor[o + 2] = qz;
        pos[o] = at[i * 3] + qx * radius; pos[o + 1] = at[i * 3 + 1] + qy * radius; pos[o + 2] = at[i * 3 + 2] + qz * radius;
      }
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.normal.needsUpdate = true;
  }

  /** On slow machines give up the soft shadow and the lacquer first, then sharpness. Movement stays. */
  private govern(ms: number) {
    this.slow = lerp(this.slow, Math.min(ms, 90), 0.07);
    if (this.slow < 26) return;
    const bad = this.slow > 45;
    this.slow = 16;
    if (this.light < 1 && (bad || this.dpr <= 1)) {
      this.light = 1;
      this.gl.shadowMap.enabled = this.key.castShadow = false;
      this.flat.visible = true;
      this.geo.setIndex(skin(2, 2));
      this.mat.clearcoat = 0;
      this.mat.needsUpdate = true;
      this.back.material = this.plain;
    } else if (this.dpr > 0.55) this.setDpr(Math.max(0.55, this.dpr * 0.72));
  }

  destroy() {
    this.gone = true;
    cancelAnimationFrame(this.raf);
    removeEventListener("resize", this.resize);
    removeEventListener("scroll", this.wake);
    removeEventListener("pointermove", this.pointer);
    document.documentElement.removeEventListener("pointerleave", this.leave);
    document.removeEventListener("visibilitychange", this.wake);
    this.geo.dispose();
    this.thin.dispose();
    this.mat.dispose();
    this.gl.dispose();
  }
}

/** Centre and size of the picture, in world units. globals.css uses the same numbers for .art and .held. */
export function framed(place: Frame, wide: boolean, vw: number) {
  if (place === "hold" || place === "full") return wide ? { x: vw * 0.235, y: 0, w: vw * 0.44, h: VIEW * 0.94 } : place === "full" ? { x: 0, y: VIEW * 0.01, w: vw, h: VIEW * 0.86 } : { x: 0, y: VIEW * 0.145, w: vw, h: VIEW * 0.57 };
  if (!wide) return { x: 0, y: VIEW * 0.2, w: vw * 0.88, h: VIEW * 0.4 };
  if (place === "center") return { x: 0, y: VIEW * 0.14, w: vw * 0.86, h: VIEW * 0.5 };
  return { x: vw * (place === "left" ? -0.235 : 0.235), y: VIEW * 0.02, w: vw * 0.4, h: VIEW * 0.7 };
}

/** Triangles of the cord, using every nth ring and every mth side. */
function skin(ring: number, side: number) {
  const out: number[] = [];
  for (let i = 0; i < N - 1; i += ring)
    for (let j = 0; j < SIDES; j += side) {
      const a = i * (SIDES + 1) + j;
      const b = Math.min(N - 1, i + ring) * (SIDES + 1) + j;
      out.push(a, a + side, b, b, a + side, b + side);
    }
  return out;
}

/** A pool of light on the wall, brighter where the lamp points. */
function pool() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 288;
  const g = c.getContext("2d")!;
  const l = g.createRadialGradient(256, 140, 8, 256, 144, 150);
  l.addColorStop(0, "#fff");
  l.addColorStop(0.35, "#d4d4d4");
  l.addColorStop(1, "#5a5a5a");
  g.fillStyle = l;
  g.fillRect(0, 0, 512, 288);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

const COS = Array.from({ length: SIDES + 1 }, (_, j) => Math.cos((j / SIDES) * Math.PI * 2));
const SIN = Array.from({ length: SIDES + 1 }, (_, j) => Math.sin((j / SIDES) * Math.PI * 2));
