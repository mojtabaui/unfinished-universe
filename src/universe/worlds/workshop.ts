import { Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, Shape } from "three";
import type { BuildOptions, World } from "../types";
import {
  Batch,
  PAL,
  TAU,
  cottage,
  gearGeometry,
  hotspotSet,
  litWindow,
  makeHotspot,
  mix,
  rng,
  robotInto,
  roundedRect,
  shade,
  tree,
  type ColorIn,
  type HotspotRig,
} from "../kit";

type Machine = { rig: HotspotRig; update: (t: number) => void };

const FLOOR = 2.72;

/** A low stone stand with a brass edge. Every machine sits on one. */
function plinth(b: Batch, r: number): void {
  b.cyl(r, r + 0.03, 0.05, [PAL.stoneDark, PAL.stone], 0, 0, 0, { seg: 20 });
  b.torus(r - 0.005, 0.012, PAL.brass, 0, 0.05, 0, { seg: 24, tube: 4 });
}

/** Ring of floor boards between two radii, each wedge its own shade. */
function boards(b: Batch, r0: number, r1: number, n: number, y: number, tint: (i: number) => ColorIn, offset = 0): void {
  const pos: number[] = [];
  const cols: number[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = offset + (i / n) * TAU;
    const a1 = offset + ((i + 1) / n) * TAU;
    const c = mix(tint(i), tint(i), 0);
    const p = (a: number, r: number) => [Math.sin(a) * r, y, Math.cos(a) * r];
    const q = [p(a0, r0), p(a0, r1), p(a1, r1), p(a0, r0), p(a1, r1), p(a1, r0)];
    for (const v of q) {
      pos.push(v[0], v[1], v[2]);
      cols.push(c.r, c.g, c.b);
    }
  }
  b.raw(pos, cols);
}

/* ── Balinex: a careful machine for weighing and keeping ─────────────── */
function balinex(parent: Group, x: number, z: number, ry: number): Machine {
  const rig = makeHotspot(parent, "balinex", { x, z, ry, labelY: 1.28, hit: [0.52, 1.1] }, (b) => {
    plinth(b, 0.56);
    // Cabinet
    b.box(0.7, 0.05, 0.48, PAL.brass, 0, 0.05, 0);
    b.box(0.66, 0.42, 0.44, [PAL.deep, PAL.slate], 0, 0.1, 0);
    b.box(0.7, 0.04, 0.48, PAL.brass, 0, 0.52, 0);
    for (const sx of [-1, 1]) b.box(0.03, 0.42, 0.03, PAL.brass, sx * 0.325, 0.1, 0.215);
    // Vault door surround
    b.cyl(0.16, 0.16, 0.03, PAL.brass, -0.12, 0.31, 0.225, { r: [Math.PI / 2, 0, 0], seg: 20, center: true });
    b.cyl(0.13, 0.13, 0.04, [PAL.slate, PAL.steel], -0.12, 0.31, 0.23, { r: [Math.PI / 2, 0, 0], seg: 20, center: true });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      b.ball(0.012, PAL.sand, -0.12 + Math.cos(a) * 0.145, 0.31 + Math.sin(a) * 0.145, 0.242, { seg: 5 });
    }
    // Indicator column and coin slot
    for (let i = 0; i < 3; i++) b.box(0.035, 0.035, 0.012, i === 0 ? PAL.warmDeep : PAL.warm, 0.17, 0.4 - i * 0.065, 0.222, { glow: true });
    b.box(0.09, 0.012, 0.012, PAL.ink, 0.17, 0.2, 0.222);
    b.box(0.13, 0.05, 0.06, PAL.brass, 0.17, 0.12, 0.23);
    // Gear board at the back
    b.box(0.6, 0.5, 0.03, [PAL.woodDark, PAL.wood], 0, 0.56, -0.19);
    b.box(0.64, 0.03, 0.05, PAL.brass, 0, 1.06, -0.19);
    // Scale post
    b.cyl(0.05, 0.07, 0.03, PAL.brass, 0.05, 0.56, 0.04, { seg: 10 });
    b.cyl(0.015, 0.02, 0.4, [PAL.copperDark, PAL.brass], 0.05, 0.58, 0.04, { seg: 8 });
    b.ball(0.028, PAL.brass, 0.05, 0.99, 0.04, { seg: 8 });
    // Pressure dial
    b.cyl(0.07, 0.07, 0.03, PAL.brass, -0.24, 0.63, 0.12, { r: [Math.PI / 2 - 0.5, 0, 0], seg: 14, center: true });
    b.cyl(0.058, 0.058, 0.034, PAL.paper, -0.24, 0.632, 0.123, { r: [Math.PI / 2 - 0.5, 0, 0], seg: 14, center: true });
    b.cyl(0.012, 0.012, 0.08, PAL.brass, -0.24, 0.56, 0.1, { seg: 6 });
    // Coin stacks on the stand
    const stacks: [number, number, number][] = [
      [0.42, 0.2, 5],
      [0.36, 0.3, 3],
      [0.46, 0.31, 2],
    ];
    for (const [cx, cz, n] of stacks) for (let i = 0; i < n; i++) b.cyl(0.04, 0.04, 0.016, i % 2 ? PAL.sand : PAL.straw, cx + ((i * 7) % 3) * 0.004, 0.05 + i * 0.017, cz, { seg: 10 });
  });

  const gears: [number, number, number, number, number, number][] = [
    // x, y, outer, teeth, speed, phase
    [-0.13, 0.86, 0.15, 12, 0.5, 0],
    [0.1, 0.8, 0.1, 8, -0.75, 0.2],
    [0.2, 0.66, 0.075, 6, 1.0, 0.1],
  ];
  const gearGroups = gears.map(([gx, gy, outer, teeth], i) => {
    const g = rig.part((b) => {
      b.add(gearGeometry(outer, outer * 0.8, teeth, 0.03, outer * 0.28), i === 1 ? PAL.copper : PAL.brass, 0, 0, 0, { flat: true });
      b.cyl(outer * 0.2, outer * 0.2, 0.05, PAL.copperDark, 0, 0, 0, { r: [Math.PI / 2, 0, 0], seg: 8, center: true });
    });
    g.position.set(gx, gy, -0.155);
    return g;
  });
  const wheel = rig.part((b) => {
    b.torus(0.075, 0.012, PAL.sand, 0, 0, 0, { r: [Math.PI / 2, 0, 0], seg: 16, tube: 5 });
    for (let i = 0; i < 4; i++) b.bar([0, 0, 0], [Math.cos((i / 4) * TAU) * 0.075, Math.sin((i / 4) * TAU) * 0.075, 0], 0.014, PAL.sand, { round: true });
    b.ball(0.022, PAL.brass, 0, 0, 0.01, { seg: 6 });
  });
  wheel.position.set(-0.12, 0.31, 0.262);
  const beam = rig.part((b) => {
    b.box(0.56, 0.02, 0.025, PAL.brass, 0, -0.01, 0);
    b.ball(0.016, PAL.sand, -0.28, 0, 0, { seg: 6 });
    b.ball(0.016, PAL.sand, 0.28, 0, 0, { seg: 6 });
  });
  beam.position.set(0.05, 0.96, 0.04);
  const pans = [-1, 1].map((s) => {
    const p = rig.part((b) => {
      for (const a of [0.5, 2.6, 4.7]) b.bar([0, 0, 0], [Math.sin(a) * 0.07, -0.2, Math.cos(a) * 0.07], 0.005, PAL.sand);
      b.cyl(0.085, 0.05, 0.025, PAL.brass, 0, -0.225, 0, { seg: 12 });
      if (s < 0) for (let i = 0; i < 3; i++) b.cyl(0.03, 0.03, 0.014, PAL.sand, 0.005 * i, -0.2 + i * 0.015, 0, { seg: 8 });
      else b.box(0.05, 0.045, 0.05, PAL.copper, 0, -0.2, 0, { ry: 0.4 });
    });
    beam.add(p);
    p.position.set(s * 0.28, 0, 0);
    return p;
  });
  [wheel, ...pans, ...gearGroups].forEach((g) => g.traverse((m) => (m.castShadow = false)));

  return {
    rig,
    update(t) {
      gears.forEach(([, , , , speed, phase], i) => (gearGroups[i].rotation.z = phase + t * speed * 0.6));
      wheel.rotation.z = Math.sin(t * 0.35) * 1.2;
      const tilt = Math.sin(t * 0.6) * 0.07 + Math.sin(t * 0.23) * 0.03;
      beam.rotation.z = tilt;
      pans[0].rotation.z = -tilt;
      pans[1].rotation.z = -tilt;
    },
  };
}

