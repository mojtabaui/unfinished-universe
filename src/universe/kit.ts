import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DataTexture,
  DoubleSide,
  Euler,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  LatheGeometry,
  LinearFilter,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  Quaternion,
  RGBAFormat,
  Shape,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type Material,
} from "three";
import type { Hotspot } from "./types";

/* ── Palette ──────────────────────────────────────────────────────────── */

/** The six brand colours first, then muted tints and shades of them. */
export const PAL = {
  navy: 0x101b2c,
  deep: 0x263e57,
  mist: 0xa7c3d8,
  sand: 0xd7d19f,
  cream: 0xe9e2d0,
  copper: 0xb87d59,

  ink: 0x0b1422,
  night: 0x1a2a40,
  slate: 0x35506b,
  steel: 0x6c8aa3,
  haze: 0xc8d9e4,
  paper: 0xf3eee1,
  bone: 0xd3cab4,
  straw: 0xc4b97c,
  copperDark: 0x8c5a40,
  copperLight: 0xd09a76,
  rust: 0x9b6447,
  brass: 0xc7a56a,
  wood: 0x8b644b,
  woodDark: 0x5f4638,
  woodLight: 0xa98463,
  earth: 0x6b5a50,
  stone: 0x8a97a4,
  stoneLight: 0xaab4bc,
  stoneDark: 0x566579,
  rock: 0x475970,
  rockDark: 0x243347,
  sage: 0x7d9781,
  sageDark: 0x526b5c,
  sageDeep: 0x3d5550,
  sageLight: 0xa4b796,
  moss: 0x8fa37c,
  canary: 0xe3c45c,
  silver: 0xcdd8df,

  warm: 0xffd9a0,
  warmHi: 0xffe9c4,
  warmDeep: 0xf0b06c,
  ember: 0xe58f52,
  holo: 0xbfe3f2,
  holoDeep: 0x7fb4d0,
} as const;

export type ColorIn = number | Color;
/** One colour, or a bottom-to-top gradient in the part's own space. */
export type Tint = ColorIn | [ColorIn, ColorIn];

const colorCache = new Map<number, Color>();
export function col(c: ColorIn): Color {
  if (typeof c !== "number") return c;
  let v = colorCache.get(c);
  if (!v) {
    v = new Color(c);
    colorCache.set(c, v);
  }
  return v;
}
export function mix(a: ColorIn, b: ColorIn, t: number): Color {
  return col(a).clone().lerp(col(b), t);
}
export function shade(c: ColorIn, f: number): Color {
  return f <= 1 ? col(c).clone().multiplyScalar(f) : col(c).clone().lerp(col(0xffffff), f - 1);
}

/* ── Deterministic randomness ─────────────────────────────────────────── */

export type Rng = () => number;
export function rng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Symmetric wobble in [-amt, amt]. */
export const wob = (r: Rng, amt: number) => (r() * 2 - 1) * amt;
export const pick = <T>(r: Rng, list: readonly T[]): T => list[Math.floor(r() * list.length) % list.length];

function hash3(x: number, y: number, z: number, s: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177) ^ Math.imul(s, 362437);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Value noise in [0, 1]. */
export function noise3(x: number, y: number, z: number, seed = 0): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const u = smooth(x - xi);
  const v = smooth(y - yi);
  const w = smooth(z - zi);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  return l(
    l(
      l(hash3(xi, yi, zi, seed), hash3(xi + 1, yi, zi, seed), u),
      l(hash3(xi, yi + 1, zi, seed), hash3(xi + 1, yi + 1, zi, seed), u),
      v,
    ),
    l(
      l(hash3(xi, yi, zi + 1, seed), hash3(xi + 1, yi, zi + 1, seed), u),
      l(hash3(xi, yi + 1, zi + 1, seed), hash3(xi + 1, yi + 1, zi + 1, seed), u),
      v,
    ),
    w,
  );
}

/* ── Materials ────────────────────────────────────────────────────────── */

export type LitMaterial = MeshLambertMaterial & { userData: { hot: { value: number } } };

/**
 * The one surface material. Vertex colours carry all colour; the `aGlow`
 * attribute marks parts that emit instead of being lit (windows, lamps,
 * screens) so a whole prop stays a single draw call. `hot` lifts a hotspot
 * while it is hovered or open.
 */
export function makeLit(): LitMaterial {
  const m = new MeshLambertMaterial({ vertexColors: true }) as LitMaterial;
  m.userData.hot = { value: 0 };
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uHot = m.userData.hot;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aGlow;\nvarying float vGlow;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGlow = aGlow;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vGlow;\nuniform float uHot;")
      .replace(
        "#include <opaque_fragment>",
        [
          "outgoingLight = mix(outgoingLight, diffuseColor.rgb, clamp(vGlow, 0.0, 1.0));",
          "outgoingLight += uHot * (outgoingLight * 0.3 + vec3(0.05, 0.036, 0.016));",
          "#include <opaque_fragment>",
        ].join("\n"),
      );
  };
  m.customProgramCacheKey = () => "uu-lit";
  return m;
}

let sharedLit: LitMaterial | null = null;
export function litMaterial(): LitMaterial {
  return (sharedLit ??= makeLit());
}

let sharedPool: MeshBasicMaterial | null = null;
/** Additive, for fake light pools and halos. Black means no light. */
export function poolMaterial(): MeshBasicMaterial {
  return (sharedPool ??= new MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
    fog: false,
  }));
}

let sharedGlass: MeshLambertMaterial | null = null;
export function glassMaterial(): MeshLambertMaterial {
  return (sharedGlass ??= new MeshLambertMaterial({
    color: PAL.haze,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: DoubleSide,
  }));
}

let glowTex: DataTexture | null = null;
/** A soft round dot, white with falling alpha. Shared by halos and fireflies. */
export function glowTexture(): DataTexture {
  if (glowTex) return glowTex;
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const d = Math.min(1, Math.hypot(x - (n - 1) / 2, y - (n - 1) / 2) / (n / 2));
      const a = Math.pow(1 - d, 2.2);
      const i = (y * n + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = 255;
      data[i + 3] = Math.round(a * 255);
    }
  }
  glowTex = new DataTexture(data, n, n, RGBAFormat);
  glowTex.magFilter = LinearFilter;
  glowTex.minFilter = LinearFilter;
  glowTex.needsUpdate = true;
  return glowTex;
}

