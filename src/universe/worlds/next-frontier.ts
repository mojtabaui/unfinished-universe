import { BufferAttribute, BufferGeometry, Group, Mesh, PointLight } from "three";
import type { BuildOptions, World } from "../types";
import { Batch, PAL, TAU, col, cottage, fence, glowSprite, island, litWindow, poolMaterial, rock, shade, stones, tree, tufts } from "../kit";

const TOWER: [number, number] = [-0.25, -0.2];
const BASE_Y = 0.3;
const SHAFT_H = 1.95;
const LAMP_Y = BASE_Y + SHAFT_H + 0.3;
/** Away from the core, towards the far galaxies. 0 is +z, turning towards +x. */
const OUTWARD = -2.12;

/** A cone of light along local +z: bright at the lamp, nothing at the far end. */
function beamGeometry(length: number, spread: number, strength: number): BufferGeometry {
  const c = col(PAL.warmHi);
  const rings: [number, number, number][] = [
    [0.02, 0.05, strength],
    [length * 0.12, 0.05 + spread * 0.12, strength * 0.6],
    [length * 0.3, 0.05 + spread * 0.3, strength * 0.3],
    [length * 0.6, 0.05 + spread * 0.6, strength * 0.1],
    [length, 0.05 + spread, 0],
  ];
  const seg = 18;
  const pos: number[] = [];
  const cols: number[] = [];
  for (let k = 0; k < rings.length - 1; k++) {
    const [z0, r0, i0] = rings[k];
    const [z1, r1, i1] = rings[k + 1];
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * TAU;
      const a1 = ((i + 1) / seg) * TAU;
      const quad: [number, number, number, number][] = [
        [a0, r0, z0, i0],
        [a0, r1, z1, i1],
        [a1, r1, z1, i1],
        [a0, r0, z0, i0],
        [a1, r1, z1, i1],
        [a1, r0, z0, i0],
      ];
      for (const [a, r, z, k2] of quad) {
        pos.push(Math.cos(a) * r, Math.sin(a) * r, z);
        cols.push(c.r * k2, c.g * k2, c.b * k2);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(cols), 3));
  return g;
}