/* ── Melina: small classrooms, and the canary the school is named for ── */
function melina(parent: Group, x: number, z: number, ry: number): Machine {
  const rig = makeHotspot(parent, "melina", { x, z, ry, labelY: 1.3, hit: [0.54, 1.1] }, (b) => {
    plinth(b, 0.58);
    const w = 0.84;
    const d = 0.44;
    const fh = 0.3;
    const wall = PAL.paper;
    // Shell: back, sides, floors. The front is open, like a doll's house.
    b.box(w + 0.04, 0.04, d + 0.04, PAL.stoneDark, 0, 0.05, 0);
    b.box(w, fh * 2 + 0.02, 0.03, [PAL.bone, wall], 0, 0.09, -d / 2 + 0.015);
    for (const sx of [-1, 1]) b.box(0.03, fh * 2 + 0.02, d, [PAL.bone, wall], sx * (w / 2 - 0.015), 0.09, 0);
    b.box(w, 0.025, d, PAL.wood, 0, 0.085, 0);
    b.box(w, 0.025, d, PAL.wood, 0, 0.085 + fh, 0);
    b.box(0.025, fh, d, wall, 0, 0.11, 0);
    // Warm back walls, so each room reads as lit
    b.box(w / 2 - 0.05, fh - 0.06, 0.012, [PAL.warmDeep, PAL.warm], -w / 4, 0.125, -d / 2 + 0.036, { glow: true });
    b.box(w / 2 - 0.05, fh - 0.06, 0.012, [PAL.warmDeep, PAL.warm], w / 4, 0.125, -d / 2 + 0.036, { glow: true });
    b.box(w - 0.08, fh - 0.07, 0.012, [PAL.warmDeep, PAL.warmHi], 0, 0.125 + fh, -d / 2 + 0.036, { glow: true });
    // Ground floor: two classrooms with a board and desks
    for (const sx of [-1, 1]) {
      const cx = (sx * w) / 4;
      b.box(0.2, 0.11, 0.012, PAL.deep, cx, 0.2, -d / 2 + 0.046);
      b.box(0.14, 0.008, 0.014, PAL.haze, cx - 0.01, 0.27, -d / 2 + 0.048);
      b.box(0.09, 0.008, 0.014, PAL.haze, cx - 0.035, 0.245, -d / 2 + 0.048);
      for (const [dx, dz] of [
        [-0.09, 0.0],
        [0.09, 0.0],
        [-0.09, 0.12],
        [0.09, 0.12],
      ]) {
        b.box(0.09, 0.012, 0.06, PAL.woodLight, cx + dx, 0.165, dz);
        b.box(0.012, 0.055, 0.012, PAL.woodDark, cx + dx - 0.035, 0.11, dz);
        b.box(0.012, 0.055, 0.012, PAL.woodDark, cx + dx + 0.035, 0.11, dz);
        b.box(0.04, 0.03, 0.035, PAL.copper, cx + dx, 0.11, dz + 0.055);
      }
    }
    // Upper floor: the studio, with an easel, a long table and a shelf of books
    const uy = 0.11 + fh;
    b.push(-0.24, uy, 0.02, 0.35);
    for (const sx of [-1, 1]) b.bar([sx * 0.05, 0, 0.03], [0, 0.19, 0], 0.01, PAL.woodDark);
    b.bar([0, 0, -0.05], [0, 0.19, 0], 0.01, PAL.woodDark);
    b.box(0.11, 0.12, 0.01, PAL.paper, 0, 0.06, 0.022, { r: [-0.15, 0, 0] });
    b.box(0.05, 0.03, 0.012, PAL.copper, -0.01, 0.11, 0.025, { r: [-0.15, 0, 0] });
    b.box(0.04, 0.03, 0.012, PAL.mist, 0.02, 0.08, 0.027, { r: [-0.15, 0, 0] });
    b.pop();
    b.box(0.3, 0.014, 0.11, PAL.woodLight, 0.12, uy + 0.085, 0.05);
    for (const [lx, lz] of [
      [-0.01, 0.01],
      [0.25, 0.01],
      [-0.01, 0.09],
      [0.25, 0.09],
    ]) b.box(0.012, 0.085, 0.012, PAL.woodDark, lx, uy, lz);
    b.box(0.07, 0.006, 0.05, PAL.paper, 0.06, uy + 0.1, 0.05, { ry: 0.3 });
    b.box(0.05, 0.006, 0.05, PAL.mist, 0.17, uy + 0.1, 0.06, { ry: -0.2 });
    b.cyl(0.014, 0.012, 0.035, PAL.copper, 0.24, uy + 0.1, 0.03, { seg: 6 });
    const books = [PAL.copper, PAL.deep, PAL.sage, PAL.sand, PAL.copperDark, PAL.steel, PAL.cream];
    b.box(0.3, 0.012, 0.05, PAL.woodDark, 0.2, uy + 0.17, -d / 2 + 0.065);
    books.forEach((c, i) => b.box(0.028, 0.06 + ((i * 5) % 3) * 0.008, 0.04, c, 0.08 + i * 0.035, uy + 0.182, -d / 2 + 0.065));
    // Ceiling lamps
    for (const lx of [-w / 4, w / 4]) {
      b.box(0.006, 0.05, 0.006, PAL.rockDark, lx, 0.085 + fh - 0.05, 0.05);
      b.cone(0.03, 0.025, PAL.copper, lx, 0.085 + fh - 0.075, 0.05, { seg: 8 });
      b.ball(0.012, PAL.warmHi, lx, 0.085 + fh - 0.078, 0.05, { glow: true, seg: 6 });
    }
    // Roof, with a round window in the gable
    b.gable(d + 0.12, 0.27, w + 0.12, [PAL.copperDark, PAL.copper], 0, 0.11 + fh * 2, 0, { ry: Math.PI / 2, vary: 0.05 });
    b.box(w + 0.16, 0.025, 0.05, PAL.copperDark, 0, 0.11 + fh * 2 + 0.265, 0);
    b.halo(0.5, PAL.warmDeep, 0.3, 0, 0.07, d / 2 + 0.18, { s: [1.5, 1, 0.7] });
    // Perch
    b.bar([0.22, 0.11 + fh * 2 + 0.27, 0], [0.22, 0.11 + fh * 2 + 0.4, 0], 0.014, PAL.brass, { round: true });
    b.bar([0.14, 0.11 + fh * 2 + 0.4, 0], [0.3, 0.11 + fh * 2 + 0.4, 0], 0.014, PAL.brass, { round: true });
    // A pot of brushes and a stack of sketchbooks outside
    b.cyl(0.035, 0.03, 0.07, PAL.copper, -0.48, 0.05, 0.3, { seg: 8 });
    for (let i = 0; i < 3; i++) b.bar([-0.48 + (i - 1) * 0.012, 0.11, 0.3], [-0.48 + (i - 1) * 0.035, 0.2, 0.3 + (i - 1) * 0.01], 0.008, i === 1 ? PAL.sand : PAL.woodDark);
    b.box(0.12, 0.025, 0.09, PAL.deep, 0.47, 0.05, 0.3, { ry: 0.3 });
    b.box(0.11, 0.02, 0.085, PAL.cream, 0.47, 0.075, 0.3, { ry: 0.1 });
  });

  const birdY = 0.11 + 0.6 + 0.41;
  const bird = rig.part((b) => {
    const y = PAL.canary;
    b.ball(0.055, [shade(y, 0.85), y], 0, 0.055, 0, { s: [0.85, 0.9, 1.25], seg: 10 });
    b.ball(0.04, [y, shade(y, 1.25)], 0, 0.115, 0.05, { seg: 10 });
    b.cone(0.014, 0.035, PAL.ember, 0, 0.112, 0.085, { r: [Math.PI / 2, 0, 0], seg: 5 });
    b.ball(0.007, PAL.ink, 0.026, 0.125, 0.073, { seg: 5 });
    b.ball(0.007, PAL.ink, -0.026, 0.125, 0.073, { seg: 5 });
    b.box(0.035, 0.012, 0.09, shade(y, 0.8), 0, 0.06, -0.09, { r: [-0.5, 0, 0] });
    for (const sx of [-1, 1]) {
      b.ball(0.035, shade(y, 0.82), sx * 0.042, 0.06, -0.01, { s: [0.35, 0.8, 1.3], seg: 8 });
      b.box(0.005, 0.03, 0.005, PAL.ember, sx * 0.018, -0.005, 0);
    }
  });
  bird.position.set(0.22, birdY, 0);
  bird.rotation.y = 0.5;

  return {
    rig,
    update(t) {
      // A hop now and then, and a look around.
      const hop = Math.pow(Math.max(0, Math.sin(t * 1.9)), 12);
      bird.position.y = birdY + hop * 0.035;
      bird.rotation.y = 0.5 + Math.sin(t * 0.7) * 0.5;
      bird.rotation.x = Math.sin(t * 2.3) * 0.06;
    },
  };
}