/** A soft camera-facing halo. One draw call each, so use for hero lights only. */
export function glowSprite(color: ColorIn, size: number, opacity = 0.5): Sprite {
  const s = new Sprite(
    new SpriteMaterial({
      map: glowTexture(),
      color: col(color),
      transparent: true,
      opacity,
      blending: AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  );
  s.scale.setScalar(size);
  return s;
}

/* ── Geometry batching ────────────────────────────────────────────────── */

export type Opt = {
  /** Euler rotation, XYZ order. */
  r?: [number, number, number];
  ry?: number;
  s?: number | [number, number, number];
  /** Unlit, self-coloured. */
  glow?: boolean;
  /** Faceted normals. */
  flat?: boolean;
  /** Anchor at the centre instead of the base. */
  center?: boolean;
  /** Per-face brightness variation, 0 to about 0.2. */
  vary?: number;
  seed?: number;
  seg?: number;
};

type Part = { pos: Float32Array; nor: Float32Array; col: Float32Array; glow: number };

const _m = new Matrix4();
const _q = new Quaternion();
const _e = new Euler();
const _p = new Vector3();
const _s = new Vector3();
const _n = new Vector3();
const _w = new Matrix4();

function compose(x: number, y: number, z: number, o?: Opt): Matrix4 {
  const r = o?.r;
  _e.set(r ? r[0] : 0, (r ? r[1] : 0) + (o?.ry ?? 0), r ? r[2] : 0);
  _q.setFromEuler(_e);
  const s = o?.s;
  if (typeof s === "number") _s.set(s, s, s);
  else if (s) _s.set(s[0], s[1], s[2]);
  else _s.set(1, 1, 1);
  return _m.compose(_p.set(x, y, z), _q, _s);
}

/**
 * Collects primitives and merges them into one mesh, so a prop costs one
 * draw call however many pieces it has.
 */
export class Batch {
  private parts: Part[] = [];
  private pools: Part[] = [];
  private stack: Matrix4[] = [new Matrix4()];
  tris = 0;

  private get top(): Matrix4 {
    return this.stack[this.stack.length - 1];
  }

  private world(x: number, y: number, z: number, o?: Opt): Matrix4 {
    return _w.multiplyMatrices(this.top, compose(x, y, z, o));
  }

  /** Everything added until the matching pop() is placed in this frame. */
  push(x = 0, y = 0, z = 0, ry = 0, s: number | [number, number, number] = 1, rx = 0, rz = 0): this {
    const m = compose(x, y, z, { r: [rx, ry, rz], s }).clone();
    this.stack.push(this.top.clone().multiply(m));
    return this;
  }
  /** Like push, with a ready-made local frame. */
  pushM(m: Matrix4): this {
    this.stack.push(this.top.clone().multiply(m));
    return this;
  }
  pop(): this {
    if (this.stack.length > 1) this.stack.pop();
    return this;
  }

  add(geo: BufferGeometry, tint: Tint, x = 0, y = 0, z = 0, o?: Opt, pool = false): this {
    let g = geo.index ? geo.toNonIndexed() : geo;
    if (g === geo) g = geo.clone();
    if (o?.flat) {
      g.deleteAttribute("normal");
      g.computeVertexNormals();
    } else if (!g.getAttribute("normal")) g.computeVertexNormals();

    const pos = g.getAttribute("position") as BufferAttribute;
    const n = pos.count;
    const colors = new Float32Array(n * 3);
    if (Array.isArray(tint)) {
      g.computeBoundingBox();
      const y0 = g.boundingBox!.min.y;
      const span = Math.max(1e-6, g.boundingBox!.max.y - y0);
      const a = col(tint[0]);
      const b = col(tint[1]);
      for (let i = 0; i < n; i++) {
        const t = (pos.getY(i) - y0) / span;
        colors[i * 3] = a.r + (b.r - a.r) * t;
        colors[i * 3 + 1] = a.g + (b.g - a.g) * t;
        colors[i * 3 + 2] = a.b + (b.b - a.b) * t;
      }
    } else {
      const a = col(tint);
      for (let i = 0; i < n; i++) {
        colors[i * 3] = a.r;
        colors[i * 3 + 1] = a.g;
        colors[i * 3 + 2] = a.b;
      }
    }

    g.applyMatrix4(this.world(x, y, z, o));
    const p = (g.getAttribute("position") as BufferAttribute).array as Float32Array;
    const nor = (g.getAttribute("normal") as BufferAttribute).array as Float32Array;

    if (o?.vary) {
      // Hash on the face plane so both triangles of a quad get the same shade.
      const seed = o.seed ?? 1;
      for (let i = 0; i < n; i += 3) {
        const nx = (nor[i * 3] + nor[i * 3 + 3] + nor[i * 3 + 6]) / 3;
        const ny = (nor[i * 3 + 1] + nor[i * 3 + 4] + nor[i * 3 + 7]) / 3;
        const nz = (nor[i * 3 + 2] + nor[i * 3 + 5] + nor[i * 3 + 8]) / 3;
        const d = nx * p[i * 3] + ny * p[i * 3 + 1] + nz * p[i * 3 + 2];
        const h = hash3(Math.round(nx * 31), Math.round(ny * 31 + d * 53), Math.round(nz * 31), seed);
        const f = 1 + (h * 2 - 1) * o.vary;
        for (let k = 0; k < 9; k++) colors[i * 3 + k] *= f;
      }
    }

    (pool ? this.pools : this.parts).push({ pos: p, nor, col: colors, glow: o?.glow ? 1 : 0 });
    this.tris += n / 3;
    g.dispose();
    return this;
  }

  /** Triangles given directly, three vertices each, already coloured. */
  raw(positions: number[], colors: number[], x = 0, y = 0, z = 0, o?: Opt): this {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
    g.computeVertexNormals();
    g.applyMatrix4(this.world(x, y, z, o));
    this.parts.push({
      pos: (g.getAttribute("position") as BufferAttribute).array as Float32Array,
      nor: (g.getAttribute("normal") as BufferAttribute).array as Float32Array,
      col: new Float32Array(colors),
      glow: o?.glow ? 1 : 0,
    });
    this.tris += positions.length / 9;
    return this;
  }

  box(w: number, h: number, d: number, tint: Tint, x = 0, y = 0, z = 0, o?: Opt): this {
    const g = new BoxGeometry(w, h, d);
    if (!o?.center) g.translate(0, h / 2, 0);
    return this.add(g, tint, x, y, z, o);
  }

  cyl(rTop: number, rBot: number, h: number, tint: Tint, x = 0, y = 0, z = 0, o?: Opt & { open?: boolean }): this {
    const g = new CylinderGeometry(rTop, rBot, h, o?.seg ?? 12, 1, o?.open ?? false);
    if (!o?.center) g.translate(0, h / 2, 0);
    return this.add(g, tint, x, y, z, o);
  }

  cone(r: number, h: number, tint: Tint, x = 0, y = 0, z = 0, o?: Opt): this {
    const g = new ConeGeometry(r, h, o?.seg ?? 10);
    if (!o?.center) g.translate(0, h / 2, 0);
    return this.add(g, tint, x, y, z, o);
  }

  ball(r: number, tint: Tint, x = 0, y = 0, z = 0, o?: Opt): this {
    const seg = o?.seg ?? 12;
    return this.add(new SphereGeometry(r, seg, Math.max(6, Math.round(seg * 0.7))), tint, x, y, z, o);
  }

  /** Part of a sphere: `from` and `to` are polar angles from the top, `arc` the sweep around. */
  dome(r: number, tint: Tint, x = 0, y = 0, z = 0, o?: Opt & { from?: number; to?: number; start?: number; arc?: number }): this {
    const seg = o?.seg ?? 16;
    const from = o?.from ?? 0;
    const to = o?.to ?? Math.PI / 2;
    const g = new SphereGeometry(r, seg, Math.max(4, Math.round(seg * 0.5)), o?.start ?? 0, o?.arc ?? Math.PI * 2, from, to - from);
    return this.add(g, tint, x, y, z, o);
  }

  /** A faceted, slightly lumpy blob. */
  blob(r: number, tint: Tint, x = 0, y = 0, z = 0, o?: Opt & { detail?: number; lump?: number }): this {
    const g = new IcosahedronGeometry(r, o?.detail ?? 1);
    lumpy(g, o?.lump ?? 0.16, o?.seed ?? 1, 1.3 / r);
    return this.add(g, tint, x, y, z, { ...o, flat: o?.flat ?? true });
  }

  torus(R: number, r: number, tint: Tint, x = 0, y = 0, z = 0, o?: Opt & { arc?: number; tube?: number }): this {
    // Lies flat by default (axis up), unlike three's upright torus.
    const g = new TorusGeometry(R, r, o?.tube ?? 6, o?.seg ?? 20, o?.arc ?? Math.PI * 2);
    g.rotateX(-Math.PI / 2);
    return this.add(g, tint, x, y, z, o);
  }

  lathe(profile: [number, number][], tint: Tint, x = 0, y = 0, z = 0, o?: Opt): this {
    const g = new LatheGeometry(
      profile.map(([r, h]) => new Vector2(Math.max(r, 0.0001), h)),
      o?.seg ?? 14,
    );
    return this.add(g, tint, x, y, z, o);
  }

  tube(points: [number, number, number][], radius: number, tint: Tint, o?: Opt & { closed?: boolean; steps?: number }): this {
    const curve = new CatmullRomCurve3(
      points.map((p) => new Vector3(p[0], p[1], p[2])),
      o?.closed ?? false,
    );
    const g = new TubeGeometry(curve, o?.steps ?? points.length * 5, radius, o?.seg ?? 5, o?.closed ?? false);
    return this.add(g, tint, 0, 0, 0, o);
  }

  /** Straight thin bar between two points. */
  bar(a: [number, number, number], b: [number, number, number], thick: number, tint: Tint, o?: Opt & { round?: boolean }): this {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const dz = b[2] - a[2];
    const len = Math.hypot(dx, dy, dz);
    const g = o?.round ? new CylinderGeometry(thick / 2, thick / 2, len, 6) : new BoxGeometry(thick, len, thick);
    _q.setFromUnitVectors(_n.set(0, 1, 0), _p.set(dx / len, dy / len, dz / len));
    g.applyQuaternion(_q);
    return this.add(g, tint, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, o);
  }

  /** Triangular prism roof. Ridge runs along local z, base anchored. */
  gable(w: number, h: number, d: number, tint: Tint, x = 0, y = 0, z = 0, o?: Opt): this {
    const s = new Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(0, h);
    s.closePath();
    const g = new ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -d / 2);
    return this.add(g, tint, x, y, z, { ...o, flat: true });
  }

  /** Extrudes along local +z from 0 to depth. */
  extrude(shape: Shape, depth: number, tint: Tint, x = 0, y = 0, z = 0, o?: Opt & { bevel?: number; curve?: number }): this {
    const bevel = o?.bevel ?? 0;
    const g = new ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 1,
      curveSegments: o?.curve ?? 8,
    });
    return this.add(g, tint, x, y, z, { ...o, flat: o?.flat ?? true });
  }

  /** Flat disc facing up. */
  disc(r: number, tint: Tint, x = 0, y = 0, z = 0, o?: Opt): this {
    const g = new CircleGeometry(r, o?.seg ?? 20);
    g.rotateX(-Math.PI / 2);
    return this.add(g, tint, x, y, z, o);
  }

  /**
   * Additive radial falloff: a fake pool of light. Faces up unless rotated;
   * pass r: [Math.PI / 2, 0, 0] to face +z.
   */
  halo(r: number, color: ColorIn, strength: number, x = 0, y = 0, z = 0, o?: Opt): this {
    const seg = o?.seg ?? 18;
    const c = col(color);
    const pos: number[] = [];
    const cols: number[] = [];
    const stops: [number, number][] = [
      [0, 1],
      [0.3, 0.55],
      [0.62, 0.17],
      [1, 0],
    ];
    for (let k = 0; k < stops.length - 1; k++) {
      const [r0, i0] = stops[k];
      const [r1, i1] = stops[k + 1];
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2;
        const a1 = ((i + 1) / seg) * Math.PI * 2;
        const quad: [number, number, number][] = [
          [r0, a0, i0],
          [r1, a0, i1],
          [r1, a1, i1],
          [r0, a0, i0],
          [r1, a1, i1],
          [r0, a1, i0],
        ];
        for (const [rr, aa, ii] of quad) {
          pos.push(Math.sin(aa) * rr * r, 0, Math.cos(aa) * rr * r);
          cols.push(c.r * ii * strength, c.g * ii * strength, c.b * ii * strength);
        }
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
    g.computeVertexNormals();
    g.applyMatrix4(this.world(x, y, z, o));
    this.pools.push({
      pos: (g.getAttribute("position") as BufferAttribute).array as Float32Array,
      nor: (g.getAttribute("normal") as BufferAttribute).array as Float32Array,
      col: new Float32Array(cols),
      glow: 0,
    });
    this.tris += pos.length / 9;
    return this;
  }

  get empty(): boolean {
    return this.parts.length === 0 && this.pools.length === 0;
  }

  /** The merged surface mesh, or null when nothing was added. */
  mesh(material: Material = litMaterial(), shadow = true): Mesh | null {
    if (!this.parts.length) return null;
    const mesh = new Mesh(merge(this.parts, true), material);
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    return mesh;
  }

  poolMesh(): Mesh | null {
    if (!this.pools.length) return null;
    const mesh = new Mesh(merge(this.pools, false), poolMaterial());
    mesh.renderOrder = 2;
    return mesh;
  }

  /** Surface and light pools together. */
  build(material?: Material, shadow = true): Group {
    const g = new Group();
    const a = this.mesh(material, shadow);
    if (a) g.add(a);
    const b = this.poolMesh();
    if (b) g.add(b);
    return g;
  }
}

