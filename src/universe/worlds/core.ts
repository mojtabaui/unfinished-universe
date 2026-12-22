import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  BackSide,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  PointLight,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from "three";
import type { BuildOptions, World } from "../types";
import { Batch, PAL, TAU, col, cottage, frameOn, glowSprite, litWindow, mix, noise3, rng, robotInto, shade, tree, wob } from "../kit";

const R = 2.2;
const CRUST = 0.2;
const GAP = 0.5;

type Face = {
  v: Vector3[];
  /** The same corners pushed out to the terrain height. */
  p: Vector3[];
  keys: string[];
  centre: Vector3;
  color: Color;
  removed: boolean;
  land: boolean;
  n: number;
};

// Land is nudged up around `bias` so the open side is cut through ground, not sea.
const bias = new Vector3(0, 1, 0);
const terrain = (d: Vector3) => {
  const a = d.angleTo(bias);
  return (
    noise3(d.x * 1.55 + 10, d.y * 1.55 + 20, d.z * 1.55 + 30, 77) * 0.68 +
    noise3(d.x * 4.3 + 3, d.y * 4.3 + 8, d.z * 4.3 + 5, 78) * 0.32 +
    0.045 +
    0.13 * Math.exp(-(a * a) / 0.55)
  );
};
const sstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const heightAt = (d: Vector3) => {
  const n = terrain(d);
  return sstep(0.505, 0.56, n) * 0.05 + Math.max(0, n - 0.66) * 0.5;
};