/* ── ROBOTYPE: a thinking typewriter and the small robots it teaches ─── */
function robotype(parent: Group, x: number, z: number, ry: number): Machine {
  const rig = makeHotspot(parent, "robotype", { x, z, ry, labelY: 1.18, hit: [0.56, 1.0] }, (b) => {
    plinth(b, 0.6);
    // Keyboard deck, sloping to the front
    b.box(0.5, 0.1, 0.4, [PAL.stoneDark, PAL.slate], 0, 0.05, 0.02);
    b.box(0.5, 0.05, 0.26, [PAL.bone, PAL.cream], 0, 0.16, 0.1, { r: [0.32, 0, 0] });
    const keys: [number, number][] = [
      [-0.15, 0],
      [-0.05, 0],
      [0.05, 0],
      [0.15, 0],
      [-0.1, 1],
      [0, 1],
      [0.1, 1],
    ];
    keys.forEach(([kx, row], i) => {
      const kz = 0.2 - row * 0.085;
      const ky = 0.175 + row * 0.028;
      b.cyl(0.03, 0.034, 0.022, PAL.copper, kx, ky, kz, { seg: 10, r: [0.32, 0, 0] });
      b.cyl(0.024, 0.024, 0.008, i === 5 ? PAL.warm : PAL.paper, kx, ky + 0.021, kz + 0.007, { seg: 10, r: [0.32, 0, 0], glow: i === 5 });
    });
    // Body with one large eye
    b.extrude(roundedRect(0.46, 0.42, 0.07), 0.24, [PAL.bone, PAL.paper], 0, 0.47, -0.2, { bevel: 0.012, curve: 5 });
    b.box(0.5, 0.04, 0.28, PAL.copper, 0, 0.24, -0.08);
    b.cyl(0.14, 0.14, 0.03, PAL.deep, 0, 0.5, 0.045, { r: [Math.PI / 2, 0, 0], seg: 22, center: true });
    b.torus(0.14, 0.016, PAL.copper, 0, 0.5, 0.06, { r: [Math.PI / 2, 0, 0], seg: 24, tube: 5 });
    b.cyl(0.1, 0.1, 0.034, [PAL.holoDeep, PAL.holo], 0, 0.5, 0.05, { r: [Math.PI / 2, 0, 0], seg: 20, center: true, glow: true });
    b.halo(0.3, PAL.holo, 0.3, 0, 0.5, 0.08, { r: [Math.PI / 2, 0, 0] });
    // Dials and a lever
    for (const sx of [-1, 1]) b.cyl(0.025, 0.025, 0.02, PAL.copper, sx * 0.17, 0.33, 0.045, { r: [Math.PI / 2, 0, 0], seg: 8, center: true });
    b.bar([0.25, 0.4, -0.08], [0.34, 0.56, -0.05], 0.016, PAL.stoneDark, { round: true });
    b.ball(0.028, PAL.copper, 0.34, 0.56, -0.05, { seg: 8 });
    // Paper feeding out of the top, with lines of type on it
    b.cyl(0.035, 0.035, 0.4, PAL.stoneDark, 0, 0.7, -0.14, { r: [0, 0, Math.PI / 2], seg: 8, center: true });
    b.box(0.3, 0.26, 0.008, PAL.paper, 0, 0.7, -0.16, { r: [-0.22, 0, 0] });
    for (let i = 0; i < 4; i++) b.box(0.2 - (i % 2) * 0.06, 0.012, 0.004, PAL.slate, -0.02 - (i % 2) * 0.03, 0.9 - i * 0.045, -0.2 + i * 0.0105, { r: [-0.22, 0, 0] });
    // Antenna
    b.cyl(0.005, 0.005, 0.16, PAL.stoneDark, -0.17, 0.7, -0.08, { seg: 4 });
    b.ball(0.018, PAL.warm, -0.17, 0.87, -0.08, { glow: true, seg: 6 });
  });

  const eye = rig.part((b) => {
    b.cyl(0.045, 0.045, 0.02, PAL.ink, 0, 0, 0, { r: [Math.PI / 2, 0, 0], seg: 14, center: true });
    b.cyl(0.014, 0.014, 0.024, PAL.paper, 0.014, 0.014, 0, { r: [Math.PI / 2, 0, 0], seg: 8, center: true, glow: true });
  });
  eye.position.set(0, 0.5, 0.062);

  const ring = rig.part((b) => {
    const tints: [ColorIn, ColorIn][] = [
      [PAL.cream, PAL.copper],
      [PAL.mist, PAL.deep],
      [PAL.sand, PAL.copperDark],
    ];
    tints.forEach(([body, accent], i) => {
      const a = (i / 3) * TAU + 0.5;
      b.push(Math.sin(a) * 0.47, 0.05, Math.cos(a) * 0.47, a + Math.PI / 2, 0.6);
      robotInto(b, { body: [shade(body, 0.86), body], accent, armL: 0.5 + i * 0.3, armR: -0.3, look: -0.5 + i * 0.2 });
      b.pop();
    });
  });

  return {
    rig,
    update(t) {
      ring.rotation.y = t * 0.16;
      ring.position.y = Math.sin(t * 1.4) * 0.004;
      eye.position.x = Math.sin(t * 0.5) * 0.035;
      eye.position.y = 0.5 + Math.sin(t * 0.37) * 0.02;
    },
  };
}