export function build(o: BuildOptions): World {
  const low = o.quality === "low";
  const group = new Group();
  group.name = "next-frontier";
  const b = new Batch();

  const edge = island(b, {
    radius: 2.05,
    seed: 53,
    depth: 3.1,
    wobble: 0.17,
    taper: 1.15,
    top: [0x7b8f80, 0x52646f],
    lip: 0x4d5f66,
    soil: 0x4a4b52,
    rock: [0x4a5b72, 0x182336],
    tip: [0.5, 0.35],
    seg: low ? 20 : 28,
    rings: 9,
    spurs: 7,
    turf: 0.09,
  });

  /* The rise the tower stands on */
  b.blob(1.0, [0x3f4f63, 0x71808c], TOWER[0], -0.1, TOWER[1], { detail: 2, lump: 0.16, s: [1, 0.36, 1], seed: 6, vary: 0.08 });
  rock(b, TOWER[0] - 0.85, 0, TOWER[1] + 0.35, 0.28, 61);
  rock(b, TOWER[0] + 0.3, 0, TOWER[1] - 0.95, 0.3, 62);
  rock(b, TOWER[0] - 0.55, 0.1, TOWER[1] - 0.7, 0.24, 63);

  /* ── Lighthouse ──────────────────────────────────────────────────── */
  b.push(TOWER[0], 0, TOWER[1]);
  b.cyl(0.5, 0.58, BASE_Y - 0.02, [PAL.stoneDark, PAL.stone], 0, 0.02, 0, { seg: 8, flat: true, vary: 0.06 });
  // Shaft in bands: cream, copper, cream, copper, cream
  const bands = 5;
  const r0 = 0.43;
  const r1 = 0.27;
  for (let i = 0; i < bands; i++) {
    const f0 = i / bands;
    const f1 = (i + 1) / bands;
    const copper = i % 2 === 1;
    b.cyl(r0 + (r1 - r0) * f1, r0 + (r1 - r0) * f0, SHAFT_H / bands + 0.002, copper ? [PAL.copperDark, PAL.copper] : [PAL.bone, PAL.paper], 0, BASE_Y + f0 * SHAFT_H, 0, { seg: 18 });
  }
  // Door, steps and windows that climb round the tower
  const da = 0.95;
  b.push(Math.sin(da) * (r0 + 0.02), BASE_Y, Math.cos(da) * (r0 + 0.02), da);
  b.box(0.22, 0.34, 0.06, PAL.stone, 0, 0, -0.03);
  b.box(0.15, 0.28, 0.06, [PAL.woodDark, PAL.wood], 0, 0, -0.022);
  b.box(0.1, 0.05, 0.02, PAL.warm, 0, 0.2, 0.01, { glow: true });
  b.ball(0.012, PAL.brass, 0.045, 0.13, 0.015, { seg: 6 });
  for (let i = 0; i < 5; i++) b.box(0.28 - i * 0.01, 0.05, 0.1, shade(PAL.stone, 0.9 + (i % 2) * 0.1), 0, -0.05 - i * 0.06, 0.06 + i * 0.09);
  b.pop();
  const wins: [number, number][] = [
    [da - 0.9, 0.62],
    [da + 0.8, 1.02],
    [da - 0.5, 1.42],
    [da + 1.9, 0.75],
  ];
  for (const [a, y] of wins) {
    const r = r0 + (r1 - r0) * ((y + 0.0) / SHAFT_H) + 0.006;
    litWindow(b, Math.sin(a) * r, BASE_Y + y, Math.cos(a) * r, a, 0.085, 0.13, { arched: true, bars: [0, 1], frame: PAL.stoneDark, halo: 0, sill: false });
  }
  // Gallery
  const gy = BASE_Y + SHAFT_H;
  b.cyl(r1 + 0.03, r1, 0.08, PAL.stoneDark, 0, gy - 0.08, 0, { seg: 18 });
  b.cyl(0.46, 0.4, 0.05, [PAL.stoneDark, PAL.stone], 0, gy, 0, { seg: 18 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    b.box(0.014, 0.15, 0.014, PAL.rockDark, Math.sin(a) * 0.43, gy + 0.05, Math.cos(a) * 0.43);
  }
  b.torus(0.43, 0.012, PAL.rockDark, 0, gy + 0.2, 0, { seg: 24, tube: 4 });
  b.torus(0.43, 0.008, PAL.rockDark, 0, gy + 0.12, 0, { seg: 24, tube: 4 });
  // Lantern room
  b.cyl(0.25, 0.27, 0.1, [PAL.bone, PAL.cream], 0, gy + 0.05, 0, { seg: 12 });
  b.cyl(0.19, 0.19, 0.32, [PAL.warm, PAL.warmHi], 0, gy + 0.15, 0, { seg: 12, glow: true });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    b.box(0.022, 0.32, 0.022, PAL.rockDark, Math.sin(a) * 0.215, gy + 0.15, Math.cos(a) * 0.215);
  }
  b.torus(0.215, 0.012, PAL.rockDark, 0, gy + 0.31, 0, { seg: 16, tube: 4 });
  b.cyl(0.27, 0.27, 0.035, PAL.copperDark, 0, gy + 0.47, 0, { seg: 12 });
  b.cone(0.3, 0.3, [PAL.copperDark, PAL.copper], 0, gy + 0.5, 0, { seg: 12 });
  b.ball(0.04, PAL.brass, 0, gy + 0.82, 0, { seg: 8 });
  b.cyl(0.005, 0.005, 0.22, PAL.rockDark, 0, gy + 0.84, 0, { seg: 4 });
  b.pop();

  /* ── Keeper's cottage, tucked against the tower ──────────────────── */
  const cx = TOWER[0] + 0.78;
  const cz = TOWER[1] + 0.42;
  b.push(cx, 0.16, cz, 0.55);
  b.box(0.7, 0.18, 0.56, [PAL.stoneDark, PAL.stone], 0, -0.16, 0, { vary: 0.05 });
  cottage(b, { w: 0.6, d: 0.46, h: 0.32, roofH: 0.28, chimney: true, wall: [PAL.bone, PAL.paper], roof: [PAL.slate, PAL.steel], door: PAL.copperDark });
  litWindow(b, 0.18, 0.23, 0.231, 0, 0.12, 0.12, { halo: 0.34, spill: 0.45, drop: 0.39 });
  litWindow(b, -0.19, 0.23, 0.231, 0, 0.09, 0.12, { halo: 0.3, bars: [0, 1] });
  litWindow(b, 0.301, 0.23, 0, Math.PI / 2, 0.12, 0.12, { halo: 0.3 });
  for (let i = 0; i < 3; i++) b.box(0.2, 0.05, 0.09, PAL.stone, 0, -0.05 - i * 0.05, 0.28 + i * 0.08);
  b.pop();

  /* ── The post box: where to write ────────────────────────────────── */
  b.push(0.95, 0, 1.05, 0.5);
  b.cyl(0.02, 0.026, 0.34, [PAL.woodDark, PAL.wood], 0, 0, 0, { seg: 6 });
  b.box(0.15, 0.1, 0.24, [PAL.copperDark, PAL.copper], 0, 0.34, 0);
  b.cyl(0.075, 0.075, 0.24, PAL.copper, 0, 0.44, 0, { r: [Math.PI / 2, 0, 0], seg: 10, center: true });
  b.box(0.1, 0.006, 0.012, PAL.ink, 0, 0.42, 0.121);
  b.box(0.09, 0.06, 0.006, PAL.paper, 0.01, 0.4, 0.135, { r: [0.25, 0, 0.1] });
  b.box(0.012, 0.12, 0.012, PAL.rockDark, 0.08, 0.42, -0.04);
  b.box(0.012, 0.05, 0.07, PAL.ember, 0.088, 0.49, -0.015);
  b.pop();

  /* ── A pier pointing outwards, and a bench at the end of the land ── */
  const pa = OUTWARD + 0.35;
  const pr = edge(pa);
  const px = Math.sin(pa) * (pr - 0.35);
  const pz = Math.cos(pa) * (pr - 0.35);
  const pierLen = 1.25;
  b.push(px, 0.03, pz, pa);
  for (let i = 0; i < 11; i++) {
    b.box(0.34 + ((i * 3) % 2) * 0.02, 0.025, 0.1, shade(PAL.woodLight, 0.86 + ((i * 5) % 4) * 0.05), 0, 0.04, 0.06 + i * (pierLen / 11), { ry: ((i * 7) % 3) * 0.02 - 0.02 });
  }
  for (const s of [-1, 1]) {
    b.box(0.03, 0.03, pierLen + 0.05, PAL.woodDark, s * 0.14, 0.012, pierLen / 2 + 0.02);
    for (const pzz of [0.45, pierLen - 0.05]) b.box(0.04, 0.5, 0.04, PAL.woodDark, s * 0.17, -0.38, pzz);
    b.bar([s * 0.17, -0.3, 0.45], [s * 0.17, 0.0, 0.1], 0.03, PAL.woodDark);
  }
  // Lantern on the last post
  b.box(0.035, 0.3, 0.035, PAL.woodDark, 0.17, 0.05, pierLen - 0.05);
  b.box(0.05, 0.065, 0.05, [PAL.warmDeep, PAL.warmHi], 0.17, 0.35, pierLen - 0.05, { glow: true });
  b.box(0.065, 0.012, 0.065, PAL.rockDark, 0.17, 0.415, pierLen - 0.05);
  b.halo(0.3, PAL.warm, 0.3, 0.1, 0.07, pierLen - 0.15);
  b.halo(0.16, PAL.warm, 0.45, 0.17, 0.38, pierLen - 0.02, { r: [Math.PI / 2, 0, 0] });
  b.pop();

  const ba = OUTWARD - 0.55;
  const br = edge(ba) - 0.32;
  b.push(Math.sin(ba) * br, 0, Math.cos(ba) * br, ba);
  b.box(0.36, 0.02, 0.12, PAL.woodLight, 0, 0.13, 0);
  b.box(0.36, 0.1, 0.02, PAL.woodLight, 0, 0.17, -0.06, { r: [-0.15, 0, 0] });
  for (const s of [-1, 1]) {
    b.box(0.022, 0.13, 0.1, PAL.woodDark, s * 0.15, 0, 0);
    b.box(0.022, 0.14, 0.022, PAL.woodDark, s * 0.15, 0.13, -0.06);
  }
  b.pop();

  /* Ground */
  stones(b, [[TOWER[0] + 0.55, TOWER[1] + 0.9], [0.5, 1.2], [0.85, 0.95]], 0.2, 3, 0x9aa3ab, 0.075);
  stones(b, [[0.2, 1.05], [-0.6, 1.1], [px * 0.9, pz * 0.9]], 0.2, 4, 0x9aa3ab, 0.07);
  // One tree, bent by a wind that only blows out here
  b.push(1.35, 0, -0.75, 0, 1, 0.1, 0.28);
  tree(b, 0, 0, { kind: "pine", h: 0.85, seed: 71, leaf: [0x34494d, 0x64807a] });
  b.pop();
  tree(b, -1.5, 0.75, { kind: "pine", h: 0.5, seed: 72, leaf: [0x34494d, 0x64807a] });
  rock(b, 1.5, 0, 0.3, 0.2, 64);
  rock(b, -0.3, 0, 1.6, 0.14, 65);
  rock(b, 1.0, 0, -1.4, 0.22, 66);
  rock(b, -1.55, 0, -0.1, 0.17, 67);
  if (!low) {
    tufts(b, 0.3, 0.6, 1.4, 24, 9, [0x34494d, 0x64807a]);
    tufts(b, -1.0, 0.9, 0.5, 8, 10, [0x34494d, 0x64807a]);
  }
  fence(
    b,
    [
      [1.45, 0, 1.05],
      [1.2, 0, 1.4],
      [0.8, 0, 1.65],
    ],
    0.15,
    PAL.woodLight,
  );
  // Pieces of the island that drifted off
  b.blob(0.22, [0x182336, 0x4a5b72], 1.9, -1.3, -1.2, { seed: 3, lump: 0.3, s: [1, 1.5, 0.9], vary: 0.1 });
  b.blob(0.12, [0x182336, 0x4a5b72], 2.15, -0.8, -0.8, { seed: 5, lump: 0.3, vary: 0.1 });
  b.blob(0.16, [0x182336, 0x4a5b72], -2.2, -1.7, 0.9, { seed: 6, lump: 0.3, s: [1, 1.3, 1], vary: 0.1 });
  b.blob(0.09, [0x182336, 0x4a5b72], -2.0, -1.15, 1.25, { seed: 7, lump: 0.3, vary: 0.1 });

  group.add(b.build());

  /* ── The light ───────────────────────────────────────────────────── */
  const lamp = new Group();
  lamp.position.set(TOWER[0], LAMP_Y, TOWER[1]);
  // Two nested cones each way: a faint wide one and a brighter core.
  for (const [len, spread, strength, turn] of [
    [6.5, 0.3, 0.16, 0],
    [5.0, 0.1, 0.2, 0],
    [3.0, 0.2, 0.09, Math.PI],
  ] as const) {
    const m = new Mesh(beamGeometry(len, spread, strength), poolMaterial());
    m.rotation.y = turn;
    m.renderOrder = 2;
    lamp.add(m);
  }
  group.add(lamp);
  const halo = glowSprite(PAL.warmHi, 1.3, 0.5);
  halo.position.set(TOWER[0], LAMP_Y, TOWER[1]);
  group.add(halo);
  if (!low) {
    const light = new PointLight(PAL.warm, 1.4, 3.2, 1.6);
    light.position.set(TOWER[0], LAMP_Y + 0.05, TOWER[1]);
    group.add(light);
  }

  /* ── A small boat at the end of the pier ─────────────────────────── */
  const boat = new Group();
  const bx = px + Math.sin(pa) * (pierLen + 0.25) + Math.cos(pa) * 0.42;
  const bz = pz + Math.cos(pa) * (pierLen + 0.25) - Math.sin(pa) * 0.42;
  boat.position.set(bx, -0.12, bz);
  boat.rotation.y = pa + 0.25;
  const bb = new Batch();
  bb.lathe(
    [
      [0, -0.12],
      [0.1, -0.1],
      [0.15, -0.03],
      [0.165, 0.04],
    ],
    [PAL.woodDark, PAL.wood],
    0,
    0,
    0,
    { seg: 10, s: [0.8, 1, 2.0] },
  );
  bb.cyl(0.155, 0.15, 0.012, PAL.woodLight, 0, 0.0, 0, { seg: 10, s: [0.8, 1, 2.0] });
  bb.box(0.24, 0.014, 0.05, PAL.woodDark, 0, 0.03, -0.08);
  bb.cyl(0.011, 0.014, 0.62, PAL.woodDark, 0, 0, 0.05, { seg: 5 });
  // Sail, both faces
  const sail = [0, 0.6, 0.05, 0, 0.1, 0.05, 0.03, 0.12, -0.28];
  const sc = col(PAL.paper);
  const sd = shade(PAL.paper, 0.86);
  bb.raw([...sail, sail[0], sail[1], sail[2], sail[6], sail[7], sail[8], sail[3], sail[4], sail[5]], [sc.r, sc.g, sc.b, sd.r, sd.g, sd.b, sd.r, sd.g, sd.b, sc.r, sc.g, sc.b, sd.r, sd.g, sd.b, sd.r, sd.g, sd.b]);
  bb.box(0.03, 0.04, 0.03, PAL.warmHi, 0, 0.07, 0.3, { glow: true });
  bb.bar([0, 0.04, 0.27], [0, 0.07, 0.3], 0.008, PAL.rockDark);
  bb.halo(0.12, PAL.warm, 0.4, 0, 0.09, 0.32, { r: [Math.PI / 2, 0, 0] });
  boat.add(bb.build());
  // Mooring line
  const rope = new Batch();
  rope.bar([px + Math.sin(pa) * pierLen + Math.cos(pa) * 0.17, 0.08, pz + Math.cos(pa) * pierLen - Math.sin(pa) * 0.17], [bx, -0.08, bz], 0.008, PAL.sand);
  group.add(rope.build(undefined, false), boat);

  const update = (t: number) => {
    lamp.rotation.y = OUTWARD + t * 0.16;
    boat.position.y = -0.12 + Math.sin(t * 0.7) * 0.03;
    boat.rotation.z = Math.sin(t * 0.55) * 0.06;
    boat.rotation.x = Math.cos(t * 0.45) * 0.04;
    halo.scale.setScalar(1.25 + Math.sin(t * 1.6) * 0.05);
  };
  update(0);

  return {
    group,
    view: { target: [0, 0.95, 0], distance: 11.2, azimuth: 0.78, elevation: 0.3 },
    hotspots: [],
    update,
  };
}