export function buildCore(o: BuildOptions): World {
  const low = o.quality === "low";
  const group = new Group();
  group.name = "core";

  // The unfinished side is turned towards the arrival camera, up and a little left.
  const az = 0.55;
  const el = 0.26;
  const toCam = new Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const right = new Vector3(Math.cos(az), 0, -Math.sin(az));
  const up = new Vector3().crossVectors(toCam, right);
  const gapDir = toCam.clone().multiplyScalar(0.56).addScaledVector(right, -0.34).addScaledVector(up, 0.76).normalize();
  bias.copy(gapDir);
  const gu = right.clone().addScaledVector(gapDir, -right.dot(gapDir)).normalize();
  const gv = new Vector3().crossVectors(gapDir, gu);
  /** Direction at angle `alpha` away from the gap centre, at clock position `phi`. */
  const rimDir = (phi: number, alpha: number) =>
    gapDir
      .clone()
      .multiplyScalar(Math.cos(alpha))
      .addScaledVector(gu, Math.cos(phi) * Math.sin(alpha))
      .addScaledVector(gv, Math.sin(phi) * Math.sin(alpha));

  /* ── Surface faces ───────────────────────────────────────────────── */
  const ico = new IcosahedronGeometry(1, low ? 5 : 8);
  const P = (ico.getAttribute("position") as BufferAttribute).array as Float32Array;
  const faces: Face[] = [];
  const edges = new Map<string, number[]>();
  const keyOf = (v: Vector3) => `${Math.round(v.x * 5000)},${Math.round(v.y * 5000)},${Math.round(v.z * 5000)}`;
  const edgeKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  for (let i = 0; i < P.length; i += 9) {
    const v = [0, 3, 6].map((k) => new Vector3(P[i + k], P[i + k + 1], P[i + k + 2]).normalize());
    const centre = v[0].clone().add(v[1]).add(v[2]).normalize();
    const n = terrain(centre);
    const lat = Math.abs(centre.y);
    let color: Color;
    const land = n > 0.512;
    if (lat > 0.88 - (n - 0.5) * 0.3) color = mix(PAL.haze, PAL.paper, n);
    else if (n > 0.73) color = mix(PAL.stone, PAL.paper, sstep(0.73, 0.8, n));
    else if (n > 0.66) color = mix(PAL.sageDark, PAL.stone, sstep(0.66, 0.73, n));
    else if (n > 0.535) color = mix(PAL.sage, PAL.sageLight, noise3(centre.x * 6, centre.y * 6, centre.z * 6, 5));
    else if (n > 0.512) color = mix(PAL.sand, PAL.sage, 0.35);
    else color = mix(PAL.deep, 0x41678a, sstep(0.3, 0.512, n));
    color.multiplyScalar(0.93 + noise3(centre.x * 14, centre.y * 14, centre.z * 14, 9) * 0.14);
    const edgeNoise = 0.8 + 0.5 * noise3(centre.x * 3.3 + 1, centre.y * 3.3 + 2, centre.z * 3.3 + 3, 21);
    const removed = centre.angleTo(gapDir) < GAP * edgeNoise;
    const keys = v.map(keyOf);
    const f: Face = { v, p: v.map((q) => q.clone().multiplyScalar(R + heightAt(q))), keys, centre, color, removed, land, n };
    const idx = faces.length;
    faces.push(f);
    for (let e = 0; e < 3; e++) {
      const k = edgeKey(keys[e], keys[(e + 1) % 3]);
      const list = edges.get(k);
      if (list) list.push(idx);
      else edges.set(k, [idx]);
    }
  }
  const neighbour = (fi: number, e: number) => {
    const f = faces[fi];
    const list = edges.get(edgeKey(f.keys[e], f.keys[(e + 1) % 3]))!;
    return list[0] === fi ? list[1] : list[0];
  };

  const soilTop = col(PAL.earth);
  const soilLow = mix(PAL.copperDark, PAL.woodDark, 0.5);
  const inner = (v: Vector3) => v.clone().multiplyScalar(R - CRUST);
  const pushTri = (pos: number[], cols: number[], a: Vector3, b: Vector3, c: Vector3, ca: Color, cb: Color, cc: Color) => {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    cols.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
  };
  /** The cut edge of the crust between two surface corners. */
  const wall = (pos: number[], cols: number[], a: Vector3, b: Vector3, va: Vector3, vb: Vector3) => {
    pushTri(pos, cols, a, inner(vb), b, soilTop, soilLow, soilTop);
    pushTri(pos, cols, a, inner(va), inner(vb), soilTop, soilLow, soilLow);
  };

  const pos: number[] = [];
  const cols: number[] = [];
  const linePos: number[] = [];
  const lineSeen = new Set<string>();
  faces.forEach((f, fi) => {
    if (!f.removed) {
      pushTri(pos, cols, f.p[0], f.p[1], f.p[2], f.color, f.color, f.color);
      for (let e = 0; e < 3; e++) {
        const nb = neighbour(fi, e);
        if (faces[nb].removed) wall(pos, cols, f.p[e], f.p[(e + 1) % 3], f.v[e], f.v[(e + 1) % 3]);
      }
      return;
    }
    // Where the surface will go: only the drawing exists so far.
    for (let e = 0; e < 3; e++) {
      const k = edgeKey(f.keys[e], f.keys[(e + 1) % 3]);
      if (lineSeen.has(k)) continue;
      lineSeen.add(k);
      const a = f.v[e];
      const b = f.v[(e + 1) % 3];
      linePos.push(a.x * R, a.y * R, a.z * R, b.x * R, b.y * R, b.z * R);
    }
  });

  const b = new Batch();
  b.raw(pos, cols);

  /* ── What is under the crust ─────────────────────────────────────── */
  b.ball(R - CRUST - 0.2, [PAL.ink, PAL.night], 0, 0, 0, { seg: low ? 18 : 28 });
  const frame = new IcosahedronGeometry(1, 3);
  const FP = (frame.getAttribute("position") as BufferAttribute).array as Float32Array;
  const fr = R - CRUST - 0.03;
  const barSeen = new Set<string>();
  for (let i = 0; i < FP.length; i += 9) {
    const v = [0, 3, 6].map((k) => new Vector3(FP[i + k], FP[i + k + 1], FP[i + k + 2]).normalize());
    for (let e = 0; e < 3; e++) {
      const a = v[e];
      const c = v[(e + 1) % 3];
      const mid = a.clone().add(c).normalize();
      if (mid.angleTo(gapDir) > GAP * 1.38) continue;
      const k = edgeKey(keyOf(a), keyOf(c));
      if (barSeen.has(k)) continue;
      barSeen.add(k);
      b.bar([a.x * fr, a.y * fr, a.z * fr], [c.x * fr, c.y * fr, c.z * fr], 0.034, PAL.brass);
      b.blob(0.04, PAL.sand, a.x * fr, a.y * fr, a.z * fr, { detail: 0, lump: 0 });
    }
  }
  // Warm light from the works below
  const lampR = R - CRUST - 0.17;
  for (const [phi, alpha, size] of [
    [0.4, 0.12, 0.5],
    [2.6, 0.3, 0.36],
    [4.4, 0.34, 0.3],
  ] as const) {
    const d = rimDir(phi, alpha);
    b.pushM(frameOn(d, lampR));
    b.halo(size, PAL.warmDeep, 0.6, 0, 0, 0);
    b.cyl(0.03, 0.04, 0.03, PAL.warmHi, 0, 0, 0, { seg: 6, glow: true });
    b.pop();
  }

  /* ── The finished side: a few signs of life ──────────────────────── */
  const r = rng(404);
  const spots: Vector3[] = [];
  const findLand = (minN: number, maxN: number, tries = 400): Vector3 | null => {
    for (let i = 0; i < tries; i++) {
      const u = r() * 2 - 1;
      const a = r() * TAU;
      const s = Math.sqrt(1 - u * u);
      const d = new Vector3(Math.cos(a) * s, u, Math.sin(a) * s);
      const n = terrain(d);
      if (n < minN || n > maxN) continue;
      if (Math.abs(d.y) > 0.8) continue;
      if (d.angleTo(gapDir) < GAP * 1.75) continue;
      if (spots.some((q) => q.angleTo(d) < 0.085)) continue;
      spots.push(d);
      return d;
    }
    return null;
  };
  const surface = (d: Vector3) => R + heightAt(d) - 0.01;
  // Houses first, placed by hand on the side people see, then trees wherever there is land.
  const homes: [number, number][] = [
    [5.0, 2.1],
    [5.9, 2.6],
    [3.6, 2.3],
  ];
  homes.forEach(([phi, k], i) => {
    let d = rimDir(phi, GAP * k);
    // Slide along the rim until the house stands on land.
    for (let s = 0; s < 40 && terrain(d) < 0.545; s++) d = rimDir(phi + s * 0.07, GAP * (k + (s % 5) * 0.08));
    spots.push(d);
    b.pushM(frameOn(d, surface(d), gapDir, 0.4 + i));
    b.push(0, 0, 0, 0, 0.6);
    cottage(b, { w: 0.5, d: 0.4, h: 0.28, roofH: 0.24, chimney: i !== 1, roof: i === 1 ? [PAL.slate, PAL.steel] : [PAL.copperDark, PAL.copper] });
    litWindow(b, 0.14, 0.2, 0.201, 0, 0.1, 0.1, { halo: 0.5, bars: [1, 0] });
    litWindow(b, 0.251, 0.2, 0, Math.PI / 2, 0.1, 0.1, { halo: 0.4, bars: [1, 0] });
    litWindow(b, -0.251, 0.2, 0, -Math.PI / 2, 0.1, 0.1, { halo: 0.4, bars: [1, 0] });
    b.pop();
    b.pop();
  });
  const treeCount = low ? 24 : 64;
  for (let i = 0; i < treeCount; i++) {
    const d = findLand(0.54, 0.68);
    if (!d) break;
    b.pushM(frameOn(d, surface(d)));
    tree(b, 0, 0, { kind: i % 3 === 0 ? "round" : "pine", h: 0.2 + r() * 0.2, seed: 200 + i });
    b.pop();
  }

  /* ── Scaffolding round the open edge ─────────────────────────────── */
  const a0 = GAP * 1.04;
  const a1 = GAP * 1.26;
  const bays = low ? 8 : 12;
  const phiFrom = 2.0;
  const phiTo = 5.7;
  const levels = [0.2, 0.4];
  const poleTop = 0.52;
  const at = (d: Vector3, h: number): [number, number, number] => [d.x * (R + h), d.y * (R + h), d.z * (R + h)];
  const sr = rng(77);
  let robotDir = gapDir;
  for (let i = 0; i <= bays; i++) {
    const phi = phiFrom + ((phiTo - phiFrom) * i) / bays;
    const dIn = rimDir(phi, a0);
    const dOut = rimDir(phi, a1);
    // The scaffold steps down towards its ends, as if still going up.
    const tall = i === 0 || i === bays ? 0.3 : poleTop + wob(sr, 0.05);
    b.bar(at(dIn, -CRUST), at(dIn, tall), 0.02, PAL.sand);
    b.bar(at(dOut, -0.05), at(dOut, tall), 0.02, PAL.sand);
    for (const h of levels) {
      if (h > tall) continue;
      b.bar(at(dIn, h), at(dOut, h), 0.015, PAL.woodLight);
    }
    if (i === bays) break;
    const phi2 = phiFrom + ((phiTo - phiFrom) * (i + 1)) / bays;
    const eIn = rimDir(phi2, a0);
    const eOut = rimDir(phi2, a1);
    const short = i === 0 || i === bays - 1;
    for (const h of levels) {
      if (short && h > 0.3) continue;
      b.bar(at(dOut, h), at(eOut, h), 0.015, PAL.woodLight);
      b.bar(at(dIn, h), at(eIn, h), 0.015, PAL.woodLight);
      // Walk boards, with one or two missing.
      if ((i * 7 + Math.round(h * 10)) % 5 !== 0) {
        const m0 = rimDir(phi, (a0 + a1) / 2);
        const m1 = rimDir(phi2, (a0 + a1) / 2);
        const p0 = at(m0, h + 0.016);
        const p1 = at(m1, h + 0.016);
        const mid = m0.clone().add(m1).normalize();
        const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
        b.pushM(frameOn(mid, R + h + 0.012, m1.clone().sub(m0)));
        b.box(0.06, 0.012, len * 0.98, shade(PAL.woodLight, 0.9 + sr() * 0.2), -0.04, 0, 0, { center: true });
        b.box(0.06, 0.012, len * 0.98, shade(PAL.woodLight, 0.9 + sr() * 0.2), 0.035, 0, 0, { center: true });
        b.pop();
      }
    }
    if (!short && i % 2 === 1) b.bar(at(dOut, 0), at(eOut, levels[1]), 0.011, PAL.sand);
    if (!short && i % 3 === 0) b.bar(at(eOut, 0), at(dOut, levels[0]), 0.011, PAL.sand);
    if (i === Math.floor(bays * 0.3)) robotDir = rimDir((phi + phi2) / 2, (a0 + a1) / 2);
  }
  // Work lamps on two of the poles
  for (const phi of [phiFrom + 0.9, phiTo - 1.1]) {
    const d = rimDir(phi, a1);
    b.pushM(frameOn(d, R + poleTop + 0.02));
    b.box(0.05, 0.05, 0.05, PAL.warmHi, 0, 0, 0, { glow: true });
    b.box(0.07, 0.015, 0.07, PAL.rockDark, 0, 0.05, 0);
    b.halo(0.2, PAL.warm, 0.5, 0, 0.02, 0.04, { r: [Math.PI / 2, 0, 0] });
    b.pop();
  }
  // New surface tiles stacked up, waiting their turn
  const stackDir = rimDir(0.35, GAP * 1.5);
  b.pushM(frameOn(stackDir, surface(stackDir), gapDir));
  for (let i = 0; i < 4; i++) {
    b.cyl(0.13, 0.13, 0.035, i % 2 ? PAL.sage : PAL.sageLight, wob(sr, 0.015), 0.01 + i * 0.04, wob(sr, 0.015), { seg: 3, ry: wob(sr, 0.25), flat: true });
  }
  b.cyl(0.11, 0.11, 0.035, 0x3f6283, 0.24, 0.01, 0.05, { seg: 3, ry: 0.5, flat: true });
  b.pop();

  /* ── Crane ───────────────────────────────────────────────────────── */
  const craneDir = rimDir(1.0, GAP * 1.4);
  const craneFrame = frameOn(craneDir, surface(craneDir) - 0.02, gapDir);
  const mastH = 1.05;
  b.pushM(craneFrame);
  b.box(0.26, 0.05, 0.26, PAL.stoneDark, 0, 0, 0);
  const mw = 0.055;
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const) {
    b.bar([sx * mw, 0.04, sz * mw], [sx * mw, mastH, sz * mw], 0.018, PAL.sand);
  }
  const steps = 7;
  for (let i = 0; i < steps; i++) {
    const y0 = 0.05 + (i / steps) * (mastH - 0.05);
    const y1 = 0.05 + ((i + 1) / steps) * (mastH - 0.05);
    const s = i % 2 ? 1 : -1;
    b.bar([-mw * s, y0, mw], [mw * s, y1, mw], 0.012, PAL.straw);
    b.bar([mw, y0, -mw * s], [mw, y1, mw * s], 0.012, PAL.straw);
    b.bar([mw * s, y0, -mw], [-mw * s, y1, -mw], 0.012, PAL.straw);
    b.bar([-mw, y0, mw * s], [-mw, y1, -mw * s], 0.012, PAL.straw);
  }
  b.pop();

  group.add(b.build());

  // Everything above the mast slews together.
  const craneTop = new Group();
  craneTop.applyMatrix4(craneFrame);
  const slew = new Group();
  slew.position.y = mastH;
  craneTop.add(slew);
  group.add(craneTop);
  const c = new Batch();
  const jib = 1.25;
  const back = 0.42;
  c.cyl(0.085, 0.085, 0.04, PAL.stoneDark, 0, 0, 0, { seg: 10 });
  c.box(0.13, 0.12, 0.15, [PAL.copperDark, PAL.copper], 0.02, 0.04, -0.03);
  c.box(0.1, 0.05, 0.012, PAL.warm, 0.02, 0.09, 0.047, { glow: true });
  c.bar([0, 0.16, 0], [0, 0.42, 0], 0.03, PAL.sand);
  // Jib: two chords and a zigzag between them
  c.bar([0, 0.17, -back], [0, 0.17, jib], 0.022, PAL.sand);
  c.bar([0, 0.25, 0], [0, 0.2, jib], 0.016, PAL.sand);
  for (let i = 0; i < 8; i++) {
    const z0 = (i / 8) * jib;
    const z1 = ((i + 1) / 8) * jib;
    const y0 = i % 2 ? 0.17 : 0.25 - (z0 / jib) * 0.05;
    const y1 = i % 2 ? 0.25 - (z1 / jib) * 0.05 : 0.17;
    c.bar([0, y0, z0], [0, y1, z1], 0.01, PAL.straw);
  }
  c.bar([0, 0.42, 0], [0, 0.2, jib * 0.96], 0.007, PAL.rockDark);
  c.bar([0, 0.42, 0], [0, 0.18, -back * 0.95], 0.007, PAL.rockDark);
  c.box(0.11, 0.12, 0.16, [PAL.rockDark, PAL.stoneDark], 0, 0.04, -back + 0.02);
  c.ball(0.018, PAL.ember, 0, 0.44, 0, { glow: true, seg: 6 });
  // Trolley, cable and hook
  const reach = jib * 0.74;
  const drop = 0.62;
  c.box(0.05, 0.03, 0.07, PAL.rockDark, 0, 0.135, reach);
  c.bar([0, 0.14, reach], [0, 0.14 - drop, reach], 0.006, PAL.rockDark);
  slew.add(c.build());

  // The tile on the hook swings on its own pivot at the trolley.
  const swing = new Group();
  swing.position.set(0, 0.14, reach);
  slew.add(swing);
  const hk = new Batch();
  hk.box(0.03, 0.04, 0.03, PAL.rockDark, 0, -drop - 0.03, 0);
  for (const a of [0, 2.09, 4.19]) hk.bar([0, -drop - 0.02, 0], [Math.sin(a) * 0.17, -drop - 0.17, Math.cos(a) * 0.17], 0.005, PAL.rockDark);
  hk.cyl(0.21, 0.19, 0.11, [PAL.earth, PAL.sage], 0, -drop - 0.28, 0, { seg: 3, flat: true });
  hk.cyl(0.212, 0.212, 0.02, PAL.sageLight, 0, -drop - 0.17, 0, { seg: 3, flat: true });
  swing.add(hk.build());

  /* ── Pieces that came loose, or have not been set yet ────────────── */
  const removedIdx = faces.map((f, i) => (f.removed ? i : -1)).filter((i) => i >= 0);
  const used = new Set<number>();
  const cr = rng(9);
  type Chunk = { mesh: Group; dir: Vector3; base: Vector3; lift: number; phase: number; spin: Vector3 };
  const chunks: Chunk[] = [];
  const wanted: [number, number, number][] = [
    // phi, alpha as a fraction of the gap, how far it has drifted out
    [0.9, 0.95, 0.62],
    [2.3, 0.75, 0.95],
    [3.6, 1.0, 0.5],
    [5.1, 0.7, 1.3],
    [1.6, 0.35, 1.55],
    [4.3, 0.3, 0.8],
  ];
  for (const [phi, k, lift] of low ? wanted.slice(0, 4) : wanted) {
    const want = rimDir(phi, GAP * k);
    let best = -1;
    let bestA = Infinity;
    for (const i of removedIdx) {
      if (used.has(i)) continue;
      const a = faces[i].centre.angleTo(want);
      if (a < bestA) {
        bestA = a;
        best = i;
      }
    }
    if (best < 0) continue;
    const cluster = [best];
    used.add(best);
    for (let e = 0; e < 3 && cluster.length < 3; e++) {
      const nb = neighbour(best, e);
      if (faces[nb].removed && !used.has(nb) && cr() > 0.3) {
        cluster.push(nb);
        used.add(nb);
      }
    }
    const centre = new Vector3();
    cluster.forEach((i) => centre.add(faces[i].centre));
    centre.normalize();
    const origin = centre.clone().multiplyScalar(R - CRUST / 2);
    const cp: number[] = [];
    const cc: number[] = [];
    const rel = (v: Vector3) => v.clone().sub(origin);
    for (const i of cluster) {
      const f = faces[i];
      const tint = f.land ? f.color : mix(f.color, PAL.sage, 0.0);
      pushTri(cp, cc, rel(f.p[0]), rel(f.p[1]), rel(f.p[2]), tint, tint, tint);
      pushTri(cp, cc, rel(inner(f.v[0])), rel(inner(f.v[2])), rel(inner(f.v[1])), soilLow, soilLow, soilLow);
      for (let e = 0; e < 3; e++) {
        if (cluster.includes(neighbour(i, e))) continue;
        const a = f.p[(e + 1) % 3];
        const bb = f.p[e];
        const va = f.v[(e + 1) % 3];
        const vb = f.v[e];
        // Reversed against the crust walls: these face outwards from the piece.
        pushTri(cp, cc, rel(a), rel(inner(vb)), rel(bb), soilTop, soilLow, soilTop);
        pushTri(cp, cc, rel(a), rel(inner(va)), rel(inner(vb)), soilTop, soilLow, soilLow);
      }
    }
    const cb = new Batch();
    cb.raw(cp, cc);
    const mesh = cb.build();
    mesh.rotation.set(wob(cr, 0.5), wob(cr, 0.5), wob(cr, 0.5));
    group.add(mesh);
    chunks.push({ mesh, dir: centre, base: origin, lift, phase: cr() * TAU, spin: new Vector3(mesh.rotation.x, mesh.rotation.y, mesh.rotation.z) });
  }

  /* ── The drawing of what is missing ──────────────────────────────── */
  const lg = new BufferGeometry();
  lg.setAttribute("position", new BufferAttribute(new Float32Array(linePos), 3));
  const plan = new LineSegments(lg, new LineBasicMaterial({ color: PAL.mist, transparent: true, opacity: 0.3, depthWrite: false }));
  group.add(plan);

  /* ── The worker ──────────────────────────────────────────────────── */
  const robot = new Group();
  robot.applyMatrix4(frameOn(robotDir, R + levels[1] + 0.03, gapDir));
  const rb = new Batch();
  rb.push(0, 0, 0, 0, 1);
  robotInto(rb, { armL: 1.1, armR: 0.5, look: 0.25 });
  rb.pop();
  const robotBody = rb.build();
  robot.add(robotBody);
  const spark = glowSprite(PAL.warmHi, 0.3, 0.9);
  spark.position.set(-0.09, 0.1, 0.17);
  robot.add(spark);
  group.add(robot);

  /* ── Clouds drifting round ───────────────────────────────────────── */
  const clouds = new Group();
  const cl = new Batch();
  const cloudR = R + 0.42;
  const cloudSpots: [number, number][] = [
    [0.3, 0.25],
    [1.9, -0.3],
    [3.4, 0.45],
    [4.7, -0.1],
    [5.6, 0.6],
  ];
  cloudSpots.forEach(([lon, lat], i) => {
    if (low && i > 2) return;
    // Local +y is the gap axis: the clouds circle it and stay clear of the works.
    const pol = 1.55 + lat * 0.7;
    const d = new Vector3(Math.sin(pol) * Math.sin(lon), Math.cos(pol), Math.sin(pol) * Math.cos(lon));
    cl.pushM(frameOn(d, cloudR, undefined, i * 1.3));
    cl.blob(0.11, [PAL.haze, PAL.paper], 0, 0, 0, { seed: i, lump: 0.18, s: [1.5, 0.42, 1] });
    cl.blob(0.085, [PAL.haze, PAL.paper], 0.13, -0.01, 0.04, { seed: i + 10, lump: 0.18, s: [1.4, 0.42, 1] });
    cl.blob(0.07, [PAL.haze, PAL.paper], -0.12, -0.012, -0.03, { seed: i + 20, lump: 0.18, s: [1.3, 0.42, 1] });
    cl.pop();
  });
  const cloudMesh = cl.mesh(undefined, true);
  if (cloudMesh) clouds.add(cloudMesh);
  const cloudAxis = new Group();
  cloudAxis.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), gapDir);
  cloudAxis.add(clouds);
  group.add(cloudAxis);

  /* ── A thin rim of atmosphere ────────────────────────────────────── */
  const air = new Mesh(
    new SphereGeometry(R * 1.14, low ? 24 : 40, low ? 16 : 28),
    new ShaderMaterial({
      uniforms: { uColor: { value: new Color(PAL.mist) } },
      vertexShader: /* glsl */ `
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          // Seen from inside out: brightest against the planet's edge, gone at the shell's own.
          float d = max(dot(-normalize(vN), normalize(vV)), 0.0);
          float f = pow(clamp(d / 0.48, 0.0, 1.0), 2.8);
          gl_FragColor = vec4(uColor * f * 0.24, 1.0);
          #include <colorspace_fragment>
        }`,
      blending: AdditiveBlending,
      transparent: true,
      depthWrite: false,
      side: BackSide,
    }),
  );
  air.renderOrder = -1;
  group.add(air);

  if (!low) {
    const glow = new PointLight(PAL.warmDeep, 2.2, 2.6, 1.6);
    glow.position.copy(gapDir).multiplyScalar(R - 0.1);
    group.add(glow);
  }

  const update = (t: number) => {
    slew.rotation.y = Math.sin(t * 0.21) * 0.16;
    swing.rotation.x = Math.sin(t * 0.9) * 0.035;
    swing.rotation.z = Math.cos(t * 0.7) * 0.03;
    clouds.rotation.y = t * 0.035;
    for (let i = 0; i < chunks.length; i++) {
      const ch = chunks[i];
      const k = ch.lift + Math.sin(t * 0.42 + ch.phase) * 0.06;
      ch.mesh.position.set(ch.base.x + ch.dir.x * k, ch.base.y + ch.dir.y * k, ch.base.z + ch.dir.z * k);
      ch.mesh.rotation.set(ch.spin.x + Math.sin(t * 0.2 + ch.phase) * 0.12, ch.spin.y + t * 0.03, ch.spin.z);
    }
    // The weld flickers in short bursts.
    const burst = Math.sin(t * 1.3) > -0.2 ? 1 : 0;
    const flick = 0.55 + 0.45 * Math.abs(Math.sin(t * 23.0) * Math.sin(t * 7.3 + 1.0));
    spark.scale.setScalar(burst * (0.16 + 0.2 * flick));
    robotBody.position.y = Math.sin(t * 1.7) * 0.004;
  };
  update(0);

  return {
    group,
    view: { target: [0, 0.15, 0], distance: 12.5, azimuth: 0.55, elevation: 0.26 },
    hotspots: [],
    update,
  };
}