/* ── Village: a square of farmland, like a tile lifted out of the game ── */
function village(parent: Group, x: number, z: number, ry: number): Machine {
  const g = 0.165;
  const rig = makeHotspot(parent, "village", { x, z, ry, labelY: 0.98, hit: [0.6, 0.8] }, (b) => {
    plinth(b, 0.68);
    b.push(0, 0.05, 0, Math.PI / 4);
    const S = 0.9;
    b.box(S, 0.07, S, [PAL.woodDark, PAL.earth], 0, 0, 0, { vary: 0.05 });
    b.box(S, 0.06, S, [PAL.earth, 0x7d6c5b], 0, 0.07, 0);
    b.box(S + 0.02, 0.035, S + 0.02, [PAL.sageDark, PAL.sage], 0, 0.13, 0);
    // Fields
    b.box(0.32, 0.012, 0.3, PAL.woodDark, -0.22, g, 0.24);
    for (let i = 0; i < 5; i++) b.box(0.28, 0.03, 0.03, i % 2 ? PAL.sageLight : PAL.moss, -0.22, g + 0.01, 0.13 + i * 0.055);
    b.box(0.3, 0.012, 0.22, PAL.woodDark, 0.2, g, 0.28);
    for (let i = 0; i < 6; i++) b.box(0.03, 0.045, 0.18, i % 2 ? PAL.sand : PAL.straw, 0.08 + i * 0.048, g + 0.01, 0.28);
    // Path and pond
    b.box(0.07, 0.006, 0.5, PAL.sand, 0.0, g, -0.1, { ry: 0.25 });
    b.cyl(0.1, 0.1, 0.008, [PAL.steel, PAL.mist], 0.24, g, 0.02, { seg: 9 });
    b.cyl(0.115, 0.115, 0.005, PAL.stone, 0.24, g, 0.02, { seg: 9 });
    // Houses
    b.push(-0.25, g, -0.22, 0.3, 0.44);
    cottage(b, { w: 0.5, d: 0.4, h: 0.28, roofH: 0.24, chimney: true });
    litWindow(b, 0.14, 0.2, 0.201, 0, 0.1, 0.1, { halo: 0.4, bars: [1, 0] });
    litWindow(b, 0.251, 0.2, 0, Math.PI / 2, 0.1, 0.1, { halo: 0.3, bars: [1, 0] });
    b.pop();
    b.push(0.04, g, -0.32, -0.5, 0.38);
    cottage(b, { w: 0.46, d: 0.38, h: 0.26, roofH: 0.22, roof: [PAL.slate, PAL.steel] });
    litWindow(b, 0.13, 0.19, 0.191, 0, 0.1, 0.1, { halo: 0.4, bars: [1, 0] });
    b.pop();
    // Barn
    b.push(-0.3, g, 0.02, 1.35);
    b.box(0.2, 0.12, 0.16, [PAL.copperDark, PAL.rust], 0, 0, 0);
    b.gable(0.2, 0.09, 0.2, PAL.woodDark, 0, 0.12, 0);
    b.box(0.07, 0.08, 0.01, PAL.cream, 0, 0, 0.081);
    b.pop();
    // Windmill tower
    b.cyl(0.04, 0.065, 0.24, [PAL.bone, PAL.paper], 0.33, g, -0.3, { seg: 8 });
    b.cone(0.055, 0.06, PAL.copper, 0.33, g + 0.24, -0.3, { seg: 8 });
    // Hay, fences, trees, sheep
    b.cyl(0.03, 0.03, 0.05, PAL.straw, 0.34, g + 0.03, 0.2, { r: [0, 0.4, Math.PI / 2], seg: 8, center: true });
    b.cyl(0.03, 0.03, 0.05, PAL.sand, 0.38, g + 0.03, 0.12, { r: [0, 1.2, Math.PI / 2], seg: 8, center: true });
    for (let i = 0; i < 6; i++) {
      b.box(0.008, 0.035, 0.008, PAL.woodLight, -0.4 + i * 0.07, g, 0.07);
    }
    b.box(0.36, 0.006, 0.006, PAL.woodLight, -0.225, g + 0.024, 0.07);
    tree(b, -0.38, -0.38, { h: 0.2, kind: "round", seed: 3, y: g });
    tree(b, 0.38, -0.12, { h: 0.17, kind: "pine", seed: 4, y: g });
    tree(b, -0.02, 0.06, { h: 0.15, kind: "round", seed: 5, y: g });
    tree(b, 0.14, -0.14, { h: 0.14, kind: "pine", seed: 6, y: g });
    for (const [sx, sz, sr] of [
      [-0.1, 0.4, 0.3],
      [-0.02, 0.36, 2.0],
      [0.36, -0.05, 4.0],
    ]) {
      b.blob(0.022, PAL.paper, sx, g + 0.025, sz, { s: [1, 0.85, 1.3], ry: sr, lump: 0.1 });
      b.ball(0.011, PAL.rockDark, sx + Math.sin(sr) * 0.028, g + 0.03, sz + Math.cos(sr) * 0.028, { seg: 5 });
    }
    b.pop();
  });

  const tray = new Group();
  tray.position.y = 0.05;
  tray.rotation.y = Math.PI / 4;
  rig.group.add(tray);
  const blades = rig.part((b) => {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU;
      b.bar([0, 0, 0], [Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0], 0.008, PAL.woodDark);
      b.box(0.035, 0.085, 0.004, PAL.paper, Math.cos(a) * 0.085 - Math.sin(a) * 0.02, Math.sin(a) * 0.085 + Math.cos(a) * 0.02, 0, { r: [0, 0, a - Math.PI / 2], center: true });
    }
    b.ball(0.012, PAL.copper, 0, 0, 0, { seg: 6 });
  });
  tray.add(blades);
  blades.position.set(0.33, g + 0.23, -0.245);
  const folk = rig.part((b) => {
    const coats = [PAL.copper, PAL.mist, PAL.sand];
    coats.forEach((c, i) => {
      const a = (i / 3) * TAU + i * 0.5;
      const px = Math.sin(a) * 0.15;
      const pz = Math.cos(a) * 0.15;
      b.cyl(0.011, 0.017, 0.04, c, px, 0, pz, { seg: 6 });
      b.ball(0.012, PAL.cream, px, 0.05, pz, { seg: 6 });
      if (i === 0) b.cone(0.02, 0.012, PAL.straw, px, 0.058, pz, { seg: 8 });
    });
  });
  tray.add(folk);
  folk.position.set(0.02, g, 0.0);
  [blades, folk].forEach((p) => p.traverse((m) => (m.castShadow = false)));

  return {
    rig,
    update(t) {
      blades.rotation.z = t * 0.5;
      folk.rotation.y = t * 0.12;
    },
  };
}

/* ── Flowda: a dashboard, taken apart into its panels ────────────────── */
function panel(b: Batch, x: number, y: number, z: number, ry: number, w: number, h: number, kind: "bars" | "rows" | "donut"): void {
  b.push(x, y, z, ry, 1, -0.12);
  b.box(w + 0.025, h + 0.025, 0.02, [PAL.bone, PAL.cream], 0, -h / 2 - 0.0125, -0.004);
  b.box(w, h, 0.022, [PAL.ink, PAL.night], 0, -h / 2, 0);
  const zf = 0.013;
  b.box(w * 0.34, 0.012, 0.004, PAL.haze, -w * 0.28, h / 2 - 0.035, zf, { glow: true });
  if (kind === "bars") {
    const hs = [0.4, 0.68, 0.5, 0.92, 0.62, 0.78];
    hs.forEach((k, i) => b.box(w * 0.085, h * 0.58 * k, 0.004, i === 3 ? PAL.warm : i % 2 ? PAL.holo : PAL.holoDeep, -w * 0.36 + i * w * 0.145, -h / 2 + 0.03, zf, { glow: true }));
    b.box(w * 0.86, 0.004, 0.004, PAL.steel, 0, -h / 2 + 0.024, zf, { glow: true });
  } else if (kind === "rows") {
    for (let i = 0; i < 4; i++) {
      b.box(0.018, 0.018, 0.004, i === 1 ? PAL.warm : PAL.holoDeep, -w * 0.36, h / 2 - 0.075 - i * 0.036, zf, { glow: true });
      b.box(w * (0.5 - (i % 3) * 0.1), 0.01, 0.004, PAL.holo, -w * 0.05 - (i % 3) * w * 0.05, h / 2 - 0.071 - i * 0.036, zf, { glow: true });
    }
  } else {
    b.torus(h * 0.24, 0.014, PAL.holoDeep, 0, -0.02, zf, { r: [Math.PI / 2, 0, 0], seg: 20, tube: 4, glow: true });
    b.torus(h * 0.24, 0.016, PAL.warm, 0, -0.02, zf + 0.002, { r: [Math.PI / 2, 0, 0.6], seg: 8, tube: 4, arc: 1.5, glow: true });
    b.box(w * 0.5, 0.008, 0.004, PAL.holo, 0, -h / 2 + 0.03, zf, { glow: true });
  }
  b.pop();
}

function flowda(parent: Group, x: number, z: number, ry: number): Machine {
  const rig = makeHotspot(parent, "flowda", { x, z, ry, labelY: 0.92, hit: [0.38, 0.78] }, (b) => {
    plinth(b, 0.4);
    b.cyl(0.1, 0.15, 0.17, [PAL.stoneDark, PAL.slate], 0, 0.05, 0, { seg: 10 });
    b.box(0.46, 0.045, 0.24, [PAL.slate, PAL.steel], 0, 0.22, 0.04, { r: [0.28, 0, 0] });
    b.box(0.48, 0.02, 0.26, PAL.copper, 0, 0.212, 0.04, { r: [0.28, 0, 0] });
    for (let i = 0; i < 5; i++) b.box(0.03, 0.012, 0.03, i === 2 ? PAL.warm : PAL.haze, -0.14 + i * 0.07, 0.262, 0.1, { r: [0.28, 0, 0], glow: i === 2 });
    b.box(0.2, 0.01, 0.02, PAL.ink, 0, 0.285, 0.02, { r: [0.28, 0, 0] });
    b.box(0.03, 0.02, 0.03, PAL.copper, 0.04, 0.29, 0.02, { r: [0.28, 0, 0] });
    b.cyl(0.014, 0.018, 0.2, PAL.stoneDark, 0, 0.25, -0.08, { seg: 6 });
    b.bar([-0.3, 0.42, -0.03], [0.3, 0.42, -0.03], 0.016, PAL.stoneDark);
    panel(b, 0, 0.56, -0.07, 0, 0.36, 0.25, "bars");
    panel(b, -0.31, 0.53, 0.03, 0.62, 0.2, 0.2, "rows");
    panel(b, 0.31, 0.53, 0.03, -0.62, 0.2, 0.2, "donut");
    b.halo(0.42, PAL.holo, 0.22, 0, 0.07, 0.3, { s: [1.3, 1, 0.7] });
  });
  const cursor = rig.part((b) => {
    b.box(0.006, 0.17, 0.004, PAL.paper, 0, -0.085, 0, { glow: true });
  });
  cursor.rotation.x = -0.12;
  return {
    rig,
    update(t) {
      const f = (Math.sin(t * 0.45) + 1) / 2;
      cursor.position.set(-0.14 + f * 0.28, 0.555, -0.054);
    },
  };
}