function merge(parts: Part[], withGlow: boolean): BufferGeometry {
  let n = 0;
  for (const p of parts) n += p.pos.length;
  const pos = new Float32Array(n);
  const nor = new Float32Array(n);
  const color = new Float32Array(n);
  const glow = withGlow ? new Float32Array(n / 3) : null;
  let o = 0;
  for (const p of parts) {
    pos.set(p.pos, o);
    nor.set(p.nor, o);
    color.set(p.col, o);
    if (glow && p.glow) glow.fill(p.glow, o / 3, (o + p.pos.length) / 3);
    o += p.pos.length;
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("normal", new BufferAttribute(nor, 3));
  g.setAttribute("color", new BufferAttribute(color, 3));
  if (glow) g.setAttribute("aGlow", new BufferAttribute(glow, 1));
  g.computeBoundingSphere();
  g.computeBoundingBox();
  return g;
}

/** Pushes vertices in and out along their direction from the centre. Shared vertices stay joined. */
export function lumpy(g: BufferGeometry, amount: number, seed: number, freq = 1): void {
  const pos = g.getAttribute("position") as BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const k = 1 + (noise3(x * freq + 11.3, y * freq + 4.7, z * freq + 7.9, seed) * 2 - 1) * amount;
    pos.setXYZ(i, x * k, y * k, z * k);
  }
}

