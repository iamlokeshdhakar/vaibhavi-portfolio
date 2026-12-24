import * as T from "three";
import { DEPTH, N, Thread, VIEW, type Live } from "./thread";

const SIDES = 12;
type Paint = { ground: T.Color; line: T.Color; light: boolean; glow: number };

/** The thread as a lit, lacquered cord with a real shadow. Only strong computers get it: see lib/mode.ts. */
export class ThreadWorld extends Thread {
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
  private paints = new Map<string, Paint>();
  private dpr = 1;
  private light = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    onFirst: () => void,
    /** Even the lightest 3D is too slow here, or the graphics card gave up. */
    private giveUp: () => void,
  ) {
    super(canvas.parentElement!, onFirst);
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

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.giveUp();
    });
    this.resize();
  }

  protected sized() {
    this.cam.aspect = this.w / this.h;
    this.cam.updateProjectionMatrix();
    const s = Math.max(5, this.vw / 2 + 1);
    Object.assign(this.key.shadow.camera, { left: -s, right: s, top: 5, bottom: -6, near: 1, far: 20 });
    this.key.shadow.camera.updateProjectionMatrix();
    this.setDpr(Math.min(devicePixelRatio, 1.75));
  }
  private setDpr(d: number) {
    this.dpr = d;
    this.gl.setPixelRatio(d);
    this.gl.setSize(this.w, this.h, false);
  }
  private paint(s: Live) {
    const id = s.ground + s.line;
    let p = this.paints.get(id);
    if (!p) {
      const ground = new T.Color(s.ground);
      const line = new T.Color(s.line);
      // Pale thread goes grey under studio light unless it carries a little of its own.
      p = { ground, line, light: ground.g > 0.3, glow: line.g > 0.6 ? 0.42 : 0.08 };
      this.paints.set(id, p);
    }
    return p;
  }

  protected draw(seen: Live[], y: number) {
    this.knobs.forEach((k, i) => {
      this.dots[i].position.set(k.x, k.y, 0.05);
      this.dots[i].scale.setScalar(Math.max(0.0001, k.size));
    });
    this.tube();
    this.cam.position.set(this.x * 0.75, -this.y * 0.4, DEPTH);
    this.cam.lookAt(0, 0, 0);
    // Each section is printed on its own ground, so the thread changes colour exactly at the edge.
    this.gl.shadowMap.needsUpdate = this.gl.shadowMap.enabled;
    for (const s of seen) {
      const top = Math.max(0, s.top - y);
      const end = Math.min(this.h, s.top + s.height - y);
      const p = this.paint(s);
      this.gl.setScissor(0, this.h - end, this.w, end - top);
      this.wall.color.copy(p.ground);
      this.plain.color.copy(p.ground).multiplyScalar(p.light ? 0.88 : 1.05);
      this.wall.emissive.copy(p.ground);
      this.wall.emissiveIntensity = p.light ? 0.3 : 0.05;
      this.flat.material.color.set(p.light ? "#3a0206" : "#000000");
      this.flat.material.opacity = p.light ? 0.13 : 0.55;
      this.mat.color.copy(p.line);
      this.mat.emissive.copy(p.line);
      this.mat.emissiveIntensity = p.glow;
      this.gl.render(this.scene, this.cam);
    }
  }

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

  /** On slow machines give up the soft shadow and the lacquer first, then sharpness, then 3D itself. Movement stays. */
  protected ease(bad: boolean) {
    if (this.light < 1 && (bad || this.dpr <= 1)) {
      this.light = 1;
      this.gl.shadowMap.enabled = this.key.castShadow = false;
      this.flat.visible = true;
      this.geo.setIndex(skin(2, 2));
      this.mat.clearcoat = 0;
      this.mat.needsUpdate = true;
      this.back.material = this.plain;
    } else if (this.dpr > 0.75) this.setDpr(Math.max(0.75, this.dpr * 0.72));
    else this.giveUp();
  }

  destroy() {
    super.destroy();
    this.geo.dispose();
    this.thin.dispose();
    this.mat.dispose();
    this.gl.dispose();
    this.gl.forceContextLoss();
  }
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