/* ── SilverBakhshi: silver on dark velvet ────────────────────────────── */
function silverbakhshi(parent: Group, x: number, z: number, ry: number): Machine {
  const rig = makeHotspot(parent, "silverbakhshi", { x, z, ry, labelY: 1.2, hit: [0.38, 1.05] }, (b) => {
    plinth(b, 0.38);
    // Jewellery is small; the display is built a third over scale so it reads from the map.
    b.push(0, 0, 0, 0, 1.32);
    b.cyl(0.22, 0.25, 0.2, [PAL.night, PAL.deep], 0, 0.05, 0, { seg: 18 });
    b.torus(0.252, 0.011, PAL.silver, 0, 0.07, 0, { seg: 24, tube: 4 });
    b.torus(0.222, 0.012, PAL.silver, 0, 0.25, 0, { seg: 24, tube: 4 });
    b.cyl(0.21, 0.21, 0.014, [PAL.slate, PAL.steel], 0, 0.248, 0, { seg: 18 });
    // Linen bust with a necklace
    b.lathe(
      [
        [0.085, 0],
        [0.08, 0.03],
        [0.045, 0.13],
        [0.036, 0.2],
        [0.05, 0.235],
        [0, 0.25],
      ],
      [PAL.bone, PAL.paper],
      -0.09,
      0.262,
      -0.04,
      { seg: 12 },
    );
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * TAU;
      const front = (Math.cos(a) + 1) / 2;
      b.ball(0.0095, PAL.silver, -0.09 + Math.sin(a) * (0.05 + front * 0.014), 0.41 - front * 0.085, -0.04 + Math.cos(a) * (0.05 + front * 0.02), { seg: 5 });
    }
    b.blob(0.022, PAL.holo, -0.09, 0.305, 0.04, { detail: 0, lump: 0, glow: true, s: [0.8, 1.25, 0.6] });
    // A pair of earrings on a little bar
    b.bar([0.09, 0.262, 0.09], [0.09, 0.38, 0.09], 0.008, PAL.silver, { round: true });
    b.bar([0.045, 0.38, 0.09], [0.135, 0.38, 0.09], 0.008, PAL.silver, { round: true });
    for (const ex of [0.055, 0.125]) {
      b.torus(0.016, 0.005, PAL.paper, ex, 0.35, 0.09, { r: [Math.PI / 2, 0, 0], seg: 10, tube: 4 });
      b.blob(0.01, PAL.holo, ex, 0.325, 0.09, { detail: 0, lump: 0, glow: true });
    }
    // A bangle lying flat, a ring box, and the stand the large ring turns above
    b.torus(0.045, 0.009, PAL.silver, -0.02, 0.27, 0.13, { seg: 14, tube: 4 });
    b.box(0.07, 0.035, 0.06, [PAL.copperDark, PAL.copper], 0.1, 0.262, -0.1, { ry: 0.4 });
    b.cyl(0.012, 0.03, 0.2, [PAL.steel, PAL.silver], 0.04, 0.262, -0.03, { seg: 8 });
    b.halo(0.32, PAL.haze, 0.2, 0, 0.268, 0);
    b.pop();
  });
  const ring = rig.part((b) => {
    b.torus(0.1, 0.018, [PAL.silver, PAL.paper], 0, 0, 0, { r: [Math.PI / 2, 0, 0], seg: 22, tube: 6 });
    b.cyl(0.024, 0.014, 0.028, PAL.silver, 0, 0.108, 0, { seg: 6 });
    b.blob(0.04, PAL.paper, 0, 0.16, 0, { detail: 0, lump: 0, glow: true, s: [1, 0.85, 1] });
    b.halo(0.085, PAL.holo, 0.3, 0, 0.16, 0.02, { r: [Math.PI / 2, 0, 0] });
    b.halo(0.085, PAL.holo, 0.3, 0.02, 0.16, 0, { r: [Math.PI / 2, Math.PI / 2, 0] });
  });
  ring.traverse((m) => (m.castShadow = false));
  ring.scale.setScalar(1.5);
  return {
    rig,
    update(t) {
      ring.position.set(0.053, 0.8 + Math.sin(t * 0.8) * 0.014, -0.04);
      ring.rotation.y = t * 0.4;
    },
  };
}

/* ── Bagh-e Ketab: three books joined under one roof, round a tree ───── */
function ketab(parent: Group, x: number, z: number, ry: number): Machine {
  const rig = makeHotspot(parent, "ketab", { x, z, ry, labelY: 1.0, hit: [0.38, 0.85] }, (b) => {
    plinth(b, 0.4);
    b.cyl(0.35, 0.36, 0.03, [PAL.sageDark, PAL.sage], 0, 0.05, 0, { seg: 16 });
    const covers: [ColorIn, ColorIn][] = [
      [PAL.night, PAL.slate],
      [PAL.copperDark, PAL.copper],
      [PAL.sageDeep, PAL.sage],
    ];
    covers.forEach((c, i) => {
      const a = (i / 3) * TAU + 0.45;
      b.push(Math.sin(a) * 0.23, 0.08, Math.cos(a) * 0.23, a, 1, -0.05);
      // Spine faces outwards; the page block shows on top and at the sides.
      b.box(0.016, 0.36, 0.25, c, -0.056, 0, 0);
      b.box(0.016, 0.36, 0.25, c, 0.056, 0, 0);
      b.box(0.128, 0.36, 0.016, c, 0, 0, 0.125);
      b.box(0.096, 0.335, 0.225, [PAL.bone, PAL.paper], 0, 0.012, -0.006);
      b.box(0.13, 0.014, 0.018, PAL.sand, 0, 0.07, 0.126);
      b.box(0.13, 0.014, 0.018, PAL.sand, 0, 0.28, 0.126);
      b.box(0.05, 0.07, 0.018, PAL.sand, 0, 0.15, 0.1255);
      b.pop();
    });
    // Arches tie the three into one building
    for (let i = 0; i < 3; i++) {
      const a0 = (i / 3) * TAU + 0.45;
      const a1 = ((i + 1) / 3) * TAU + 0.45;
      const am = (a0 + a1) / 2;
      const p0: [number, number, number] = [Math.sin(a0) * 0.21, 0.4, Math.cos(a0) * 0.21];
      const p1: [number, number, number] = [Math.sin(a1) * 0.21, 0.4, Math.cos(a1) * 0.21];
      const pm: [number, number, number] = [Math.sin(am) * 0.25, 0.5, Math.cos(am) * 0.25];
      b.tube([p0, pm, p1], 0.02, [PAL.bone, PAL.cream], { seg: 5, steps: 10 });
      b.blob(0.028, i === 1 ? PAL.cream : PAL.copperLight, pm[0], pm[1] + 0.03, pm[2], { detail: 0, lump: 0 });
    }
    tree(b, 0, 0, { h: 0.6, kind: "round", seed: 9, y: 0.08 });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.3;
      b.blob(0.02, i % 2 ? PAL.cream : PAL.copperLight, Math.sin(a) * 0.31, 0.095, Math.cos(a) * 0.31, { detail: 0, lump: 0 });
    }
    // Lantern in the doorway between two of the books
    b.box(0.03, 0.045, 0.03, PAL.warmHi, Math.sin(1.5) * 0.3, 0.36, Math.cos(1.5) * 0.3, { glow: true });
    b.box(0.004, 0.07, 0.004, PAL.rockDark, Math.sin(1.5) * 0.3, 0.405, Math.cos(1.5) * 0.3);
    b.halo(0.14, PAL.warm, 0.5, Math.sin(1.5) * 0.31, 0.38, Math.cos(1.5) * 0.31 + 0.02, { r: [Math.PI / 2, 0, 0] });
  });
  // Loose pages circle the tree like slow leaves.
  const pages = rig.part((b) => {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU;
      b.box(0.05, 0.002, 0.065, PAL.paper, Math.sin(a) * 0.3, 0.02 * i, Math.cos(a) * 0.3, { r: [0.5 + i, a, 0.3 * i], center: true });
    }
  });
  pages.traverse((m) => (m.castShadow = false));
  return {
    rig,
    update(t) {
      pages.rotation.y = t * 0.22;
      pages.position.y = 0.6 + Math.sin(t * 0.5) * 0.04;
    },
  };
}

