import { BoxGeometry, BufferAttribute, Group, IcosahedronGeometry, LineBasicMaterial, LineSegments, Vector3, WireframeGeometry } from "three";
import type { BuildOptions, World } from "../types";
import { Batch, PAL, TAU, col, glowSprite, makeRobot, robotInto, shade, type ColorIn } from "../kit";

const DECK = 2.72;
const DOME: [number, number] = [-0.95, -0.85];
const DOME_R = 0.98;
const TABLE: [number, number] = [0.15, 0.62];
const DISH: [number, number] = [1.4, -1.3];
const BAY: [number, number] = [-1.62, 0.85];
const COURSE: [number, number] = [-0.55, 1.92];
const COURSE_R = 0.4;

function sectors(b: Batch, r0: number, r1: number, n: number, y: number, tint: (i: number) => ColorIn, offset = 0): void {
  const pos: number[] = [];
  const cols: number[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = offset + (i / n) * TAU;
    const a1 = offset + ((i + 1) / n) * TAU;
    const c = col(tint(i));
    const p = (a: number, r: number) => [Math.sin(a) * r, y, Math.cos(a) * r];
    for (const v of [p(a0, r0), p(a0, r1), p(a1, r1), p(a0, r0), p(a1, r1), p(a1, r0)]) {
      pos.push(v[0], v[1], v[2]);
      cols.push(c.r, c.g, c.b);
    }
  }
  b.raw(pos, cols);
}

/** A thin additive panel with rows of light on it, facing local +z. */
function holoPanel(b: Batch, w: number, h: number, kind: number): void {
  const dim = shade(PAL.holoDeep, 0.22);
  const lit = shade(PAL.holo, 0.75);
  b.add(new BoxGeometry(w, h, 0.002), [shade(PAL.holoDeep, 0.1), dim], 0, 0, 0, undefined, true);
  for (const sx of [-1, 1]) b.add(new BoxGeometry(0.006, h, 0.003), lit, (sx * w) / 2, 0, 0, undefined, true);
  b.add(new BoxGeometry(w, 0.006, 0.003), lit, 0, h / 2, 0, undefined, true);
  if (kind === 0) {
    for (let i = 0; i < 5; i++) b.add(new BoxGeometry(w * (0.7 - ((i * 3) % 4) * 0.12), 0.012, 0.003), lit, -w * 0.08 - ((i * 3) % 4) * w * 0.05, h * 0.3 - i * h * 0.15, 0.002, undefined, true);
  } else if (kind === 1) {
    const hs = [0.3, 0.5, 0.42, 0.7, 0.6, 0.85];
    hs.forEach((k, i) => b.add(new BoxGeometry(w * 0.09, h * 0.7 * k, 0.003), i === 5 ? shade(PAL.warm, 0.8) : lit, -w * 0.36 + i * w * 0.145, -h * 0.4 + (h * 0.7 * k) / 2, 0.002, undefined, true));
  } else {
    // A small net of nodes
    const nodes: [number, number][] = [
      [-0.3, 0.2],
      [-0.3, -0.2],
      [0, 0.3],
      [0, 0],
      [0, -0.3],
      [0.3, 0.1],
      [0.3, -0.15],
    ];
    const links: [number, number][] = [
      [0, 2],
      [0, 3],
      [1, 3],
      [1, 4],
      [2, 5],
      [3, 5],
      [3, 6],
      [4, 6],
    ];
    for (const [a, c] of links) {
      const [x0, y0] = nodes[a];
      const [x1, y1] = nodes[c];
      const len = Math.hypot((x1 - x0) * w, (y1 - y0) * h);
      b.add(new BoxGeometry(len, 0.004, 0.002), shade(PAL.holoDeep, 0.6), ((x0 + x1) / 2) * w, ((y0 + y1) / 2) * h, 0.002, { r: [0, 0, Math.atan2((y1 - y0) * h, (x1 - x0) * w)] }, true);
    }
    nodes.forEach(([nx, ny], i) => b.add(new BoxGeometry(0.022, 0.022, 0.003), i === 3 ? shade(PAL.warm, 0.85) : lit, nx * w, ny * h, 0.003, { r: [0, 0, 0.78] }, true));
  }
}