/* ── Shapes ───────────────────────────────────────────────────────────── */

export function gearShape(outer: number, root: number, teeth: number, hole = 0): Shape {
  const s = new Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts: [number, number][] = [
      [root, a],
      [root, a + step * 0.22],
      [outer, a + step * 0.34],
      [outer, a + step * 0.66],
      [root, a + step * 0.78],
    ];
    for (const [r, ang] of pts) {
      const x = Math.cos(ang) * r;
      const y = Math.sin(ang) * r;
      if (i === 0 && r === root && ang === a) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
  }
  s.closePath();
  if (hole > 0) {
    const h = new Shape();
    h.absarc(0, 0, hole, 0, Math.PI * 2, true);
    s.holes.push(h);
  }
  return s;
}

/** A gear lying in the xy plane, centred on z. */
export function gearGeometry(outer: number, root: number, teeth: number, thick: number, hole = 0): BufferGeometry {
  const g = new ExtrudeGeometry(gearShape(outer, root, teeth, hole), { depth: thick, bevelEnabled: false, curveSegments: 10 });
  g.translate(0, 0, -thick / 2);
  return g;
}

/** Rectangle with rounded corners in the xy plane, centred. */
export function roundedRect(w: number, h: number, r: number): Shape {
  const s = new Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/* ── Island base ──────────────────────────────────────────────────────── */

export type IslandOpts = {
  radius: number;
  seed: number;
  depth?: number;
  /** Outline irregularity, 0 to about 0.2. */
  wobble?: number;
  /** Higher keeps the rock wide for longer before it tapers. */
  taper?: number;
  top?: [ColorIn, ColorIn];
  lip?: ColorIn;
  soil?: ColorIn;
  rock?: [ColorIn, ColorIn];
  seg?: number;
  rings?: number;
  /** Where the lowest point hangs, as an offset from the centre. */
  tip?: [number, number];
  /** Thickness of the turf layer. */
  turf?: number;
  /** Number of hanging rock spurs underneath. */
  spurs?: number;
};

/**
 * A floating island: a flat, softly mottled top at y = 0, a turf lip, a band
 * of soil and faceted rock tapering to a point. Returns the outline radius
 * at an angle (0 is +z, turning towards +x) so props can sit near the edge.
 */
export function island(b: Batch, o: IslandOpts): (theta: number) => number {
  const seg = o.seg ?? 30;
  const rings = o.rings ?? 7;
  const depth = o.depth ?? o.radius * 0.95;
  const wobble = o.wobble ?? 0.1;
  const taper = o.taper ?? 1.6;
  const top = o.top ?? [PAL.sage, PAL.sageDark];
  const lip = col(o.lip ?? PAL.sageDark);
  const soil = col(o.soil ?? PAL.earth);
  const rock = o.rock ?? [PAL.rock, PAL.rockDark];
  const turf = o.turf ?? 0.12;
  const r0 = rng(o.seed);
  const ph = [r0() * 6.28, r0() * 6.28, r0() * 6.28];
  const outline = (t: number) =>
    o.radius *
    (1 +
      wobble *
        (0.5 * Math.sin(2 * t + ph[0]) + 0.32 * Math.sin(3 * t + ph[1]) + 0.18 * Math.sin(5 * t + ph[2])));

  const pos: number[] = [];
  const cols: number[] = [];
  const tri = (a: number[], bb: number[], c: number[], ca: Color, cb: Color, cc: Color) => {
    pos.push(a[0], a[1], a[2], bb[0], bb[1], bb[2], c[0], c[1], c[2]);
    cols.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
  };
  const at = (t: number, r: number, y: number) => [Math.sin(t) * r, y, Math.cos(t) * r];

  // Top: three bands so the colour can drift from the middle to the edge.
  const bands = [0, 0.45, 0.8, 1];
  const topCol = (t: number, f: number) => {
    const base = mix(top[0], top[1], Math.pow(f, 1.5));
    const n = noise3(Math.sin(t) * f * 2.2 + 3, Math.cos(t) * f * 2.2 + 9, 0.5, o.seed);
    return base.multiplyScalar(0.9 + n * 0.2);
  };
  for (let i = 0; i < seg; i++) {
    const t0 = (i / seg) * Math.PI * 2;
    const t1 = ((i + 1) / seg) * Math.PI * 2;
    for (let k = 0; k < bands.length - 1; k++) {
      const f0 = bands[k];
      const f1 = bands[k + 1];
      const a = at(t0, outline(t0) * f0, 0);
      const bq = at(t0, outline(t0) * f1, 0);
      const c = at(t1, outline(t1) * f1, 0);
      const d = at(t1, outline(t1) * f0, 0);
      tri(a, bq, c, topCol(t0, f0), topCol(t0, f1), topCol(t1, f1));
      if (k > 0) tri(a, c, d, topCol(t0, f0), topCol(t1, f1), topCol(t1, f0));
    }
  }

  // Sides: turf lip, soil band, then rock rings down to the tip.
  const levels: { y: number; s: number; kind: number }[] = [
    { y: 0, s: 1, kind: 0 },
    { y: -turf, s: 1.012, kind: 0 },
    { y: -turf - 0.02, s: 0.955, kind: 1 },
    { y: -turf - depth * 0.1, s: 0.93, kind: 1 },
  ];
  for (let k = 1; k <= rings; k++) {
    const f = k / (rings + 0.35);
    levels.push({ y: -turf - depth * (0.1 + 0.9 * f), s: 0.93 * Math.pow(1 - Math.pow(f, taper), 0.75), kind: 2 });
  }
  const tipX = o.tip?.[0] ?? 0;
  const tipZ = o.tip?.[1] ?? 0;
  const ringPoint = (li: number, i: number) => {
    const L = levels[li];
    const t = ((i % seg) / seg) * Math.PI * 2;
    const f = Math.min(1, -L.y / depth);
    let r = outline(t) * L.s;
    let y = L.y;
    if (L.kind === 2) {
      const n = noise3(Math.sin(t) * 2.4 + 5, f * 4.2, Math.cos(t) * 2.4 + 5, o.seed + 3);
      const coarse = noise3(Math.sin(t) * 1.1 + 2, f * 1.6, Math.cos(t) * 1.1 + 2, o.seed + 11);
      r *= 0.62 + n * 0.4 + coarse * 0.36;
      y += (noise3(Math.sin(t) * 3 + 1, f * 3, Math.cos(t) * 3 + 1, o.seed + 7) - 0.5) * depth * 0.16;
    }
    return [Math.sin(t) * r + tipX * f * f, y, Math.cos(t) * r + tipZ * f * f];
  };
  const sideCol = (li: number, i: number, lower: boolean) => {
    const L = levels[lower ? li + 1 : li];
    if (levels[li + 1].kind === 0) return lip;
    if (levels[li + 1].kind === 1) return soil;
    const f = Math.min(1, -L.y / depth);
    const v = 0.88 + hash3(li, i, lower ? 1 : 0, o.seed) * 0.24;
    return mix(rock[0], rock[1], Math.pow(f, 0.8)).multiplyScalar(v);
  };
  for (let li = 0; li < levels.length - 1; li++) {
    for (let i = 0; i < seg; i++) {
      const a = ringPoint(li, i);
      const bq = ringPoint(li, i + 1);
      const c = ringPoint(li + 1, i + 1);
      const d = ringPoint(li + 1, i);
      // Rock facets get one shade per triangle; turf and soil stay even.
      const rocky = levels[li + 1].kind === 2;
      const c1 = sideCol(li, i, false);
      const c2 = sideCol(li, i, true);
      if (rocky) {
        tri(a, d, c, c1, c2, c2);
        const c3 = sideCol(li, i + 7, false);
        tri(a, c, bq, c3, c2, c3);
      } else {
        tri(a, d, c, c1, c1, c1);
        tri(a, c, bq, c1, c1, c1);
      }
    }
  }
  const last = levels.length - 1;
  const tip = [tipX, -turf - depth * 1.04, tipZ];
  const tipC = col(rock[1]).clone().multiplyScalar(0.9);
  for (let i = 0; i < seg; i++) {
    tri(ringPoint(last, i), tip, ringPoint(last, i + 1), sideCol(last - 1, i, true), tipC, sideCol(last - 1, i, true));
  }
  b.raw(pos, cols);

  // Hanging spurs break the cone into something that looks torn loose.
  const spurs = o.spurs ?? 5;
  for (let i = 0; i < spurs; i++) {
    const a = r0() * Math.PI * 2;
    const d = (0.25 + r0() * 0.42) * o.radius;
    const f = 1 - d / o.radius;
    const len = depth * (0.2 + r0() * 0.22);
    const rr = o.radius * (0.1 + r0() * 0.07);
    b.blob(rr, [rock[1], mix(rock[0], rock[1], 0.45)], Math.sin(a) * d + tipX * f * f, -turf - depth * (0.35 + f * 0.55) - len * 0.2, Math.cos(a) * d + tipZ * f * f, {
      seed: o.seed + i * 13,
      lump: 0.3,
      s: [1, len / rr, 1],
      vary: 0.1,
    });
  }
  return outline;
}

/* ── Nature ───────────────────────────────────────────────────────────── */

export type TreeOpts = {
  h?: number;
  kind?: "round" | "pine" | "cypress" | "blossom";
  seed?: number;
  leaf?: [ColorIn, ColorIn];
  trunk?: ColorIn;
  y?: number;
};

export function tree(b: Batch, x: number, z: number, o: TreeOpts = {}): void {
  const r = rng((o.seed ?? 1) * 7919 + 13);
  const h = o.h ?? 0.8;
  const kind = o.kind ?? "round";
  const trunk = o.trunk ?? PAL.woodDark;
  const lean = wob(r, 0.07);
  b.push(x, o.y ?? 0, z, r() * 6.28, 1, lean, wob(r, 0.07));
  if (kind === "pine") {
    const leaf = o.leaf ?? [PAL.sageDeep, PAL.sage];
    b.cyl(h * 0.035, h * 0.055, h * 0.3, [shade(trunk, 0.7), trunk], 0, 0, 0, { seg: 6 });
    const tiers = 3;
    for (let i = 0; i < tiers; i++) {
      const f = i / tiers;
      const rr = h * (0.26 - f * 0.14);
      const hh = h * 0.42;
      b.cone(rr, hh, [mix(leaf[0], leaf[1], f * 0.5), mix(leaf[0], leaf[1], 0.5 + f * 0.5)], wob(r, 0.01), h * (0.2 + f * 0.48), wob(r, 0.01), {
        seg: 7,
        flat: true,
        ry: r() * 3,
      });
    }
  } else if (kind === "cypress") {
    const leaf = o.leaf ?? [PAL.sageDeep, PAL.sageDark];
    b.cyl(h * 0.03, h * 0.04, h * 0.16, trunk, 0, 0, 0, { seg: 6 });
    b.lathe(
      [
        [0, 0],
        [h * 0.13, h * 0.1],
        [h * 0.15, h * 0.3],
        [h * 0.1, h * 0.62],
        [0, h * 0.9],
      ],
      leaf,
      0,
      h * 0.1,
      0,
      { seg: 7, flat: true },
    );
  } else {
    const leaf = o.leaf ?? (kind === "blossom" ? [PAL.bone, PAL.paper] : [PAL.sageDark, PAL.sageLight]);
    b.cyl(h * 0.04, h * 0.07, h * 0.5, [shade(trunk, 0.7), trunk], 0, 0, 0, { seg: 6 });
    b.bar([0, h * 0.34, 0], [h * 0.16, h * 0.56, h * 0.05], h * 0.035, trunk, { round: true });
    const blobs: [number, number, number, number][] = [
      [0, 0.68, 0, 0.3],
      [0.2, 0.6, 0.06, 0.2],
      [-0.17, 0.57, -0.08, 0.21],
      [0.04, 0.86, -0.03, 0.19],
      [-0.02, 0.6, 0.19, 0.17],
    ];
    blobs.forEach(([bx, by, bz, br], i) => {
      b.blob(h * br * (0.9 + r() * 0.2), leaf, h * bx, h * by, h * bz, { seed: (o.seed ?? 1) * 31 + i, lump: 0.2, ry: r() * 6 });
    });
  }
  b.pop();
}

export function rock(b: Batch, x: number, y: number, z: number, r: number, seed: number, tint: Tint = [PAL.rockDark, PAL.stone]): void {
  const q = rng(seed * 101 + 7);
  b.blob(r, tint, x, y + r * 0.3, z, {
    seed,
    lump: 0.3,
    s: [1 + wob(q, 0.25), 0.62 + wob(q, 0.15), 1 + wob(q, 0.25)],
    ry: q() * 6.28,
    vary: 0.08,
  });
}

export function bush(b: Batch, x: number, z: number, r: number, seed: number, tint: Tint = [PAL.sageDeep, PAL.sage], y = 0): void {
  const q = rng(seed * 57 + 3);
  b.blob(r, tint, x, y + r * 0.55, z, { seed, lump: 0.22, s: [1, 0.78, 1], ry: q() * 6 });
  b.blob(r * 0.66, tint, x + r * 0.7 * Math.cos(q() * 6), y + r * 0.36, z + r * 0.6, { seed: seed + 9, lump: 0.22, s: [1, 0.8, 1] });
}

/** A scatter of tiny flowers: short stems with coloured heads. */
export function flowers(b: Batch, x: number, z: number, spread: number, count: number, seed: number, heads: ColorIn[] = [PAL.cream, PAL.sand, PAL.copperLight], y = 0): void {
  const q = rng(seed * 211 + 5);
  for (let i = 0; i < count; i++) {
    const a = q() * 6.28;
    const d = Math.sqrt(q()) * spread;
    const fx = x + Math.cos(a) * d;
    const fz = z + Math.sin(a) * d;
    const h = 0.05 + q() * 0.05;
    b.box(0.008, h, 0.008, PAL.sageDark, fx, y, fz);
    b.blob(0.02 + q() * 0.012, pick(q, heads), fx, y + h + 0.01, fz, { detail: 0, lump: 0, seed: i });
  }
}

/** Small clumps of grass blades, to break up flat ground. */
export function tufts(b: Batch, cx: number, cz: number, spread: number, count: number, seed: number, tint: Tint = [PAL.sageDeep, PAL.sage], y = 0): void {
  const q = rng(seed * 131 + 17);
  for (let i = 0; i < count; i++) {
    const a = q() * 6.28;
    const d = Math.sqrt(q()) * spread;
    const x = cx + Math.cos(a) * d;
    const z = cz + Math.sin(a) * d;
    const n = 2 + Math.floor(q() * 2);
    for (let k = 0; k < n; k++) {
      b.cone(0.014, 0.05 + q() * 0.045, tint, x + wob(q, 0.022), y, z + wob(q, 0.022), { seg: 3, r: [wob(q, 0.3), q() * 6, wob(q, 0.3)] });
    }
  }
}

/** Flat irregular patch just above the ground: paths, beds, clearings. */
export function patch(b: Batch, x: number, z: number, r: number, tint: ColorIn, seed: number, y = 0.012, stretch: [number, number] = [1, 1], ry = 0): void {
  const q = rng(seed * 17 + 1);
  const seg = 11;
  const s = new Shape();
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const rr = r * (0.82 + q() * 0.3);
    const px = Math.cos(a) * rr * stretch[0];
    const py = Math.sin(a) * rr * stretch[1];
    if (i === 0) s.moveTo(px, py);
    else s.lineTo(px, py);
  }
  s.closePath();
  const g = new ExtrudeGeometry(s, { depth: 0.001, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  b.add(g, tint, x, y, z, { ry, flat: true });
}

/** Stepping stones along a polyline. */
export function stones(b: Batch, pts: [number, number][], gap: number, seed: number, tint: ColorIn = PAL.stoneLight, size = 0.1, y = 0): void {
  const q = rng(seed * 43 + 9);
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i];
    const [x1, z1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(1, Math.round(len / gap));
    for (let k = 0; k < n; k++) {
      const f = (k + 0.5) / n;
      const sx = x0 + (x1 - x0) * f + wob(q, gap * 0.14);
      const sz = z0 + (z1 - z0) * f + wob(q, gap * 0.14);
      b.cyl(size * (0.8 + q() * 0.35), size * (0.9 + q() * 0.35), 0.025, shade(tint, 0.9 + q() * 0.16), sx, y, sz, {
        seg: 6,
        ry: q() * 3,
        s: [1, 1, 0.75 + q() * 0.3],
        flat: true,
      });
    }
  }
}

/* ── Buildings ────────────────────────────────────────────────────────── */

export type WindowOpts = {
  frame?: ColorIn;
  light?: [ColorIn, ColorIn];
  /** Vertical and horizontal glazing bars. */
  bars?: [number, number];
  /** Halo strength in front of the glass, 0 for none. */
  halo?: number;
  /** Length of the pool of light thrown on the ground, 0 for none. */
  spill?: number;
  /** Height of the ground below the window, for the spill. */
  drop?: number;
  arched?: boolean;
  sill?: boolean;
  dark?: boolean;
};

/** A window on a wall facing local +z after `ry`. x, y, z is the centre of the glass on the wall plane. */
export function litWindow(b: Batch, x: number, y: number, z: number, ry: number, w: number, h: number, o: WindowOpts = {}): void {
  const frame = o.frame ?? PAL.woodDark;
  const light = o.light ?? [PAL.warmDeep, PAL.warmHi];
  const t = Math.min(w, h) * 0.13;
  b.push(x, y, z, ry);
  b.box(w + t * 2, h + t * 2, 0.02, frame, 0, -h / 2 - t, 0);
  if (o.dark) b.box(w, h, 0.026, [PAL.night, PAL.slate], 0, -h / 2, 0);
  else b.box(w, h, 0.026, light, 0, -h / 2, 0, { glow: true });
  if (o.arched) {
    b.cyl(w / 2 + t, w / 2 + t, 0.018, frame, 0, h / 2, 0, { r: [Math.PI / 2, 0, 0], seg: 12, center: true });
    b.cyl(w / 2, w / 2, 0.024, o.dark ? PAL.slate : light[1], 0, h / 2, 0, { r: [Math.PI / 2, 0, 0], seg: 12, center: true, glow: !o.dark });
  }
  const [bv, bh] = o.bars ?? [1, 1];
  for (let i = 1; i <= bv; i++) b.box(t * 0.55, h, 0.034, frame, -w / 2 + (w * i) / (bv + 1), -h / 2, 0);
  for (let i = 1; i <= bh; i++) b.box(w, t * 0.55, 0.034, frame, 0, -h / 2 + (h * i) / (bh + 1) - t * 0.27, 0);
  if (o.sill ?? true) b.box(w + t * 3.4, t * 0.9, 0.05, frame, 0, -h / 2 - t * 1.6, 0.012);
  if (!o.dark) {
    const halo = o.halo ?? 0.3;
    if (halo > 0) b.halo(Math.max(w, h) * 1.7, light[0], halo, 0, 0, 0.03, { r: [Math.PI / 2, 0, 0] });
    const spill = o.spill ?? 0;
    if (spill > 0) b.halo(1, light[0], 0.24, 0, -(o.drop ?? y) + 0.02, spill * 0.6, { s: [spill * 0.62, 1, spill] });
  }
  b.pop();
}

export type HouseOpts = {
  w: number;
  d: number;
  h: number;
  roofH?: number;
  wall?: Tint;
  roof?: Tint;
  base?: ColorIn;
  /** Roof overhang past the walls. */
  eave?: number;
  chimney?: boolean;
  door?: ColorIn | false;
};

/** Walls, a gable roof with the ridge along local x, and optionally a door on the +z wall. */
export function cottage(b: Batch, o: HouseOpts): void {
  const wall = o.wall ?? [PAL.bone, PAL.cream];
  const roof = o.roof ?? [PAL.copperDark, PAL.copper];
  const roofH = o.roofH ?? o.w * 0.42;
  const eave = o.eave ?? 0.05;
  b.box(o.w + 0.04, 0.05, o.d + 0.04, o.base ?? PAL.stoneDark, 0, 0, 0);
  b.box(o.w, o.h, o.d, wall, 0, 0.04, 0);
  // Gable ends are part of the prism; rotate so the ridge follows x.
  b.gable(o.d + eave * 2, roofH, o.w + eave * 2, roof, 0, o.h + 0.03, 0, { ry: Math.PI / 2, vary: 0.05 });
  b.box(o.w + eave * 2 + 0.02, 0.025, 0.05, shade(col(Array.isArray(roof) ? roof[1] : roof), 0.8), 0, o.h + roofH + 0.012, 0);
  if (o.chimney) {
    b.box(0.09, roofH * 0.9, 0.09, [PAL.stoneDark, PAL.stone], o.w * 0.26, o.h + roofH * 0.35, -o.d * 0.16);
    b.box(0.115, 0.025, 0.115, PAL.stoneDark, o.w * 0.26, o.h + roofH * 1.25, -o.d * 0.16);
  }
  if (o.door !== false) {
    const dc = o.door ?? PAL.woodDark;
    const dh = Math.min(o.h * 0.72, 0.3);
    b.box(dh * 0.5, dh, 0.02, dc, 0, 0.04, o.d / 2 + 0.006);
    b.box(dh * 0.62, 0.02, 0.07, PAL.stone, 0, 0.02, o.d / 2 + 0.04);
    b.ball(0.011, PAL.brass, dh * 0.15, 0.04 + dh * 0.48, o.d / 2 + 0.02, { seg: 6 });
  }
}

/** A lantern on a post. The head glows; the pool is painted on the ground. */
export function lampPost(b: Batch, x: number, z: number, h = 0.5, y = 0, light: ColorIn = PAL.warm): void {
  b.push(x, y, z);
  b.cyl(0.03, 0.04, 0.03, PAL.rockDark, 0, 0, 0, { seg: 6 });
  b.cyl(0.011, 0.014, h, PAL.rockDark, 0, 0, 0, { seg: 5 });
  b.box(0.07, 0.012, 0.07, PAL.rockDark, 0, h, 0);
  b.box(0.05, 0.065, 0.05, light, 0, h + 0.012, 0, { glow: true });
  b.cone(0.055, 0.04, PAL.rockDark, 0, h + 0.077, 0, { seg: 4, ry: Math.PI / 4 });
  b.halo(0.5, light, 0.17, 0, 0.02, 0);
  b.halo(0.13, light, 0.4, 0, h + 0.045, 0.03, { r: [Math.PI / 2, 0, 0] });
  b.pop();
}

/** Posts and rails along a polyline. */
export function fence(b: Batch, pts: [number, number, number][], h: number, tint: ColorIn = PAL.wood, rails = 2): void {
  for (let i = 0; i < pts.length; i++) {
    const [x, y, z] = pts[i];
    b.box(h * 0.13, h, h * 0.13, tint, x, y, z);
    if (i === pts.length - 1) break;
    const [x1, y1, z1] = pts[i + 1];
    for (let k = 0; k < rails; k++) {
      const f = rails === 1 ? 0.9 : 0.45 + (k / (rails - 1)) * 0.47;
      b.bar([x, y + h * f, z], [x1, y1 + h * f, z1], h * 0.07, shade(tint, 0.92));
    }
  }
}

/* ── Small robot ──────────────────────────────────────────────────────── */

export type RobotOpts = {
  body?: Tint;
  accent?: ColorIn;
  eye?: ColorIn;
  /** tracks roll on the ground, hover floats on a small thruster. */
  kind?: "tracks" | "hover";
  /** Head turn in radians. */
  look?: number;
  armL?: number;
  armR?: number;
  seed?: number;
};

/** About 0.4 tall at scale 1, facing +z. Boxy, calm, a little worn. */
export function robotInto(b: Batch, o: RobotOpts = {}): void {
  const body = o.body ?? [PAL.bone, PAL.cream];
  const accent = o.accent ?? PAL.copper;
  const eye = o.eye ?? PAL.warm;
  const dark = PAL.deep;
  const hover = o.kind === "hover";
  const base = hover ? 0.1 : 0.05;
  if (hover) {
    b.cone(0.06, 0.07, [PAL.slate, dark], 0, 0.1, 0, { seg: 8, r: [Math.PI, 0, 0] });
    b.cyl(0.045, 0.03, 0.018, PAL.holo, 0, 0.012, 0, { seg: 8, glow: true });
    b.halo(0.2, PAL.holo, 0.35, 0, -0.05, 0);
  } else {
    for (const sx of [-1, 1]) {
      b.box(0.05, 0.06, 0.19, dark, sx * 0.085, 0, 0);
      b.cyl(0.03, 0.03, 0.052, PAL.rockDark, sx * 0.085, 0.03, 0.085, { r: [0, 0, Math.PI / 2], seg: 8, center: true });
      b.cyl(0.03, 0.03, 0.052, PAL.rockDark, sx * 0.085, 0.03, -0.085, { r: [0, 0, Math.PI / 2], seg: 8, center: true });
    }
  }
  b.box(0.17, 0.16, 0.14, body, 0, base, 0);
  b.box(0.19, 0.022, 0.16, accent, 0, base + 0.035, 0);
  b.box(0.07, 0.05, 0.01, dark, 0.02, base + 0.08, 0.071);
  b.box(0.016, 0.016, 0.012, eye, 0.035, base + 0.105, 0.074, { glow: true });
  b.cyl(0.022, 0.03, 0.03, dark, 0, base + 0.16, 0, { seg: 8 });
  // Head
  b.push(0, base + 0.185, 0, o.look ?? 0);
  b.box(0.15, 0.105, 0.125, body, 0, 0, 0);
  b.box(0.12, 0.052, 0.012, PAL.ink, 0, 0.03, 0.06);
  b.box(0.026, 0.026, 0.012, eye, -0.03, 0.043, 0.064, { glow: true });
  b.box(0.026, 0.026, 0.012, eye, 0.03, 0.043, 0.064, { glow: true });
  b.cyl(0.004, 0.004, 0.07, dark, 0.04, 0.105, -0.02, { seg: 4 });
  b.ball(0.013, accent, 0.04, 0.18, -0.02, { seg: 6 });
  b.cyl(0.02, 0.02, 0.016, accent, -0.082, 0.05, 0, { r: [0, 0, Math.PI / 2], seg: 8, center: true });
  b.cyl(0.02, 0.02, 0.016, accent, 0.082, 0.05, 0, { r: [0, 0, Math.PI / 2], seg: 8, center: true });
  b.pop();
  // Arms hang from the shoulders and swing forward by armL / armR.
  for (const [sx, swing] of [
    [-1, o.armL ?? 0.2],
    [1, o.armR ?? -0.1],
  ] as const) {
    b.push(sx * 0.105, base + 0.13, 0, 0, 1, -swing);
    b.ball(0.022, dark, 0, 0, 0, { seg: 6 });
    b.cyl(0.012, 0.012, 0.1, PAL.stone, 0, -0.1, 0, { seg: 5 });
    b.box(0.032, 0.03, 0.032, dark, 0, -0.125, 0);
    b.pop();
  }
}

export function makeRobot(o: RobotOpts = {}, material?: Material): Group {
  const b = new Batch();
  robotInto(b, o);
  return b.build(material);
}

/* ── Hotspots ─────────────────────────────────────────────────────────── */

export type HotspotRig = {
  hotspot: Hotspot;
  group: Group;
  material: LitMaterial;
  /** Adds an animated child that shares the hotspot's highlight. */
  part: (build: (b: Batch) => void) => Group;
  setGlow: (amount: number) => void;
};

export type HotspotOpts = {
  x: number;
  z: number;
  y?: number;
  ry?: number;
  /** Where the label sits, above the group's origin. */
  labelY: number;
  /** Invisible click volume: radius and height. */
  hit: [number, number];
  /** Radius of the ring of light that answers hover. */
  ring?: number;
};

let hitMat: MeshBasicMaterial | null = null;

/**
 * Wraps a prop as a hotspot: its own material for the highlight, a generous
 * invisible click volume, a label anchor and a ring of light on the ground.
 * The ring is returned through `parent` so it does not stretch the prop's bounds.
 */
export function makeHotspot(parent: Object3D, id: string, o: HotspotOpts, build: (b: Batch) => void): HotspotRig {
  const material = makeLit();
  const group = new Group();
  group.name = id;
  group.position.set(o.x, o.y ?? 0, o.z);
  group.rotation.y = o.ry ?? 0;
  const b = new Batch();
  build(b);
  group.add(b.build(material));

  hitMat ??= new MeshBasicMaterial({ visible: false });
  const hit = new Mesh(new CylinderGeometry(o.hit[0], o.hit[0], o.hit[1], 10), hitMat);
  hit.position.y = o.hit[1] / 2;
  group.add(hit);

  const anchor = new Object3D();
  anchor.position.y = o.labelY;
  group.add(anchor);

  const rb = new Batch();
  const rr = o.ring ?? o.hit[0] * 1.25;
  rb.halo(rr * 1.5, PAL.warm, 0.42, 0, 0, 0, { seg: 24 });
  const ring = rb.poolMesh()!;
  const ringMat = poolMaterial().clone();
  ringMat.opacity = 0;
  ring.material = ringMat;
  ring.position.set(o.x, (o.y ?? 0) + 0.03, o.z);
  ring.visible = false;
  parent.add(ring);
  parent.add(group);

  return {
    hotspot: { id, object: group, anchor },
    group,
    material,
    part(fn) {
      const pb = new Batch();
      fn(pb);
      const g = pb.build(material);
      group.add(g);
      return g;
    },
    setGlow(amount) {
      material.userData.hot.value = amount;
      ringMat.opacity = amount;
      ring.visible = amount > 0.004;
    },
  };
}

/** Collects rigs into the two things a World needs. */
export function hotspotSet(rigs: HotspotRig[]): { hotspots: Hotspot[]; setHotspotGlow: (id: string, amount: number) => void } {
  const byId = new Map(rigs.map((r) => [r.hotspot.id, r]));
  return {
    hotspots: rigs.map((r) => r.hotspot),
    setHotspotGlow: (id, amount) => byId.get(id)?.setGlow(amount),
  };
}

export const TAU = Math.PI * 2;

/**
 * A frame standing on a sphere: origin at dir * radius, +y along dir, and +z
 * leaning towards `toward` when given. For placing things on a small planet.
 */
export function frameOn(dir: Vector3, radius: number, toward?: Vector3, spin = 0): Matrix4 {
  const y = dir.clone().normalize();
  const ref = toward ? toward.clone() : Math.abs(y.y) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0);
  const z = ref.addScaledVector(y, -ref.dot(y)).normalize();
  const x = new Vector3().crossVectors(y, z);
  const m = new Matrix4().makeBasis(x, y, z);
  if (spin) m.multiply(new Matrix4().makeRotationY(spin));
  m.setPosition(y.multiplyScalar(radius));
  return m;
}