/* ── Fontnegar: Persian letterforms on a specimen stand ──────────────── */
function fontnegar(parent: Group, x: number, z: number, ry: number): Machine {
  const ink: [ColorIn, ColorIn] = [PAL.bone, PAL.paper];
  /** The rhombic dot a reed pen leaves. */
  const dot = (b: Batch, dx: number, dy: number, s: number) => b.box(s, s, s * 0.7, PAL.copper, dx, dy, 0, { r: [0, 0, Math.PI / 4], center: true });
  const rig = makeHotspot(parent, "fontnegar", { x, z, ry, labelY: 1.02, hit: [0.38, 0.88] }, (b) => {
    plinth(b, 0.4);
    b.box(0.54, 0.1, 0.32, [PAL.woodDark, PAL.wood], 0, 0.05, 0);
    b.box(0.58, 0.02, 0.36, PAL.brass, 0, 0.15, 0);
    // A case of type at the front
    b.push(0, 0.18, 0.1, 0, 1, 0.45);
    b.box(0.46, 0.014, 0.14, PAL.woodDark, 0, 0, 0);
    for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) b.box(0.036, 0.03 + ((i * 3 + k) % 3) * 0.006, 0.046, (i + k) % 3 === 0 ? PAL.sand : PAL.cream, -0.2 + i * 0.05, 0.012, -0.032 + k * 0.064);
    b.pop();
    // Baseline rule
    b.bar([-0.27, 0.3, -0.08], [0.27, 0.3, -0.08], 0.012, PAL.brass);
    for (const sx of [-1, 1]) b.bar([sx * 0.26, 0.17, -0.08], [sx * 0.26, 0.3, -0.08], 0.012, PAL.brass);
    // Alef, on the right where a Persian line begins
    b.push(0.17, 0.31, -0.08);
    b.tube(
      [
        [-0.012, 0.25, 0],
        [0.006, 0.2, 0],
        [0.004, 0.1, 0],
        [0, 0, 0],
      ],
      0.019,
      ink,
      { seg: 6, s: [1, 1, 0.7] },
    );
    b.pop();
    // Be: a long shallow bowl with its dot underneath
    b.push(-0.08, 0.36, -0.08);
    b.tube(
      [
        [0.14, 0.09, 0],
        [0.135, 0.02, 0],
        [0.08, -0.02, 0],
        [-0.04, -0.02, 0],
        [-0.12, 0.01, 0],
        [-0.135, 0.07, 0],
      ],
      0.019,
      ink,
      { seg: 6, steps: 24, s: [1, 1, 0.7] },
    );
    b.pop();
    b.push(-0.08, 0.36, -0.02);
    dot(b, 0, -0.012, 0.034);
    b.pop();
    // Stem for the large letter
    b.cyl(0.012, 0.018, 0.28, PAL.brass, 0, 0.3, -0.12, { seg: 6 });
  });

  // Noon: the deep bowl and one dot above it.
  const noon = rig.part((b) => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * (1.02 + (i / 10) * 0.98);
      const lift = i > 7 ? (i - 7) * 0.012 : 0;
      pts.push([Math.cos(a) * 0.14, Math.sin(a) * 0.13 + lift, 0]);
    }
    pts.unshift([-0.132, 0.07, 0]);
    pts.push([0.15, 0.11, 0]);
    b.tube(pts, 0.031, ink, { seg: 7, steps: 30, s: [1, 1, 0.7] });
    dot(b, 0.005, 0.045, 0.06);
  });
  noon.traverse((m) => (m.castShadow = false));
  return {
    rig,
    update(t) {
      noon.position.set(0, 0.76 + Math.sin(t * 0.7) * 0.012, -0.12);
      noon.rotation.y = Math.sin(t * 0.3) * 0.35;
    },
  };
}

/* ── GulfGate: an arch that opens onto somewhere else ────────────────── */
function gulfgate(parent: Group, x: number, z: number, ry: number): Machine {
  const ow = 0.25;
  const oh = 0.27;
  const rig = makeHotspot(parent, "gulfgate", { x, z, ry, labelY: 0.98, hit: [0.38, 0.84] }, (b) => {
    plinth(b, 0.4);
    b.box(0.6, 0.03, 0.34, PAL.stone, 0, 0.05, 0);
    b.box(0.52, 0.03, 0.24, PAL.stoneLight, 0, 0.08, 0);
    const W = 0.5;
    const H = 0.62;
    const s = new Shape();
    s.moveTo(-W / 2, 0);
    s.lineTo(-ow / 2, 0);
    s.lineTo(-ow / 2, oh);
    s.absarc(0, oh, ow / 2, Math.PI, 0, true);
    s.lineTo(ow / 2, 0);
    s.lineTo(W / 2, 0);
    s.lineTo(W / 2, H - 0.07);
    s.lineTo(0, H);
    s.lineTo(-W / 2, H - 0.07);
    s.closePath();
    b.extrude(s, 0.13, [PAL.bone, PAL.paper], 0, 0.11, -0.065, { bevel: 0.006, curve: 10 });
    // Copper coping, a band of tiles and the trim round the opening
    b.bar([-W / 2 - 0.02, 0.11 + H - 0.062, 0], [0, 0.11 + H + 0.012, 0], 0.026, PAL.copper, { s: [1, 1, 6] });
    b.bar([W / 2 + 0.02, 0.11 + H - 0.062, 0], [0, 0.11 + H + 0.012, 0], 0.026, PAL.copper, { s: [1, 1, 6] });
    for (let i = 0; i < 7; i++) b.box(0.035, 0.035, 0.01, i % 2 ? PAL.deep : PAL.mist, -0.18 + i * 0.06, 0.11 + oh + ow / 2 + 0.05, 0.072);
    b.torus(ow / 2 + 0.014, 0.013, PAL.copper, 0, 0.11 + oh, 0.068, { r: [Math.PI / 2, 0, 0], arc: Math.PI, seg: 14, tube: 4 });
    for (const sx of [-1, 1]) b.box(0.026, oh, 0.02, PAL.copper, sx * (ow / 2 + 0.014), 0.11, 0.066);
    // What lies beyond
    b.box(ow, oh, 0.008, [PAL.holoDeep, PAL.haze], 0, 0.11, 0, { glow: true });
    b.cyl(ow / 2, ow / 2, 0.007, PAL.haze, 0, 0.11 + oh, 0, { r: [Math.PI / 2, 0, 0], seg: 16, center: true, glow: true });
    b.halo(0.4, PAL.holo, 0.3, 0, 0.115, 0.28, { s: [0.7, 1, 1] });
    b.halo(0.3, PAL.holo, 0.22, 0, 0.11 + oh * 0.7, 0.08, { r: [Math.PI / 2, 0, 0] });
    // Lanterns, a suitcase and a signpost
    for (const sx of [-1, 1]) {
      b.box(0.035, 0.04, 0.035, PAL.warmHi, sx * 0.2, 0.42, 0.085, { glow: true });
      b.box(0.045, 0.01, 0.045, PAL.copperDark, sx * 0.2, 0.46, 0.085);
      b.box(0.012, 0.012, 0.03, PAL.copperDark, sx * 0.2, 0.43, 0.068);
    }
    b.box(0.11, 0.08, 0.045, [PAL.copperDark, PAL.copper], 0.27, 0.05, 0.2, { ry: -0.4 });
    b.box(0.115, 0.012, 0.05, PAL.woodDark, 0.27, 0.085, 0.2, { ry: -0.4 });
    b.box(0.04, 0.02, 0.012, PAL.woodDark, 0.27, 0.13, 0.2, { ry: -0.4 });
    b.cyl(0.008, 0.008, 0.3, PAL.woodDark, -0.3, 0.05, 0.17, { seg: 5 });
    b.box(0.12, 0.035, 0.012, PAL.cream, -0.26, 0.3, 0.17, { ry: 0.3 });
    b.box(0.1, 0.035, 0.012, PAL.mist, -0.33, 0.25, 0.17, { ry: -0.5 });
  });
  const motes = rig.part((b) => {
    b.box(0.012, 0.012, 0.004, PAL.paper, 0, 0, 0, { glow: true, r: [0, 0, 0.78], center: true });
  });
  const more = [0, 1].map(() => {
    const m = motes.clone();
    rig.group.add(m);
    return m;
  });
  const all = [motes, ...more];
  const lane = [-0.07, 0.05, 0.0];
  all.forEach((m) => m.traverse((c) => (c.castShadow = false)));
  return {
    rig,
    update(t) {
      for (let i = 0; i < all.length; i++) {
        const f = (t * 0.07 + i / all.length) % 1;
        all[i].position.set(lane[i] + Math.sin(f * 6 + i) * 0.012, 0.13 + f * (oh + ow / 2 - 0.05), 0.008);
        all[i].scale.setScalar(Math.sin(f * Math.PI) * 1.4 + 0.01);
      }
    },
  };
}