export function build(o: BuildOptions): World {
  const low = o.quality === "low";
  const group = new Group();
  group.name = "ai-lab";
  const b = new Batch();

  /* ── The platform: a deck of plates over a rounded hull ──────────── */
  const plates = [0xa6b5c1, 0x98a9b7, 0xb0bec8, 0x9fb0bd];
  sectors(b, 0, 0.62, 10, 0, () => PAL.slate);
  sectors(b, 0.62, 1.7, 16, 0, (i) => plates[(i * 3) % 4], 0.1);
  sectors(b, 1.7, 2.34, 24, 0, (i) => plates[(i * 5 + 1) % 4]);
  sectors(b, 2.34, DECK, 24, 0, (i) => (i % 2 ? 0x8496a6 : 0x8d9eae), TAU / 48);
  b.torus(2.34, 0.01, PAL.steel, 0, 0.001, 0, { seg: 56, tube: 4 });
  b.torus(0.62, 0.02, PAL.holo, 0, 0.001, 0, { seg: 36, tube: 4, glow: true });
  b.torus(1.7, 0.012, PAL.steel, 0, 0.001, 0, { seg: 48, tube: 4 });
  sectors(b, DECK, 2.9, 36, 0, (i) => (i % 3 === 0 ? PAL.copper : PAL.stoneDark));
  b.cyl(2.9, 2.84, 0.2, [PAL.slate, PAL.steel], 0, -0.2, 0, { seg: 48, open: true });
  b.lathe(
    [
      [0, -2.3],
      [0.3, -2.22],
      [0.42, -1.95],
      [0.8, -1.7],
      [1.5, -1.3],
      [2.2, -0.85],
      [2.7, -0.45],
      [2.84, -0.2],
    ],
    [PAL.slate, PAL.bone],
    0,
    0,
    0,
    { seg: low ? 20 : 32, flat: true, vary: 0.06 },
  );
  b.torus(2.5, 0.07, PAL.copper, 0, -0.63, 0, { seg: 44, tube: 5 });
  b.torus(1.2, 0.05, PAL.stoneDark, 0, -1.48, 0, { seg: 28, tube: 5 });
  // Drive ring and the spike below it
  b.torus(0.62, 0.07, PAL.holo, 0, -1.83, 0, { seg: 24, tube: 5, glow: true });
  b.halo(1.3, PAL.holoDeep, 0.4, 0, -1.9, 0);
  b.cyl(0.03, 0.09, 0.9, [PAL.stoneDark, PAL.steel], 0, -3.1, 0, { seg: 8 });
  b.ball(0.06, PAL.warm, 0, -3.14, 0, { glow: true, seg: 8 });
  for (let i = 0; i < 3; i++) {
    const a = 0.5 + (i / 3) * TAU;
    b.box(0.06, 0.9, 0.5, [PAL.copperDark, PAL.copper], Math.sin(a) * 1.25, -2.0, Math.cos(a) * 1.25, { r: [0, a, 0.0], s: [1, 1, 1] });
  }
  // Hull portholes and rim beacons
  for (let i = 0; i < 9; i++) {
    const a = 0.2 + (i / 9) * TAU;
    b.cyl(0.09, 0.09, 0.04, i % 3 === 1 ? PAL.warm : PAL.holo, Math.sin(a) * 2.6, -0.48, Math.cos(a) * 2.6, { r: [Math.PI / 2 - 0.5, a, 0], seg: 10, center: true, glow: true });
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + 0.15;
    b.cyl(0.02, 0.028, 0.1, PAL.stoneDark, Math.sin(a) * 2.8, 0, Math.cos(a) * 2.8, { seg: 6 });
    b.ball(0.026, i % 2 ? PAL.holo : PAL.warm, Math.sin(a) * 2.8, 0.115, Math.cos(a) * 2.8, { glow: true, seg: 6 });
  }

  /* ── The dome: geodesic, with a few panels still to fit ───────────── */
  b.push(DOME[0], 0, DOME[1]);
  b.cyl(DOME_R + 0.04, DOME_R + 0.08, 0.26, [PAL.bone, PAL.cream], 0, 0, 0, { seg: 22 });
  b.cyl(DOME_R + 0.06, DOME_R + 0.06, 0.04, PAL.copper, 0, 0.24, 0, { seg: 22 });
  b.cyl(DOME_R - 0.02, DOME_R - 0.02, 0.01, [PAL.wood, PAL.woodLight], 0, 0.262, 0, { seg: 22 });
  const gapDir = new Vector3(0.62, 0.6, 0.5).normalize();
  const ico = new IcosahedronGeometry(1, 2);
  const P = (ico.getAttribute("position") as BufferAttribute).array as Float32Array;
  const panelTints = [PAL.haze, 0xb5c9d7, PAL.paper, PAL.mist];
  const pos: number[] = [];
  const cols: number[] = [];
  const seen = new Set<string>();
  const key = (v: Vector3) => `${Math.round(v.x * 999)},${Math.round(v.y * 999)},${Math.round(v.z * 999)}`;
  const dy = 0.27;
  for (let i = 0; i < P.length; i += 9) {
    const v = [0, 3, 6].map((k) => new Vector3(P[i + k], P[i + k + 1], P[i + k + 2]).normalize());
    const c = v[0].clone().add(v[1]).add(v[2]).normalize();
    if (c.y < -0.12) continue;
    const open = c.angleTo(gapDir) < 0.6;
    if (!open) {
      const tint = col(panelTints[(i / 9) % 4]);
      const inside = col(PAL.night);
      const q = v.map((p) => p.clone().multiplyScalar(DOME_R));
      const qi = v.map((p) => p.clone().multiplyScalar(DOME_R - 0.03));
      for (const p of q) {
        pos.push(p.x, p.y + dy, p.z);
        cols.push(tint.r, tint.g, tint.b);
      }
      for (const p of [qi[0], qi[2], qi[1]]) {
        pos.push(p.x, p.y + dy, p.z);
        cols.push(inside.r, inside.g, inside.b);
      }
    }
    for (let e = 0; e < 3; e++) {
      const a = v[e];
      const d = v[(e + 1) % 3];
      if (a.y < -0.05 && d.y < -0.05) continue;
      const ka = key(a);
      const kd = key(d);
      const k = ka < kd ? ka + kd : kd + ka;
      if (seen.has(k)) continue;
      seen.add(k);
      const rr = DOME_R + 0.004;
      b.bar([a.x * rr, a.y * rr + dy, a.z * rr], [d.x * rr, d.y * rr + dy, d.z * rr], open ? 0.022 : 0.016, open ? PAL.copper : PAL.steel);
    }
  }
  b.raw(pos, cols);
  // What the dome is for: a pale core on a plinth, seen through the open panels
  b.cyl(0.2, 0.26, 0.2, [PAL.stoneDark, PAL.slate], 0.1, 0.27, 0.1, { seg: 10 });
  b.blob(0.2, [PAL.holoDeep, PAL.paper], 0.1, 0.72, 0.1, { detail: 1, lump: 0.08, glow: true });
  b.torus(0.3, 0.012, PAL.copper, 0.1, 0.72, 0.1, { r: [0.5, 0, 0.3], seg: 20, tube: 4 });
  b.torus(0.34, 0.01, PAL.brass, 0.1, 0.72, 0.1, { r: [-0.4, 0, -0.5], seg: 20, tube: 4 });
  // Doorway
  const da = 0.5;
  b.push(Math.sin(da) * (DOME_R + 0.05), 0, Math.cos(da) * (DOME_R + 0.05), da);
  b.box(0.36, 0.4, 0.16, [PAL.bone, PAL.cream], 0, 0, -0.02);
  b.box(0.4, 0.04, 0.2, PAL.copper, 0, 0.4, -0.02);
  b.box(0.24, 0.32, 0.02, [PAL.holoDeep, PAL.holo], 0, 0.02, 0.062, { glow: true });
  b.box(0.012, 0.32, 0.024, PAL.stoneDark, 0, 0.02, 0.064);
  b.box(0.44, 0.02, 0.2, PAL.stoneDark, 0, 0, 0.14);
  b.halo(0.5, PAL.holo, 0.3, 0, 0.02, 0.45, { s: [0.7, 1, 1] });
  b.pop();
  for (const a of [da + 1.0, da - 1.05, da + 2.1, da - 2.2]) {
    b.cyl(0.07, 0.07, 0.03, PAL.copper, Math.sin(a) * (DOME_R + 0.06), 0.14, Math.cos(a) * (DOME_R + 0.06), { r: [Math.PI / 2, a, 0], seg: 12, center: true });
    b.cyl(0.05, 0.05, 0.04, PAL.warm, Math.sin(a) * (DOME_R + 0.065), 0.14, Math.cos(a) * (DOME_R + 0.065), { r: [Math.PI / 2, a, 0], seg: 12, center: true, glow: true });
  }
  // Loose panels stacked by the wall, and a mast on top
  for (let i = 0; i < 3; i++) b.cyl(0.2, 0.2, 0.02, panelTints[i], 1.15, 0.01 + i * 0.024, 0.55, { seg: 3, ry: i * 0.3, flat: true });
  b.cyl(0.008, 0.012, 0.5, PAL.stoneDark, -0.2, dy + DOME_R - 0.03, -0.1, { seg: 5 });
  b.ball(0.022, PAL.ember, -0.2, dy + DOME_R + 0.48, -0.1, { glow: true, seg: 6 });
  b.pop();

  /* ── Tanks with something pale in them ───────────────────────────── */
  for (const [tx, tz, th] of [
    [0.25, -1.85, 0.62],
    [0.62, -1.62, 0.46],
  ]) {
    b.cyl(0.17, 0.19, 0.08, PAL.stoneDark, tx, 0, tz, { seg: 12 });
    b.cyl(0.14, 0.14, th, [PAL.holoDeep, PAL.holo], tx, 0.08, tz, { seg: 12, glow: true });
    b.cyl(0.17, 0.17, 0.05, PAL.copper, tx, 0.08 + th, tz, { seg: 12 });
    b.cyl(0.155, 0.155, 0.02, PAL.stoneDark, tx, 0.08 + th * 0.5, tz, { seg: 12 });
    b.halo(0.42, PAL.holo, 0.24, tx, 0.015, tz + 0.1);
  }
  b.tube(
    [
      [0.25, 0.75, -1.85],
      [0.1, 0.9, -1.75],
      [-0.2, 0.75, -1.45],
      [-0.35, 0.5, -1.3],
    ],
    0.025,
    PAL.copper,
    { seg: 6, steps: 12 },
  );

  /* ── Dish mast (the dish itself turns, added below) ──────────────── */
  b.push(DISH[0], 0, DISH[1]);
  b.cyl(0.24, 0.28, 0.07, PAL.stoneDark, 0, 0, 0, { seg: 10 });
  const mw = 0.09;
  const mh = 1.15;
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const) b.bar([sx * mw * 1.5, 0.06, sz * mw * 1.5], [sx * mw * 0.5, mh, sz * mw * 0.5], 0.022, PAL.bone);
  for (let i = 0; i < 5; i++) {
    const y0 = 0.1 + i * 0.21;
    const k0 = mw * (1.5 - (y0 / mh) * 1.0);
    const k1 = mw * (1.5 - ((y0 + 0.21) / mh) * 1.0);
    const s = i % 2 ? 1 : -1;
    b.bar([-k0 * s, y0, k0], [k1 * s, y0 + 0.21, k1], 0.012, PAL.copper);
    b.bar([k0, y0, -k0 * s], [k1, y0 + 0.21, k1 * s], 0.012, PAL.copper);
    b.bar([k0 * s, y0, -k0], [-k1 * s, y0 + 0.21, -k1], 0.012, PAL.copper);
    b.bar([-k0, y0, k0 * s], [-k1, y0 + 0.21, -k1 * s], 0.012, PAL.copper);
  }
  b.cyl(0.07, 0.07, 0.06, PAL.stoneDark, 0, mh, 0, { seg: 8 });
  b.pop();

  /* ── Coil ────────────────────────────────────────────────────────── */
  b.push(1.98, 0, 0.2);
  b.cyl(0.2, 0.24, 0.12, [PAL.stoneDark, PAL.slate], 0, 0, 0, { seg: 12 });
  b.cyl(0.05, 0.07, 0.62, [PAL.bone, PAL.paper], 0, 0.12, 0, { seg: 8 });
  for (let i = 0; i < 8; i++) b.torus(0.085 - i * 0.003, 0.016, i % 2 ? PAL.copper : PAL.copperLight, 0, 0.18 + i * 0.062, 0, { seg: 12, tube: 4 });
  b.torus(0.15, 0.05, [PAL.steel, PAL.silver], 0, 0.78, 0, { seg: 18, tube: 7 });
  b.ball(0.05, PAL.paper, 0, 0.9, 0, { glow: true, seg: 8 });
  b.box(0.1, 0.08, 0.08, PAL.copper, 0.2, 0.0, 0.14, { ry: 0.5 });
  b.pop();

  /* ── Hologram table ──────────────────────────────────────────────── */
  b.push(TABLE[0], 0, TABLE[1]);
  b.cyl(0.3, 0.38, 0.1, [PAL.stoneDark, PAL.slate], 0, 0, 0, { seg: 14 });
  b.cyl(0.2, 0.26, 0.2, [PAL.slate, PAL.steel], 0, 0.1, 0, { seg: 14 });
  b.cyl(0.46, 0.42, 0.05, [PAL.bone, PAL.paper], 0, 0.3, 0, { seg: 20 });
  b.torus(0.46, 0.014, PAL.copper, 0, 0.35, 0, { seg: 26, tube: 4 });
  b.cyl(0.3, 0.3, 0.012, PAL.ink, 0, 0.35, 0, { seg: 18 });
  b.cyl(0.11, 0.11, 0.014, PAL.holo, 0, 0.356, 0, { seg: 12, glow: true });
  b.torus(0.22, 0.008, PAL.holoDeep, 0, 0.362, 0, { seg: 20, tube: 4, glow: true });
  b.halo(0.9, PAL.holo, 0.13, 0, 0.012, 0);
  for (let i = 0; i < 5; i++) {
    const a = 0.7 + i * 0.5;
    b.box(0.035, 0.012, 0.035, i === 2 ? PAL.warm : PAL.haze, Math.sin(a) * 0.38, 0.35, Math.cos(a) * 0.38, { ry: a, glow: true });
  }
  b.pop();

  /* ── Console with two tube screens ───────────────────────────────── */
  b.push(-0.25, 0, -0.05, 0.9);
  b.box(0.52, 0.22, 0.24, [PAL.slate, PAL.steel], 0, 0, 0);
  b.box(0.56, 0.03, 0.3, PAL.bone, 0, 0.22, 0.02);
  for (const sx of [-1, 1]) {
    b.box(0.2, 0.17, 0.16, [PAL.bone, PAL.cream], sx * 0.13, 0.25, -0.02);
    b.box(0.15, 0.115, 0.01, [PAL.holoDeep, PAL.holo], sx * 0.13, 0.28, 0.062, { glow: true });
    for (let i = 0; i < 3; i++) b.box(0.1 - i * 0.025, 0.008, 0.004, PAL.paper, sx * 0.13 - 0.012, 0.375 - i * 0.024, 0.068, { glow: true });
  }
  for (let i = 0; i < 6; i++) b.box(0.03, 0.012, 0.03, i === 4 ? PAL.warm : PAL.stoneDark, -0.2 + i * 0.08, 0.25, 0.13, { glow: i === 4 });
  b.halo(0.36, PAL.holo, 0.2, 0, 0.015, 0.3);
  b.pop();

  /* ── Assembly bay: a larger robot, not yet in one piece ───────────── */
  b.push(BAY[0], 0, BAY[1], 0.75);
  b.cyl(0.42, 0.45, 0.04, [PAL.stoneDark, PAL.slate], 0, 0, 0, { seg: 14 });
  // Gantry
  for (const sx of [-1, 1]) {
    b.box(0.045, 1.05, 0.045, PAL.bone, sx * 0.4, 0.04, -0.12);
    b.bar([sx * 0.4, 0.85, -0.12], [sx * 0.22, 1.07, -0.12], 0.025, PAL.copper);
  }
  b.box(0.88, 0.05, 0.06, PAL.bone, 0, 1.07, -0.12);
  b.box(0.08, 0.05, 0.09, PAL.copper, 0.0, 1.04, -0.12);
  // Body on the stand, one arm fitted
  b.cyl(0.05, 0.05, 0.2, PAL.stoneDark, 0, 0.04, 0, { seg: 8 });
  b.box(0.3, 0.3, 0.22, [PAL.bone, PAL.cream], 0, 0.24, 0);
  b.box(0.32, 0.035, 0.24, PAL.copper, 0, 0.3, 0);
  b.box(0.14, 0.1, 0.012, PAL.ink, 0, 0.38, 0.111);
  for (let i = 0; i < 3; i++) b.box(0.025, 0.025, 0.014, i === 1 ? PAL.warm : PAL.holo, -0.04 + i * 0.04, 0.42, 0.114, { glow: true });
  b.box(0.1, 0.012, 0.014, PAL.holoDeep, 0, 0.395, 0.114, { glow: true });
  b.cyl(0.05, 0.06, 0.04, PAL.stoneDark, 0, 0.54, 0, { seg: 8 });
  b.ball(0.04, PAL.stoneDark, -0.18, 0.48, 0, { seg: 8 });
  b.cyl(0.022, 0.022, 0.18, PAL.stone, -0.19, 0.3, 0, { seg: 6 });
  b.box(0.05, 0.05, 0.05, PAL.stoneDark, -0.19, 0.25, 0);
  // The other shoulder: bare socket and trailing wires
  b.cyl(0.04, 0.04, 0.03, PAL.copper, 0.16, 0.48, 0, { r: [0, 0, Math.PI / 2], seg: 8, center: true });
  b.tube(
    [
      [0.17, 0.48, 0],
      [0.26, 0.4, 0.04],
      [0.24, 0.28, 0.08],
    ],
    0.008,
    PAL.ember,
    { seg: 4, steps: 8 },
  );
  b.tube(
    [
      [0.17, 0.47, 0.02],
      [0.3, 0.42, 0.0],
      [0.31, 0.3, -0.03],
    ],
    0.008,
    PAL.holoDeep,
    { seg: 4, steps: 8 },
  );
  // Bench with the missing arm and a box of parts
  b.box(0.4, 0.2, 0.2, [PAL.woodDark, PAL.wood], 0.56, 0, 0.32, { ry: -0.5 });
  b.cyl(0.022, 0.022, 0.2, PAL.stone, 0.56, 0.222, 0.32, { r: [0, -0.5, Math.PI / 2], seg: 6, center: true });
  b.box(0.05, 0.05, 0.05, PAL.stoneDark, 0.65, 0.2, 0.27);
  b.box(0.12, 0.08, 0.1, PAL.copper, 0.45, 0.2, 0.42, { ry: 0.3 });
  b.pop();

  /* ── A rocket that is half ribs ──────────────────────────────────── */
  b.push(1.35, 0, 1.5);
  b.cyl(0.32, 0.36, 0.05, [PAL.stoneDark, PAL.slate], 0, 0, 0, { seg: 12 });
  b.lathe(
    [
      [0.1, 0.1],
      [0.16, 0.16],
      [0.185, 0.36],
      [0.18, 0.56],
    ],
    [PAL.bone, PAL.paper],
    0,
    0,
    0,
    { seg: 12 },
  );
  b.cyl(0.19, 0.19, 0.03, PAL.copper, 0, 0.34, 0, { seg: 12 });
  // Above the skin: stringers and hoops only
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    b.tube(
      [
        [Math.sin(a) * 0.18, 0.56, Math.cos(a) * 0.18],
        [Math.sin(a) * 0.165, 0.78, Math.cos(a) * 0.165],
        [Math.sin(a) * 0.1, 0.98, Math.cos(a) * 0.1],
        [0, 1.1, 0],
      ],
      0.008,
      PAL.copper,
      { seg: 4, steps: 10 },
    );
  }
  b.torus(0.17, 0.009, PAL.copper, 0, 0.72, 0, { seg: 14, tube: 4 });
  b.torus(0.125, 0.009, PAL.copper, 0, 0.9, 0, { seg: 12, tube: 4 });
  b.ball(0.06, PAL.warm, 0, 0.7, 0, { glow: true, seg: 8 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.4;
    b.box(0.02, 0.26, 0.16, [PAL.copperDark, PAL.copper], Math.sin(a) * 0.22, 0.05, Math.cos(a) * 0.22, { ry: a + Math.PI / 2, r: [0, 0, 0] });
  }
  b.cyl(0.07, 0.1, 0.07, PAL.stoneDark, 0, 0.04, 0, { seg: 8 });
  // Its nose cone, on the floor for now
  b.cone(0.17, 0.3, [PAL.copper, PAL.copperLight], 0.5, 0.0, 0.25, { seg: 12, r: [0.0, 0, 0.0] });
  // Ladder
  b.push(-0.3, 0, 0.14, 0.9, 1, 0, 0.28);
  for (const s of [-1, 1]) b.box(0.014, 0.7, 0.014, PAL.bone, 0, 0, s * 0.06);
  for (let i = 0; i < 7; i++) b.box(0.01, 0.01, 0.12, PAL.bone, 0, 0.07 + i * 0.09, 0);
  b.pop();
  b.pop();

  /* ── Cables across the deck ──────────────────────────────────────── */
  const cable = (pts: [number, number][], tint: ColorIn) =>
    b.tube(
      pts.map(([x, z]) => [x, 0.018, z] as [number, number, number]),
      0.016,
      tint,
      { seg: 4, steps: pts.length * 6 },
    );
  cable(
    [
      [-0.45, -0.1],
      [-0.2, 0.25],
      [0.0, 0.3],
      [0.1, 0.42],
    ],
    PAL.rockDark,
  );
  cable(
    [
      [0.5, 0.6],
      [1.0, 0.75],
      [1.45, 0.4],
      [1.85, 0.3],
    ],
    PAL.copperDark,
  );
  cable(
    [
      [-0.25, 0.9],
      [-0.7, 1.2],
      [-1.2, 1.0],
      [-1.35, 0.95],
    ],
    PAL.rockDark,
  );
  cable(
    [
      [1.3, -1.1],
      [1.0, -0.6],
      [0.5, -0.2],
      [0.3, 0.3],
    ],
    PAL.slate,
  );

  /* Robots that stay put: one asleep on its charger, one carrying a crate */
  b.push(0.35, 0, -0.85, -0.4);
  b.cyl(0.2, 0.22, 0.03, PAL.stoneDark, 0, 0, 0, { seg: 10 });
  b.torus(0.17, 0.012, PAL.warm, 0, 0.032, 0, { seg: 16, tube: 4, glow: true });
  b.push(0, 0.03, 0, 0, 0.9, 0.0, 0.0);
  robotInto(b, { eye: PAL.slate, armL: 0, armR: 0, look: 0.0, body: [PAL.stone, PAL.haze], accent: PAL.steel });
  b.pop();
  b.pop();
  b.push(0.72, 0, 1.25, 1.0, 0.95);
  robotInto(b, { armL: 1.35, armR: 1.35, look: 0.3, body: [PAL.bone, PAL.cream], accent: PAL.copper });
  b.box(0.16, 0.11, 0.12, [PAL.woodDark, PAL.wood], 0, 0.15, 0.15);
  b.pop();

  /* ── Floor markings: a pad for the rocket, a course for the rover ─── */
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    b.box(0.1, 0.004, 0.016, i % 3 ? PAL.paper : PAL.copper, 1.35 + Math.sin(a) * 0.54, 0.002, 1.5 + Math.cos(a) * 0.54, { ry: a });
  }
  b.push(COURSE[0], 0, COURSE[1]);
  b.torus(COURSE_R, 0.03, PAL.slate, 0, 0.003, 0, { s: [1, 0.1, 1], seg: 40, tube: 4 });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    b.box(0.07, 0.004, 0.01, PAL.paper, Math.sin(a) * COURSE_R, 0.005, Math.cos(a) * COURSE_R, { ry: a });
  }
  b.box(0.014, 0.004, 0.11, PAL.copper, Math.sin(2.3) * COURSE_R, 0.006, Math.cos(2.3) * COURSE_R, { ry: 2.3 });
  // What the rover steers by
  b.cyl(0.05, 0.065, 0.03, PAL.stoneDark, 0, 0, 0, { seg: 8 });
  b.cyl(0.008, 0.012, 0.2, PAL.bone, 0, 0.03, 0, { seg: 5 });
  b.ball(0.028, PAL.holo, 0, 0.25, 0, { glow: true, seg: 8 });
  b.halo(0.3, PAL.holo, 0.16, 0, 0.012, 0);
  for (const [px, pz] of [
    [0.62, 0.2],
    [0.5, -0.42],
    [-0.6, 0.28],
  ]) {
    b.cone(0.035, 0.1, [PAL.copperDark, PAL.copperLight], px, 0, pz, { seg: 8 });
    b.cyl(0.05, 0.05, 0.008, PAL.stoneDark, px, 0, pz, { seg: 8 });
  }
  b.pop();
  for (const [gx, gz, gr] of [
    [2.04, 1.02, 1.1],
    [-1.42, 1.72, -0.7],
    [-0.1, -2.2, 0.05],
  ]) {
    b.push(gx, 0, gz, gr);
    b.box(0.3, 0.004, 0.2, PAL.slate, 0, 0.001, 0);
    for (let i = 0; i < 5; i++) b.box(0.26, 0.006, 0.014, PAL.stone, 0, 0.003, -0.072 + i * 0.036);
    b.pop();
  }

  group.add(b.build());

  /* ── Moving parts ────────────────────────────────────────────────── */
  const dish = new Group();
  dish.position.set(DISH[0], 1.21, DISH[1]);
  const db = new Batch();
  db.push(0, 0.12, 0, 0, 1, 0.75);
  db.lathe(
    [
      [0.03, 0],
      [0.2, 0.03],
      [0.36, 0.1],
      [0.5, 0.22],
    ],
    [PAL.bone, PAL.paper],
    0,
    0,
    0,
    { seg: 18 },
  );
  db.lathe(
    [
      [0.5, 0.215],
      [0.36, 0.095],
      [0.2, 0.025],
      [0.03, -0.005],
    ],
    [PAL.stone, PAL.steel],
    0,
    0,
    0,
    { seg: 18 },
  );
  db.torus(0.5, 0.014, PAL.copper, 0, 0.22, 0, { seg: 24, tube: 4 });
  for (const a of [0, 2.09, 4.19]) db.bar([Math.sin(a) * 0.4, 0.14, Math.cos(a) * 0.4], [0, 0.42, 0], 0.01, PAL.stoneDark);
  db.ball(0.035, PAL.warm, 0, 0.43, 0, { glow: true, seg: 8 });
  db.pop();
  db.cyl(0.035, 0.035, 0.14, PAL.stoneDark, 0, 0, 0, { seg: 8 });
  dish.add(db.build());
  group.add(dish);

  // Hologram: a turning wire solid, a core, and screens that hang in the air
  const holo = new Group();
  holo.position.set(TABLE[0], 0.36, TABLE[1]);
  const wire = new LineSegments(
    new WireframeGeometry(new IcosahedronGeometry(0.27, 1)),
    new LineBasicMaterial({ color: PAL.holo, transparent: true, opacity: 0.85, depthWrite: false }),
  );
  wire.position.y = 0.52;
  const hb = new Batch();
  hb.blob(0.1, [PAL.holoDeep, PAL.paper], 0, 0.52, 0, { detail: 0, lump: 0, glow: true });
  // The beam: bright at the lens, gone by the top
  const beam = new Batch();
  const beamPos: number[] = [];
  const beamCol: number[] = [];
  const bc = col(PAL.holo);
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU;
    const a1 = ((i + 1) / n) * TAU;
    const p = (a: number, r: number, y: number) => [Math.sin(a) * r, y, Math.cos(a) * r];
    for (const [v, k] of [
      [p(a0, 0.1, 0), 0.13],
      [p(a0, 0.34, 0.62), 0],
      [p(a1, 0.34, 0.62), 0],
      [p(a0, 0.1, 0), 0.13],
      [p(a1, 0.34, 0.62), 0],
      [p(a1, 0.1, 0), 0.13],
    ] as [number[], number][]) {
      beamPos.push(v[0], v[1], v[2]);
      beamCol.push(bc.r * k, bc.g * k, bc.b * k);
    }
  }
  beam.raw(beamPos, beamCol);
  const core = hb.build(undefined, false);
  const beamMesh = beam.mesh(undefined, false)!;
  // The cone is light, not a surface: draw it with the additive material.
  const pm = new Batch();
  pm.halo(0.01, PAL.holo, 0, 0, 0, 0);
  const additive = pm.poolMesh()!.material;
  beamMesh.material = additive;
  beamMesh.renderOrder = 2;
  holo.add(wire, core, beamMesh);
  group.add(holo);

  const screens: Group[] = [];
  const screenSpecs: [number, number, number, number, number, number][] = [
    // angle round the table, radius, height, width, panel height, kind
    [-0.9, 0.62, 0.62, 0.42, 0.3, 0],
    [0.75, 0.66, 0.7, 0.4, 0.28, 1],
    [2.6, 0.6, 0.95, 0.34, 0.26, 2],
  ];
  for (const [a, r, y, w, h, kind] of low ? screenSpecs.slice(0, 2) : screenSpecs) {
    const sb = new Batch();
    holoPanel(sb, w, h, kind);
    const g = sb.build(undefined, false);
    g.position.set(TABLE[0] + Math.sin(a) * r, y, TABLE[1] + Math.cos(a) * r);
    g.rotation.y = a;
    g.userData.baseY = y;
    screens.push(g);
    group.add(g);
  }

  // A small rover learning to hold its line; it drives along local +x
  const course = new Group();
  course.position.set(COURSE[0], 0, COURSE[1]);
  const rv = new Batch();
  rv.push(0, 0, COURSE_R);
  rv.box(0.15, 0.045, 0.1, [PAL.bone, PAL.cream], 0, 0.03, 0);
  rv.box(0.07, 0.035, 0.075, PAL.copper, -0.03, 0.075, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rv.cyl(0.027, 0.027, 0.022, PAL.ink, sx * 0.05, 0.027, sz * 0.06, { r: [Math.PI / 2, 0, 0], seg: 8, center: true });
  rv.box(0.012, 0.014, 0.07, PAL.holo, 0.077, 0.048, 0, { glow: true });
  rv.cyl(0.004, 0.004, 0.1, PAL.stoneDark, -0.045, 0.11, 0.02, { seg: 4 });
  rv.ball(0.013, PAL.warm, -0.045, 0.215, 0.02, { glow: true, seg: 6 });
  rv.pop();
  course.add(rv.build());
  group.add(course);

  // The robot that watches the hologram
  const watcher = makeRobot({ kind: "hover", look: 0.2, armL: 0.9, armR: 0.2, eye: PAL.holo, body: [PAL.bone, PAL.paper], accent: PAL.copper });
  watcher.position.set(TABLE[0] - 0.72, 0.1, TABLE[1] + 0.5);
  watcher.rotation.y = 1.0;
  group.add(watcher);

  // The head for the robot in the bay, still on the hoist
  const hoist = new Group();
  const bayRot = 0.75;
  hoist.position.set(BAY[0] - Math.sin(bayRot) * 0.12, 1.04, BAY[1] - Math.cos(bayRot) * 0.12);
  hoist.rotation.y = bayRot;
  const hd = new Batch();
  hd.bar([0, 0, 0], [0, -0.2, 0.1], 0.006, PAL.rockDark);
  hd.box(0.03, 0.03, 0.03, PAL.rockDark, 0, -0.235, 0.1);
  hd.push(0, -0.44, 0.1, -0.25);
  hd.box(0.26, 0.19, 0.21, [PAL.bone, PAL.cream], 0, 0, 0);
  hd.box(0.2, 0.085, 0.014, PAL.ink, 0, 0.065, 0.104);
  hd.box(0.04, 0.04, 0.014, PAL.warm, -0.05, 0.088, 0.108, { glow: true });
  hd.box(0.04, 0.04, 0.014, PAL.slate, 0.05, 0.088, 0.108);
  hd.cyl(0.034, 0.034, 0.02, PAL.copper, -0.14, 0.09, 0, { r: [0, 0, Math.PI / 2], seg: 8, center: true });
  hd.cyl(0.034, 0.034, 0.02, PAL.copper, 0.14, 0.09, 0, { r: [0, 0, Math.PI / 2], seg: 8, center: true });
  hd.cyl(0.006, 0.006, 0.1, PAL.stoneDark, 0.07, 0.19, -0.03, { seg: 4 });
  hd.ball(0.018, PAL.copper, 0.07, 0.3, -0.03, { seg: 6 });
  hd.pop();
  hoist.add(hd.build());
  group.add(hoist);

  const spark = glowSprite(PAL.holo, 0.5, 0.7);
  spark.position.set(1.98, 0.9, 0.2);
  group.add(spark);
  const coreGlow = glowSprite(PAL.holo, 1.3, 0.35);
  coreGlow.position.set(DOME[0] + 0.1, 0.72, DOME[1] + 0.1);
  group.add(coreGlow);

  const update = (t: number) => {
    dish.rotation.y = 0.9 + t * 0.12;
    wire.rotation.set(t * 0.17, t * 0.26, 0);
    core.rotation.y = -t * 0.4;
    core.position.y = Math.sin(t * 0.9) * 0.015;
    for (let i = 0; i < screens.length; i++) {
      const s = screens[i];
      s.position.y = (s.userData.baseY as number) + Math.sin(t * 0.7 + i * 2.1) * 0.025;
    }
    watcher.position.y = 0.12 + Math.sin(t * 1.3) * 0.025;
    watcher.rotation.y = 1.0 + Math.sin(t * 0.4) * 0.2;
    hoist.rotation.z = Math.sin(t * 0.8) * 0.03;
    hoist.rotation.x = Math.cos(t * 0.6) * 0.025;
    course.rotation.y = 0.9 + t * 0.32;
    const pulse = 0.75 + 0.25 * Math.sin(t * 2.1) * Math.sin(t * 0.7);
    spark.scale.setScalar(0.42 * pulse);
    coreGlow.scale.setScalar(1.25 + Math.sin(t * 0.6) * 0.1);
  };
  update(0);

  return {
    group,
    view: { target: [0, 0.45, 0], distance: 10.8, azimuth: 0.5, elevation: 0.44 },
    hotspots: [],
    update,
  };
}
