import { Group, IcosahedronGeometry, Mesh, MeshLambertMaterial } from "three";
import type { BuildOptions, World } from "../types";
import { Batch, PAL, bush, cottage, fence, flowers, island, lampPost, litWindow, patch, rock, shade, stones, tree, tufts } from "../kit";

const MOUND: [number, number] = [-0.62, -0.7];
const DRUM_Y = 0.4;
const DRUM_H = 0.62;
const DRUM_R = 0.78;
const DOME_R = 0.82;
const HOUSE: [number, number, number] = [1.42, 0.95, 0.42];

export function build(o: BuildOptions): World {
  const low = o.quality === "low";
  const group = new Group();
  group.name = "observatory";
  const b = new Batch();

  island(b, {
    radius: 2.75,
    seed: 11,
    depth: 2.5,
    wobble: 0.11,
    top: [PAL.sage, PAL.sageDark],
    rock: [0x55677d, PAL.rockDark],
    tip: [0.3, -0.2],
    seg: low ? 22 : 30,
  });

  /* The rise the observatory stands on */
  b.blob(1.5, [PAL.sageDark, PAL.sage], MOUND[0], -0.14, MOUND[1], { detail: 2, lump: 0.1, s: [1, 0.36, 1], seed: 4, vary: 0.04 });
  rock(b, MOUND[0] - 1.15, 0, MOUND[1] + 0.55, 0.3, 21);
  rock(b, MOUND[0] + 1.2, 0, MOUND[1] - 0.5, 0.24, 22);
  rock(b, MOUND[0] - 0.5, 0, MOUND[1] + 1.3, 0.17, 23);
  rock(b, MOUND[0] + 0.2, 0.12, MOUND[1] - 1.2, 0.26, 24);

  /* Drum */
  b.push(MOUND[0], 0, MOUND[1]);
  b.cyl(DRUM_R + 0.09, DRUM_R + 0.14, 0.22, [PAL.stoneDark, PAL.stone], 0, DRUM_Y - 0.14, 0, { seg: 18, flat: true, vary: 0.06 });
  b.cyl(DRUM_R, DRUM_R + 0.02, DRUM_H, [PAL.bone, PAL.cream], 0, DRUM_Y, 0, { seg: 24 });
  b.cyl(DRUM_R + 0.035, DRUM_R + 0.035, 0.035, PAL.bone, 0, DRUM_Y + DRUM_H * 0.56, 0, { seg: 24 });
  b.cyl(DRUM_R + 0.07, DRUM_R + 0.03, 0.06, PAL.copper, 0, DRUM_Y + DRUM_H - 0.02, 0, { seg: 24 });
  // Door faces the path; small arched windows ring the wall.
  const doorA = 0.72;
  b.push(Math.sin(doorA) * DRUM_R, DRUM_Y, Math.cos(doorA) * DRUM_R, doorA);
  b.box(0.24, 0.36, 0.05, PAL.stone, 0, 0, -0.01);
  b.box(0.17, 0.3, 0.05, [PAL.woodDark, PAL.wood], 0, 0, 0.004);
  b.box(0.13, 0.05, 0.02, PAL.warm, 0, 0.33, 0.012, { glow: true });
  b.box(0.3, 0.04, 0.09, PAL.copper, 0, 0.41, 0.02);
  b.ball(0.012, PAL.brass, 0.05, 0.15, 0.035, { seg: 6 });
  for (let i = 0; i < 5; i++) b.box(0.3 - i * 0.012, 0.055, 0.1, shade(PAL.stone, 0.92 + (i % 2) * 0.1), 0, -0.05 - i * 0.075, 0.07 + i * 0.1);
  b.halo(0.14, PAL.warmDeep, 0.3, 0, 0.33, 0.05, { r: [Math.PI / 2, 0, 0] });
  b.pop();
  for (const a of [doorA + 1.15, doorA - 1.2, doorA + 2.5, doorA - 2.45]) {
    litWindow(b, Math.sin(a) * (DRUM_R + 0.008), DRUM_Y + 0.33, Math.cos(a) * (DRUM_R + 0.008), a, 0.11, 0.16, {
      arched: true,
      bars: [1, 0],
      frame: PAL.stoneDark,
      halo: 0.22,
      sill: false,
    });
  }
  b.pop();

  /* The keeper's house */
  const [hx, hz, hry] = HOUSE;
  b.push(hx, 0, hz, hry);
  cottage(b, { w: 0.66, d: 0.5, h: 0.36, roofH: 0.3, chimney: true, wall: [PAL.bone, PAL.paper], roof: [PAL.copperDark, PAL.copper] });
  litWindow(b, 0.2, 0.25, 0.251, 0, 0.13, 0.13, { spill: 0.5, drop: 0.25, halo: 0.3 });
  litWindow(b, -0.21, 0.25, 0.251, 0, 0.1, 0.13, { spill: 0.42, drop: 0.25, halo: 0.26, bars: [0, 1] });
  litWindow(b, 0.331, 0.25, 0, Math.PI / 2, 0.12, 0.12, { halo: 0.26, spill: 0.4, drop: 0.25 });
  litWindow(b, -0.331, 0.25, 0.02, -Math.PI / 2, 0.12, 0.12, { halo: 0.22 });
  // Lean-to with firewood
  b.box(0.2, 0.2, 0.3, [PAL.woodDark, PAL.wood], -0.44, 0, -0.05);
  b.box(0.24, 0.02, 0.36, PAL.copperDark, -0.45, 0.2, -0.05, { r: [0, 0, 0.3] });
  for (let i = 0; i < 4; i++) b.cyl(0.025, 0.025, 0.14, PAL.woodLight, -0.42 + (i % 2) * 0.06, 0.03 + Math.floor(i / 2) * 0.05, 0.14, { r: [Math.PI / 2, 0, 0], seg: 6, center: true });
  b.pop();
  bush(b, hx + 0.52, hz - 0.2, 0.13, 3);
  bush(b, hx - 0.2, hz + 0.52, 0.1, 5);

  /* Paths */
  patch(b, 0.72, 0.42, 0.34, PAL.moss, 2, 0.011, [1.5, 0.8], 0.6);
  stones(b, [[hx - 0.25, hz + 0.34], [0.72, 0.62], [0.3, 0.18]], 0.2, 7, PAL.stoneLight, 0.075);
  stones(b, [[0.55, 0.75], [-0.3, 1.35], [-1.1, 1.6]], 0.21, 8, PAL.stoneLight, 0.07);

  /* Observation deck hanging over the edge */
  b.push(-1.72, 0, 1.52, -0.82);
  const dw = 1.15;
  const dd = 0.85;
  for (let i = 0; i < 7; i++) {
    const px = -dw / 2 + (i + 0.5) * (dw / 7);
    b.box(dw / 7 - 0.012, 0.035, dd + (i % 2) * 0.03, shade(PAL.wood, 0.92 + ((i * 7) % 5) * 0.04), px, 0.07, 0.12);
  }
  b.box(dw, 0.05, 0.05, PAL.woodDark, 0, 0.025, -0.2);
  b.box(dw, 0.05, 0.05, PAL.woodDark, 0, 0.025, 0.42);
  for (const sx of [-1, 1]) {
    b.bar([sx * 0.45, 0.04, 0.5], [sx * 0.4, -0.5, -0.02], 0.05, PAL.woodDark);
    b.bar([sx * 0.45, 0.04, 0.2], [sx * 0.4, -0.32, -0.1], 0.04, PAL.woodDark);
  }
  fence(
    b,
    [
      [-dw / 2 + 0.03, 0.1, -0.2],
      [-dw / 2 + 0.03, 0.1, 0.52],
      [0, 0.1, 0.52],
      [dw / 2 - 0.03, 0.1, 0.52],
      [dw / 2 - 0.03, 0.1, -0.2],
    ],
    0.24,
    PAL.woodLight,
  );
  // Brass spyglass on a tripod
  b.push(0.2, 0.105, 0.22);
  for (const a of [0, 2.09, 4.19]) b.bar([Math.sin(a) * 0.1, 0, Math.cos(a) * 0.1], [0, 0.26, 0], 0.014, PAL.woodDark, { round: true });
  b.cyl(0.03, 0.022, 0.26, [PAL.copperDark, PAL.brass], 0, 0.28, 0, { r: [0.95, 0, 0], seg: 8, center: true });
  b.cyl(0.036, 0.036, 0.03, PAL.cream, 0, 0.28, 0, { r: [0.95, 0, 0], seg: 8, center: true });
  b.pop();
  // A stool and a mug, someone was just here
  b.cyl(0.055, 0.045, 0.02, PAL.woodLight, -0.25, 0.2, 0.2, { seg: 8 });
  for (const a of [0.5, 2.6, 4.7]) b.bar([-0.25 + Math.sin(a) * 0.05, 0.105, 0.2 + Math.cos(a) * 0.05], [-0.25 + Math.sin(a) * 0.03, 0.2, 0.2 + Math.cos(a) * 0.03], 0.012, PAL.woodDark);
  b.cyl(0.016, 0.014, 0.03, PAL.cream, -0.25, 0.22, 0.2, { seg: 6 });
  lampPost(b, -0.47, -0.12, 0.34, 0.1);
  b.pop();

  /* Trees and ground cover */
  const pines: [number, number, number][] = [
    [1.55, -1.35, 1.05],
    [2.05, -0.55, 0.78],
    [0.85, -1.95, 0.9],
    [1.2, -0.75, 0.62],
    [-2.25, 0.05, 0.86],
    [-1.95, -0.95, 0.66],
    [0.45, 2.1, 0.62],
    [2.2, 0.55, 0.56],
  ];
  pines.forEach(([x, z, h], i) => {
    if (low && i > 5) return;
    tree(b, x, z, { kind: "pine", h, seed: 40 + i });
  });
  tree(b, 1.0, 1.75, { kind: "round", h: 0.62, seed: 3 });
  rock(b, 2.25, 0, -1.2, 0.2, 31);
  rock(b, 1.75, 0, 1.55, 0.14, 32);
  rock(b, -0.2, 0, 2.25, 0.16, 33);
  rock(b, -2.45, 0, 0.75, 0.13, 34);
  patch(b, 1.7, -0.9, 0.75, PAL.sageDark, 12, 0.008, [1.2, 0.9]);
  patch(b, -1.6, 0.3, 0.6, PAL.sageDark, 13, 0.008, [0.8, 1.3]);
  patch(b, 0.5, 1.7, 0.6, 0x86a086, 14, 0.008, [1.4, 0.7]);
  if (!low) {
    tufts(b, 0.6, 1.3, 1.1, 22, 5);
    tufts(b, 1.8, -0.6, 0.8, 14, 6);
    tufts(b, -1.6, 0.4, 0.7, 12, 7);
    flowers(b, 0.9, 1.25, 0.3, 9, 1);
    flowers(b, 1.9, 0.2, 0.22, 6, 2, [PAL.cream, PAL.mist]);
    flowers(b, -1.0, 0.9, 0.3, 8, 3);
    bush(b, -0.05, 1.7, 0.11, 8);
    bush(b, 2.0, -1.75, 0.14, 9);
  }
  lampPost(b, 0.52, 0.55, 0.42);

  // Loose rocks that came away from the island
  b.blob(0.2, [PAL.rockDark, PAL.rock], 2.75, -1.1, 1.3, { seed: 3, lump: 0.3, s: [1, 1.3, 0.9], vary: 0.1 });
  b.blob(0.11, [PAL.rockDark, PAL.rock], 2.95, -0.7, 0.9, { seed: 5, lump: 0.3, vary: 0.1 });
  b.blob(0.15, [PAL.rockDark, PAL.rock], -2.7, -1.5, -1.3, { seed: 6, lump: 0.3, s: [1, 1.4, 1], vary: 0.1 });

  group.add(b.build());

  /* Dome and telescope turn together */
  const turn = new Group();
  turn.position.set(MOUND[0], DRUM_Y + DRUM_H + 0.03, MOUND[1]);
  const d = new Batch();
  const slit = 0.3;
  const domeCol = 0x9fb9cc;
  d.dome(DOME_R, domeCol, 0, 0, 0, { from: 0, to: Math.PI / 2 - slit, start: -Math.PI / 2, arc: Math.PI, r: [0, 0, -Math.PI / 2], seg: 20 });
  d.dome(DOME_R, domeCol, 0, 0, 0, { from: Math.PI / 2 + slit, to: Math.PI, start: -Math.PI / 2, arc: Math.PI, r: [0, 0, -Math.PI / 2], seg: 20 });
  // The shutter covers the back half of the slit and stops just past the top.
  d.dome(DOME_R * 1.012, PAL.haze, 0, 0, 0, { from: Math.PI / 2 - slit - 0.03, to: Math.PI / 2 + slit + 0.03, start: -Math.PI / 2, arc: Math.PI / 2 + 0.25, r: [0, 0, -Math.PI / 2], seg: 12 });
  d.dome(DOME_R * 0.955, PAL.ink, 0, 0, 0, { seg: 14 });
  d.torus(DOME_R + 0.01, 0.04, PAL.copper, 0, 0.01, 0, { seg: 28 });
  // Rails either side of the opening
  for (const s of [-1, 1]) {
    d.torus(DOME_R * Math.cos(slit) + 0.012, 0.022, PAL.cream, s * DOME_R * Math.sin(slit), 0, 0, { arc: Math.PI, r: [0, 0, Math.PI / 2], seg: 20, tube: 5 });
  }
  for (const a of [0.9, 1.75, 2.6]) {
    for (const s of [-1, 1]) d.torus(DOME_R + 0.004, 0.012, shade(domeCol, 0.86), 0, 0, 0, { arc: Math.PI / 2 - 0.05, r: [0, s * a + Math.PI / 2, Math.PI / 2], seg: 10, tube: 4 });
  }
  // Telescope
  d.push(0, 0.1, 0, 0, 1, 0.74);
  d.cyl(0.15, 0.17, 1.02, [PAL.bone, PAL.paper], 0, -0.2, 0, { seg: 14 });
  d.cyl(0.185, 0.175, 0.34, [PAL.cream, PAL.paper], 0, 0.8, 0, { seg: 14 });
  d.cyl(0.19, 0.19, 0.04, PAL.copper, 0, 1.12, 0, { seg: 14 });
  d.cyl(0.165, 0.165, 0.06, PAL.copper, 0, 0.74, 0, { seg: 14 });
  d.cyl(0.18, 0.18, 0.05, PAL.copper, 0, -0.08, 0, { seg: 14 });
  d.cyl(0.165, 0.165, 0.012, [PAL.deep, PAL.steel], 0, 1.155, 0, { seg: 14 });
  d.cyl(0.035, 0.035, 0.5, PAL.brass, 0, 0.3, -0.2, { seg: 8 });
  d.cyl(0.09, 0.12, 0.2, PAL.stoneDark, 0, -0.38, 0, { seg: 10 });
  d.pop();
  turn.add(d.build());
  group.add(turn);

  /* Chimney smoke */
  const smokeMat = new MeshLambertMaterial({ color: PAL.haze, transparent: true, opacity: 0.32, depthWrite: false });
  const puffGeo = new IcosahedronGeometry(1, 1);
  const puffs: Mesh[] = [];
  const cx = hx + Math.cos(hry) * 0.17 + Math.sin(hry) * -0.08;
  const cz = hz - Math.sin(hry) * 0.17 + Math.cos(hry) * -0.08;
  for (let i = 0; i < (low ? 2 : 4); i++) {
    const m = new Mesh(puffGeo, smokeMat);
    puffs.push(m);
    group.add(m);
  }

  const update = (t: number) => {
    turn.rotation.y = -0.75 + Math.sin(t * 0.07) * 0.4;
    for (let i = 0; i < puffs.length; i++) {
      const f = (t * 0.09 + i / puffs.length) % 1;
      const m = puffs[i];
      m.position.set(cx + Math.sin(f * 3 + i) * 0.06 + f * 0.12, 0.82 + f * 0.6, cz + Math.cos(f * 2.3 + i) * 0.04);
      m.scale.setScalar((0.025 + f * 0.05) * Math.pow(Math.sin(Math.PI * f), 0.5));
    }
  };
  update(0);

  return {
    group,
    view: { target: [0, 0.55, 0], distance: 10.8, azimuth: 0.62, elevation: 0.42 },
    hotspots: [],
    update,
  };
}