/* ── The floor, the furnace and everything that is not a machine ─────── */
export function build(o: BuildOptions): World {
  const low = o.quality === "low";
  const group = new Group();
  group.name = "workshop";
  const b = new Batch();
  const fr = rng(31);

  /* Floor: stone at the centre, boards out to a toothed stone rim */
  const stoneTints = [0x8d8f93, 0x9c9c9a, 0x858a91];
  const woodTints = [PAL.wood, PAL.woodLight, 0x94705a, 0x9d7858];
  boards(b, 0, 0.5, 8, 0, (i) => stoneTints[(i * 2) % 3]);
  boards(b, 0.5, 1.02, 14, 0, (i) => stoneTints[(i + 1) % 3], 0.2);
  boards(b, 1.02, FLOOR, 46, 0, (i) => shade(woodTints[(i * 3) % 4], 0.92 + fr() * 0.14));
  b.torus(1.02, 0.016, PAL.brass, 0, 0, 0, { seg: 44, tube: 4 });
  boards(b, FLOOR, 2.95, 28, 0, (i) => (i % 2 ? PAL.stoneDark : 0x61708a));
  b.torus(FLOOR, 0.016, PAL.brass, 0, 0, 0, { seg: 60, tube: 4 });
  b.cyl(2.95, 2.9, 0.3, [PAL.rockDark, PAL.stoneDark], 0, -0.3, 0, { seg: 56, open: true });
  for (let i = 0; i < 28; i++) {
    const a = ((i + 0.5) / 28) * TAU;
    b.box(0.34, 0.2, 0.2, [PAL.rockDark, PAL.stoneDark], Math.sin(a) * 3.0, -0.26, Math.cos(a) * 3.0, { ry: a });
  }

  /* Underside: plated hull, pipes and a banked furnace */
  b.lathe(
    [
      [0, -2.6],
      [0.3, -2.42],
      [0.55, -2.1],
      [0.95, -1.7],
      [1.5, -1.25],
      [2.15, -0.82],
      [2.7, -0.52],
      [2.9, -0.3],
    ],
    [PAL.ink, 0x6a4d40],
    0,
    0,
    0,
    { seg: low ? 18 : 26, flat: true, vary: 0.1 },
  );
  b.torus(2.72, 0.05, PAL.brass, 0, -0.52, 0, { seg: 48, tube: 5 });
  b.torus(1.52, 0.045, PAL.copperDark, 0, -1.24, 0, { seg: 32, tube: 5 });
  b.torus(0.58, 0.04, PAL.brass, 0, -2.08, 0, { seg: 20, tube: 5 });
  b.cyl(0.3, 0.2, 0.1, PAL.ember, 0, -2.58, 0, { seg: 12, glow: true });
  b.halo(0.9, PAL.ember, 0.5, 0, -2.5, 0);
  b.halo(0.7, PAL.ember, 0.4, 0, -2.5, 0.05, { r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 5; i++) {
    const a = 0.4 + i * 1.3;
    const s = Math.sin(a);
    const c = Math.cos(a);
    b.tube(
      [
        [s * 2.5, -0.5, c * 2.5],
        [s * 2.45, -0.95, c * 2.45],
        [s * 1.7, -1.25, c * 1.7],
        [s * 1.25, -1.7, c * 1.25],
      ],
      0.05,
      i % 2 ? PAL.copper : PAL.copperDark,
      { seg: 6, steps: 12 },
    );
    // Round windows in the hull
    const wa = a + 0.6;
    b.cyl(0.11, 0.11, 0.05, PAL.brass, Math.sin(wa) * 2.32, -0.74, Math.cos(wa) * 2.32, { r: [Math.PI / 2 - 0.55, wa, 0], seg: 12, center: true });
    b.cyl(0.08, 0.08, 0.06, PAL.warm, Math.sin(wa) * 2.33, -0.735, Math.cos(wa) * 2.33, { r: [Math.PI / 2 - 0.55, wa, 0], seg: 12, center: true, glow: true });
  }

  /* Furnace and chimney at the back */
  b.push(0, 0, -2.42);
  b.box(0.78, 0.5, 0.46, [PAL.copperDark, PAL.rust], 0, 0, 0, { vary: 0.06 });
  b.box(0.84, 0.05, 0.52, PAL.stoneDark, 0, 0.5, 0);
  b.box(0.24, 0.2, 0.03, PAL.rockDark, 0, 0.08, 0.232);
  b.box(0.18, 0.14, 0.03, [PAL.ember, PAL.warm], 0, 0.1, 0.24, { glow: true });
  for (let i = 0; i < 3; i++) b.box(0.012, 0.14, 0.036, PAL.rockDark, -0.05 + i * 0.05, 0.1, 0.24);
  b.halo(0.55, PAL.ember, 0.4, 0, 0.02, 0.6, { s: [0.8, 1, 1] });
  b.cyl(0.17, 0.25, 2.0, [PAL.rust, PAL.copper], 0, 0.55, -0.02, { seg: 4, ry: Math.PI / 4, vary: 0.05 });
  for (const [by, br] of [
    [1.0, 0.232],
    [1.75, 0.2],
  ] as const) b.cyl(br, br + 0.006, 0.05, PAL.stoneDark, 0, by, -0.02, { seg: 4, ry: Math.PI / 4 });
  b.cyl(0.2, 0.18, 0.08, PAL.stoneDark, 0, 2.52, -0.02, { seg: 4, ry: Math.PI / 4 });
  // Axle for the big wheel
  b.cyl(0.03, 0.03, 0.2, PAL.rockDark, 0.6, 0.72, 0.1, { r: [Math.PI / 2, 0, 0], seg: 6, center: true });
  b.box(0.1, 0.72, 0.08, [PAL.woodDark, PAL.wood], 0.6, 0, 0.02);
  b.pop();

  /* String lights from the chimney to two posts */
  const posts: [number, number][] = [
    [-2.5, 0.55],
    [2.5, 0.55],
  ];
  for (const [px, pz] of posts) {
    b.cyl(0.03, 0.04, 1.2, [PAL.woodDark, PAL.wood], px, 0, pz, { seg: 6 });
    b.cyl(0.07, 0.08, 0.05, PAL.stoneDark, px, 0, pz, { seg: 8 });
    const pts: [number, number, number][] = [];
    const n = low ? 6 : 9;
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      const sag = Math.sin(f * Math.PI) * 0.42;
      pts.push([px * (1 - f), 1.2 + f * 0.62 - sag, pz + (-2.44 - pz) * f]);
    }
    b.tube(pts, 0.006, PAL.rockDark, { seg: 4, steps: 18 });
    for (let i = 1; i < n; i++) {
      const [lx, ly, lz] = pts[i];
      b.ball(0.024, i % 3 === 0 ? PAL.warmDeep : PAL.warmHi, lx, ly - 0.03, lz, { glow: true, seg: 6 });
      b.halo(0.075, PAL.warmDeep, 0.32, lx, ly - 0.03, lz + 0.02, { r: [Math.PI / 2, 0, 0], seg: 10 });
    }
  }

  /* The bench in the middle, mid-job */
  b.push(0, 0, 0.12, 0.12);
  b.box(0.86, 0.045, 0.4, [PAL.wood, PAL.woodLight], 0, 0.3, 0);
  for (const [lx, lz] of [
    [-0.38, -0.16],
    [0.38, -0.16],
    [-0.38, 0.16],
    [0.38, 0.16],
  ]) b.box(0.05, 0.3, 0.05, PAL.woodDark, lx, 0, lz);
  b.box(0.76, 0.02, 0.32, PAL.woodDark, 0, 0.09, 0);
  b.box(0.16, 0.1, 0.12, [PAL.copperDark, PAL.copper], -0.22, 0.11, 0);
  b.box(0.1, 0.07, 0.1, PAL.stoneDark, 0.2, 0.11, 0.02);
  // Blueprint
  b.box(0.34, 0.006, 0.24, [PAL.steel, PAL.mist], -0.14, 0.346, 0.02, { ry: 0.1 });
  for (let i = 0; i < 3; i++) b.box(0.24 - i * 0.05, 0.002, 0.006, PAL.paper, -0.14, 0.353, -0.05 + i * 0.05, { ry: 0.1 });
  b.cyl(0.05, 0.05, 0.004, PAL.paper, -0.2, 0.353, 0.03, { seg: 12 });
  b.cyl(0.022, 0.022, 0.26, PAL.mist, -0.34, 0.368, 0.02, { r: [Math.PI / 2, 0, 0], seg: 8, center: true });
  // The next machine, not much more than a frame yet
  b.push(0.2, 0.345, -0.02, 0.5);
  for (const [fx, fz] of [
    [-0.07, -0.06],
    [0.07, -0.06],
    [-0.07, 0.06],
    [0.07, 0.06],
  ]) b.box(0.012, 0.17, 0.012, PAL.brass, fx, 0, fz);
  b.box(0.16, 0.012, 0.14, PAL.brass, 0, 0.17, 0);
  b.box(0.16, 0.012, 0.14, PAL.stoneDark, 0, 0, 0);
  b.blob(0.035, PAL.warmHi, 0, 0.09, 0, { detail: 0, lump: 0, glow: true });
  b.halo(0.16, PAL.warm, 0.55, 0, 0.09, 0.03, { r: [Math.PI / 2, 0, 0] });
  b.pop();
  // Desk lamp
  b.cyl(0.04, 0.045, 0.015, PAL.rockDark, 0.37, 0.345, -0.13, { seg: 8 });
  b.bar([0.37, 0.35, -0.13], [0.4, 0.52, -0.15], 0.012, PAL.rockDark, { round: true });
  b.bar([0.4, 0.52, -0.15], [0.3, 0.6, -0.1], 0.012, PAL.rockDark, { round: true });
  b.cone(0.05, 0.06, PAL.copper, 0.29, 0.56, -0.095, { seg: 8, r: [0.3, 0, 0.6] });
  b.ball(0.018, PAL.warmHi, 0.285, 0.565, -0.09, { glow: true, seg: 6 });
  b.halo(0.34, PAL.warm, 0.4, 0.2, 0.35, -0.02);
  // Tools
  b.bar([-0.02, 0.35, 0.14], [0.1, 0.35, 0.17], 0.014, PAL.woodDark);
  b.box(0.05, 0.03, 0.03, PAL.stoneDark, 0.11, 0.345, 0.17, { ry: 0.3 });
  b.cyl(0.03, 0.03, 0.012, PAL.brass, -0.3, 0.345, 0.15, { seg: 8 });
  b.add(gearGeometry(0.05, 0.038, 8, 0.012, 0.014), PAL.brass, 0.02, 0.352, -0.13, { r: [Math.PI / 2, 0, 0.3], flat: true });
  // Stool
  b.cyl(0.08, 0.07, 0.03, PAL.woodLight, 0.1, 0.2, 0.42, { seg: 10 });
  for (const a of [0.4, 2.5, 4.6]) b.bar([0.1 + Math.sin(a) * 0.07, 0, 0.42 + Math.cos(a) * 0.07], [0.1 + Math.sin(a) * 0.04, 0.2, 0.42 + Math.cos(a) * 0.04], 0.018, PAL.woodDark);
  b.pop();
  b.halo(1.0, PAL.warmDeep, 0.16, 0.1, 0.02, 0.2);
  // The assistant
  b.push(-0.72, 0, 0.42, 0.9, 0.85);
  robotInto(b, { armL: 1.0, armR: 0.1, look: -0.5, accent: PAL.copper });
  b.bar([-0.105, 0.085, 0.1], [-0.105, 0.2, 0.15], 0.014, PAL.stoneDark);
  b.pop();

  /* Clutter near the edges */
  b.box(0.2, 0.18, 0.2, [PAL.woodDark, PAL.wood], -2.2, 0, 1.85, { ry: 0.3, vary: 0.06 });
  b.box(0.16, 0.14, 0.16, [PAL.woodDark, PAL.woodLight], -2.05, 0.18, 1.8, { ry: 0.7, vary: 0.06 });
  b.cyl(0.1, 0.09, 0.22, [PAL.woodDark, PAL.wood], -2.4, 0, 1.45, { seg: 10 });
  b.torus(0.1, 0.008, PAL.rockDark, -2.4, 0.16, 1.45, { seg: 12, tube: 4 });
  for (let i = 0; i < 3; i++) b.cyl(0.016, 0.016, 0.3, i === 1 ? PAL.mist : PAL.paper, -2.4 + (i - 1) * 0.04, 0.13, 1.45 + (i % 2) * 0.03, { seg: 6, r: [0.1 * (i - 1), 0, 0.12 * (i - 1)] });
  b.box(0.22, 0.16, 0.2, [PAL.woodDark, PAL.wood], 2.3, 0, 1.75, { ry: -0.4, vary: 0.06 });
  b.cyl(0.1, 0.1, 0.05, PAL.brass, 2.1, 0, 2.0, { seg: 12 });
  b.add(gearGeometry(0.16, 0.125, 10, 0.03, 0.04), PAL.copperDark, 2.42, 0.17, 1.5, { r: [0.25, 0.6, 0], flat: true });
  b.add(gearGeometry(0.12, 0.09, 8, 0.03, 0.03), PAL.brass, -1.2, 0.016, -2.5, { r: [Math.PI / 2, 0, 0], flat: true });
  b.add(gearGeometry(0.2, 0.16, 12, 0.03, 0.05), PAL.stoneDark, 1.25, 0.016, -2.45, { r: [Math.PI / 2, 0, 0.3], flat: true });

  group.add(b.build());

  /* Moving parts that belong to the building */
  const wheelB = new Batch();
  wheelB.add(gearGeometry(0.44, 0.36, 14, 0.06, 0.26), [PAL.copperDark, PAL.copper], 0, 0, 0, { flat: true });
  for (let i = 0; i < 6; i++) wheelB.bar([0, 0, 0], [Math.cos((i / 6) * TAU) * 0.28, Math.sin((i / 6) * TAU) * 0.28, 0], 0.035, PAL.brass);
  wheelB.cyl(0.06, 0.06, 0.09, PAL.brass, 0, 0, 0, { r: [Math.PI / 2, 0, 0], seg: 10, center: true });
  const wheel = wheelB.build();
  wheel.position.set(0.6, 0.72, -2.24);
  group.add(wheel);

  const underB = new Batch();
  underB.add(gearGeometry(2.62, 2.44, 36, 0.1, 2.2), [PAL.copperDark, PAL.brass], 0, 0, 0, { r: [Math.PI / 2, 0, 0], flat: true });
  const under = underB.build();
  under.position.y = -0.66;
  group.add(under);

  const smokeMat = new MeshBasicMaterial({ color: PAL.steel, transparent: true, opacity: 0.22, depthWrite: false });
  const puffGeo = new IcosahedronGeometry(1, 1);
  const puffs: Mesh[] = [];
  for (let i = 0; i < (low ? 2 : 4); i++) {
    const m = new Mesh(puffGeo, smokeMat);
    puffs.push(m);
    group.add(m);
  }

  /* The nine machines */
  const machines: Machine[] = [
    village(group, -1.95, -0.42, 0.1),
    balinex(group, -0.8, -1.6, 0.3),
    melina(group, 0.84, -1.58, 0.0),
    robotype(group, 1.96, -0.4, -0.3),
    flowda(group, -1.9, 1.0, 0.75),
    silverbakhshi(group, -0.98, 1.88, 0.4),
    ketab(group, 0.1, 2.14, 0.0),
    fontnegar(group, 1.15, 1.8, -0.1),
    gulfgate(group, 1.98, 0.92, -0.55),
  ];

  const update = (t: number) => {
    for (let i = 0; i < machines.length; i++) machines[i].update(t);
    wheel.rotation.z = t * 0.18;
    under.rotation.y = -t * 0.03;
    for (let i = 0; i < puffs.length; i++) {
      const f = (t * 0.07 + i / puffs.length) % 1;
      const m = puffs[i];
      m.position.set(Math.sin(f * 2.5 + i * 2) * 0.1 + f * 0.25, 2.62 + f * 0.9, -2.44 + Math.cos(f * 2 + i) * 0.06);
      m.scale.setScalar((0.06 + f * 0.13) * Math.pow(Math.sin(Math.PI * f), 0.5));
    }
  };
  update(0);

  return {
    group,
    view: { target: [0, 0.3, 0], distance: 10.6, azimuth: 0.28, elevation: 0.62 },
    update,
    ...hotspotSet(machines.map((m) => m.rig)),
  };
}
