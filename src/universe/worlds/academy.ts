import { Group, PointLight } from "three";
import type { BuildOptions, World } from "../types";
import { Batch, PAL, bush, col, cottage, fence, flowers, island, lampPost, litWindow, rock, shade, stones, tree, tufts, type ColorIn } from "../kit";

const HALL: [number, number] = [-0.5, -0.78];
const WING: [number, number] = [0.98, -0.55];
const TOWER: [number, number] = [-1.42, -0.36];
const BELFRY_Y = 1.3;

/** A shelf unit facing local +x, filled with books of uneven height. */
function bookshelf(b: Batch, depth: number, h: number, shelves: number, seed: number): void {
  const tints: ColorIn[] = [PAL.copper, PAL.deep, PAL.sage, PAL.sand, PAL.copperDark, PAL.steel, PAL.cream, PAL.sageDark, PAL.rust];
  b.box(0.09, h, depth, PAL.woodDark, 0, 0, 0);
  b.box(0.1, 0.02, depth + 0.02, PAL.wood, 0.002, h, 0);
  const gap = (h - 0.03) / shelves;
  for (let s = 0; s < shelves; s++) {
    const y = 0.03 + s * gap;
    b.box(0.085, 0.012, depth - 0.02, PAL.wood, 0.012, y - 0.012, 0);
    let z = -depth / 2 + 0.03;
    let i = 0;
    while (z < depth / 2 - 0.04) {
      const k = (seed * 7 + s * 13 + i * 5) % 9;
      const w = 0.022 + (k % 3) * 0.006;
      const lean = k === 4 ? 0.25 : 0;
      b.box(0.05, gap * (0.62 + (k % 4) * 0.07), w, tints[k], 0.03, y, z + w / 2, { r: [lean, 0, 0] });
      z += w + 0.004 + (k === 6 ? 0.03 : 0);
      i++;
    }
  }
}

export function build(o: BuildOptions): World {
  const low = o.quality === "low";
  const group = new Group();
  group.name = "academy";
  const b = new Batch();

  island(b, {
    radius: 2.7,
    seed: 23,
    depth: 2.3,
    wobble: 0.07,
    taper: 1.9,
    top: [0x8aa285, PAL.sage],
    lip: PAL.sageDark,
    rock: [0x6a6763, 0x2b3445],
    tip: [-0.2, 0.2],
    seg: low ? 22 : 30,
  });

  /* ── Main hall ───────────────────────────────────────────────────── */
  const brick: [ColorIn, ColorIn] = [PAL.bone, PAL.paper];
  const roof: [ColorIn, ColorIn] = [PAL.copperDark, PAL.copper];
  b.push(HALL[0], 0, HALL[1]);
  cottage(b, { w: 1.5, d: 0.92, h: 0.7, roofH: 0.46, wall: brick, roof, eave: 0.07, door: false, base: PAL.stoneDark });
  b.box(1.52, 0.1, 0.94, [PAL.stoneDark, PAL.stone], 0, 0.04, 0);
  // Entrance bay with its own gable
  b.box(0.5, 0.82, 0.2, brick, 0, 0.04, 0.5);
  b.gable(0.58, 0.26, 0.3, roof, 0, 0.86, 0.47);
  b.box(0.2, 0.3, 0.03, PAL.stone, 0, 0.1, 0.6);
  b.box(0.15, 0.27, 0.03, [PAL.woodDark, PAL.wood], 0, 0.1, 0.606);
  b.cyl(0.075, 0.075, 0.03, PAL.warmHi, 0, 0.37, 0.606, { r: [Math.PI / 2, 0, 0], seg: 12, center: true, glow: true });
  b.box(0.006, 0.27, 0.034, PAL.woodDark, 0, 0.1, 0.606);
  b.cyl(0.085, 0.085, 0.03, PAL.warm, 0, 0.66, 0.6, { r: [Math.PI / 2, 0, 0], seg: 14, center: true, glow: true });
  b.torus(0.09, 0.012, PAL.stone, 0, 0.66, 0.612, { r: [Math.PI / 2, 0, 0], seg: 14, tube: 4 });
  b.box(0.012, 0.17, 0.034, PAL.stone, 0, 0.575, 0.603);
  b.box(0.17, 0.012, 0.034, PAL.stone, 0, 0.654, 0.603);
  for (let i = 0; i < 3; i++) b.box(0.4 - i * 0.06, 0.035, 0.1, shade(PAL.stoneLight, 0.94 + (i % 2) * 0.08), 0, 0.07 - i * 0.035, 0.66 + i * 0.07);
  b.halo(0.5, PAL.warmDeep, 0.2, 0, 0.015, 0.95, { s: [0.75, 1, 1] });
  // Tall windows, two each side of the door
  for (const wx of [-0.58, -0.36, 0.36, 0.58]) {
    litWindow(b, wx, 0.4, 0.461, 0, 0.12, 0.26, { arched: true, bars: [1, 2], frame: PAL.stoneDark, halo: 0.2, spill: 0.4, drop: 0.4 });
  }
  litWindow(b, 0.751, 0.42, 0.1, Math.PI / 2, 0.14, 0.2, { bars: [1, 1], frame: PAL.stoneDark, halo: 0.2 });
  litWindow(b, -0.751, 0.42, -0.2, -Math.PI / 2, 0.14, 0.2, { bars: [1, 1], frame: PAL.stoneDark, halo: 0.2 });
  litWindow(b, -0.3, 0.42, -0.461, Math.PI, 0.14, 0.2, { bars: [1, 1], frame: PAL.stoneDark, halo: 0.2 });
  litWindow(b, 0.3, 0.42, -0.461, Math.PI, 0.14, 0.2, { bars: [1, 1], frame: PAL.stoneDark, halo: 0.2 });
  // Chimney
  b.box(0.13, 0.5, 0.13, [PAL.rust, PAL.copperDark], 0.5, 0.78, -0.2, { vary: 0.05 });
  b.box(0.16, 0.03, 0.16, PAL.stoneDark, 0.5, 1.28, -0.2);
  b.pop();

  /* ── Bell tower ──────────────────────────────────────────────────── */
  b.push(TOWER[0], 0, TOWER[1]);
  b.box(0.48, 0.16, 0.48, [PAL.stoneDark, PAL.stone], 0, 0, 0);
  b.box(0.42, BELFRY_Y - 0.14, 0.42, brick, 0, 0.14, 0);
  b.box(0.5, 0.05, 0.5, PAL.stone, 0, BELFRY_Y, 0);
  // Clock faces towards the yard and towards the wing
  for (const ry of [0, Math.PI / 2]) {
    b.push(0, 1.0, 0, ry);
    b.cyl(0.13, 0.13, 0.03, PAL.stoneDark, 0, 0, 0.212, { r: [Math.PI / 2, 0, 0], seg: 18, center: true });
    b.cyl(0.108, 0.108, 0.034, PAL.warmHi, 0, 0, 0.214, { r: [Math.PI / 2, 0, 0], seg: 18, center: true, glow: true });
    b.bar([0, 0, 0.235], [0.03, 0.065, 0.235], 0.012, PAL.ink);
    b.bar([0, 0, 0.235], [-0.055, 0.02, 0.235], 0.01, PAL.ink);
    for (let i = 0; i < 12; i += 3) b.box(0.012, 0.012, 0.006, PAL.ink, Math.sin((i / 12) * 6.283) * 0.09, Math.cos((i / 12) * 6.283) * 0.09, 0.232, { center: true });
    b.halo(0.3, PAL.warm, 0.22, 0, 0, 0.25, { r: [Math.PI / 2, 0, 0] });
    b.pop();
  }
  litWindow(b, 0, 0.5, 0.211, 0, 0.09, 0.2, { arched: true, bars: [0, 1], frame: PAL.stoneDark, halo: 0.2 });
  for (const [px, pz] of [
    [-0.19, -0.19],
    [0.19, -0.19],
    [0.19, 0.19],
    [-0.19, 0.19],
  ]) b.box(0.06, 0.3, 0.06, brick, px, BELFRY_Y + 0.05, pz);
  b.box(0.5, 0.05, 0.5, PAL.stone, 0, BELFRY_Y + 0.35, 0);
  b.cone(0.38, 0.5, roof, 0, BELFRY_Y + 0.4, 0, { seg: 4, ry: Math.PI / 4, flat: true });
  b.cyl(0.008, 0.008, 0.26, PAL.rockDark, 0, BELFRY_Y + 0.88, 0, { seg: 4 });
  b.ball(0.03, PAL.brass, 0, BELFRY_Y + 0.9, 0, { seg: 8 });
  b.box(0.16, 0.08, 0.008, PAL.copper, 0.085, BELFRY_Y + 1.04, 0);
  b.bar([-0.19, BELFRY_Y + 0.31, 0], [0.19, BELFRY_Y + 0.31, 0], 0.025, PAL.woodDark);
  b.pop();

  /* ── The classroom wing, front left off so you can see in ─────────── */
  const ww = 1.28;
  const wd = 0.92;
  const wh = 0.52;
  b.push(WING[0], 0, WING[1]);
  b.box(ww + 0.06, 0.08, wd + 0.06, [PAL.stoneDark, PAL.stone], 0, 0, 0);
  b.box(ww, 0.02, wd, [PAL.wood, PAL.woodLight], 0, 0.08, 0);
  for (let i = 0; i < 8; i++) b.box(ww, 0.004, 0.006, PAL.woodDark, 0, 0.099, -wd / 2 + (i + 0.5) * (wd / 8));
  b.box(ww, wh, 0.05, brick, 0, 0.08, -wd / 2 + 0.025);
  b.box(0.05, wh, wd, brick, ww / 2 - 0.025, 0.08, 0);
  b.box(0.05, wh, wd * 0.5, brick, -ww / 2 + 0.025, 0.08, -wd * 0.25);
  // Painted lower wall, picture rail
  b.box(ww - 0.1, 0.16, 0.012, [PAL.steel, PAL.mist], 0, 0.1, -wd / 2 + 0.056);
  b.box(ww - 0.1, 0.014, 0.02, PAL.wood, 0, 0.26, -wd / 2 + 0.058);
  // Blackboard
  b.push(-0.08, 0.28, -wd / 2 + 0.06);
  b.box(0.66, 0.26, 0.02, PAL.wood, 0, -0.01, 0);
  b.box(0.62, 0.22, 0.024, [PAL.night, PAL.deep], 0, 0.01, 0);
  b.box(0.66, 0.02, 0.05, PAL.woodDark, 0, -0.02, 0.012);
  b.box(0.2, 0.008, 0.004, PAL.haze, -0.18, 0.19, 0.014);
  b.box(0.14, 0.008, 0.004, PAL.haze, -0.21, 0.165, 0.014);
  b.box(0.17, 0.008, 0.004, PAL.haze, -0.195, 0.14, 0.014);
  b.torus(0.045, 0.005, PAL.paper, 0.06, 0.12, 0.014, { r: [Math.PI / 2, 0, 0], seg: 14, tube: 4 });
  b.bar([0.15, 0.07, 0.014], [0.27, 0.07, 0.014], 0.007, PAL.sand);
  b.bar([0.27, 0.07, 0.014], [0.21, 0.17, 0.014], 0.007, PAL.sand);
  b.bar([0.21, 0.17, 0.014], [0.15, 0.07, 0.014], 0.007, PAL.sand);
  b.box(0.03, 0.012, 0.014, PAL.paper, 0.2, -0.004, 0.03);
  b.pop();
  // Desks in two rows of three, each with a bench and something left on it
  const papers = [PAL.paper, PAL.mist, PAL.paper, PAL.sand, PAL.paper, PAL.paper];
  let di = 0;
  for (const dz of [0.02, 0.27]) {
    for (const dx of [-0.36, -0.03, 0.3]) {
      b.push(dx, 0.1, dz, ((di * 37) % 7) * 0.02 - 0.06);
      b.box(0.22, 0.016, 0.13, PAL.woodLight, 0, 0.14, 0);
      for (const sx of [-1, 1]) b.box(0.016, 0.14, 0.11, PAL.woodDark, sx * 0.095, 0, 0);
      b.box(0.2, 0.014, 0.06, PAL.wood, 0, 0.08, 0.13);
      for (const sx of [-1, 1]) b.box(0.014, 0.08, 0.05, PAL.woodDark, sx * 0.085, 0, 0.13);
      b.box(0.07, 0.005, 0.09, papers[di], -0.03 + (di % 2) * 0.05, 0.156, 0, { ry: 0.2 - di * 0.1 });
      if (di % 2 === 0) b.bar([0.05, 0.16, -0.03], [0.09, 0.16, 0.03], 0.008, PAL.copper);
      b.pop();
      di++;
    }
  }
  // Teacher's desk with a globe and a pile of marking
  b.push(0.36, 0.1, -0.24, -0.15);
  b.box(0.3, 0.16, 0.14, [PAL.woodDark, PAL.wood], 0, 0, 0);
  b.box(0.33, 0.016, 0.17, PAL.woodLight, 0, 0.16, 0);
  b.cyl(0.03, 0.035, 0.012, PAL.brass, -0.09, 0.176, 0, { seg: 8 });
  b.cyl(0.005, 0.005, 0.05, PAL.brass, -0.09, 0.18, 0, { seg: 4 });
  b.ball(0.045, [PAL.steel, PAL.mist], -0.09, 0.25, 0, { seg: 10 });
  b.blob(0.03, PAL.sage, -0.075, 0.262, 0.022, { detail: 0, lump: 0.3, seed: 3 });
  b.blob(0.022, PAL.sage, -0.11, 0.235, 0.028, { detail: 0, lump: 0.3, seed: 4 });
  b.torus(0.052, 0.004, PAL.brass, -0.09, 0.25, 0, { r: [0.4, 0, 0.4], seg: 14, tube: 4 });
  for (let i = 0; i < 4; i++) b.box(0.08, 0.012, 0.06, [PAL.copper, PAL.cream, PAL.deep, PAL.sand][i], 0.08, 0.176 + i * 0.013, 0.01, { ry: i * 0.25 });
  b.pop();
  // Shelves along the side wall, and a taller case at the back
  b.push(ww / 2 - 0.1, 0.1, 0.05, Math.PI);
  bookshelf(b, 0.62, 0.38, 3, 2);
  b.pop();
  b.push(-ww / 2 + 0.12, 0.1, -0.24);
  bookshelf(b, 0.36, 0.42, 3, 5);
  b.pop();
  // Hanging lamps
  for (const lx of [-0.3, 0.2]) {
    b.box(0.006, 0.16, 0.006, PAL.rockDark, lx, 0.08 + wh - 0.16, 0.12);
    b.cone(0.055, 0.04, PAL.copper, lx, 0.08 + wh - 0.2, 0.12, { seg: 8 });
    b.ball(0.02, PAL.warmHi, lx, 0.08 + wh - 0.205, 0.12, { glow: true, seg: 6 });
    b.halo(0.42, PAL.warm, 0.3, lx, 0.103, 0.14);
  }
  // Roof: tiled over the back, bare rafters over the front. Not finished, and fine that way.
  for (let i = 0; i < 5; i++) b.box(0.04, 0.045, wd + 0.12, PAL.wood, -ww / 2 + 0.05 + (i * (ww - 0.1)) / 4, 0.08 + wh, 0.02);
  b.box(ww + 0.06, 0.045, 0.045, PAL.woodDark, 0, 0.08 + wh + 0.04, wd / 2 + 0.03);
  b.box(ww + 0.06, 0.045, 0.045, PAL.woodDark, 0, 0.08 + wh + 0.04, -0.08);
  b.box(ww + 0.14, 0.035, wd * 0.36, roof, 0, 0.08 + wh + 0.07, -wd * 0.35, { vary: 0.05 });
  b.box(ww + 0.14, 0.03, 0.1, shade(PAL.copper, 0.9), 0, 0.08 + wh + 0.105, -0.2);
  // A few tiles waiting on the rafters
  for (let i = 0; i < 3; i++) b.box(0.12, 0.014, 0.1, PAL.copper, 0.38, 0.08 + wh + 0.09 + i * 0.016, 0.2, { ry: 0.2 * i });
  // Ladder against the open side
  b.push(-ww / 2 - 0.08, 0, 0.25, 0, 1, 0, -0.22);
  for (const s of [-1, 1]) b.box(0.016, 0.72, 0.016, PAL.woodLight, 0, 0, s * 0.07);
  for (let i = 0; i < 7; i++) b.box(0.012, 0.012, 0.14, PAL.woodLight, 0, 0.07 + i * 0.095, 0);
  b.pop();
  b.pop();

  /* ── The yard ────────────────────────────────────────────────────── */
  stones(b, [[HALL[0], 0.15], [-0.42, 0.9], [-0.15, 1.6], [0.2, 2.15]], 0.2, 5, PAL.stoneLight, 0.085);
  stones(b, [[-0.3, 0.7], [0.5, 0.6], [0.95, 0.25]], 0.21, 6, PAL.stoneLight, 0.07);
  lampPost(b, -0.82, 0.55, 0.46);
  lampPost(b, 0.32, 1.72, 0.46);

  // Reading tree with a bench of books under it
  tree(b, -1.72, 0.95, { kind: "round", h: 1.15, seed: 12, leaf: [PAL.sageDark, PAL.sageLight] });
  b.push(-1.22, 0, 1.38, 0.5);
  const big = [PAL.deep, PAL.copper, PAL.sage];
  big.forEach((c, i) => {
    b.push(0.02 * i, i * 0.085, 0, i * 0.22 - 0.15);
    b.box(0.46, 0.08, 0.34, c, 0, 0, 0);
    b.box(0.43, 0.06, 0.345, [PAL.bone, PAL.paper], 0.02, 0.01, 0);
    b.box(0.03, 0.082, 0.345, PAL.sand, -0.12, 0, 0);
    b.pop();
  });
  // An open book on top
  b.box(0.16, 0.012, 0.22, PAL.paper, 0.02, 0.262, 0.0, { r: [0, 0.5, 0.12] });
  b.box(0.16, 0.012, 0.22, PAL.paper, 0.17, 0.262, -0.08, { r: [0, 0.5, -0.12] });
  b.pop();

  // The pencil: a flagpole here
  b.push(1.85, 0, 0.82, 0.4, 1, 0.05, -0.07);
  b.cyl(0.075, 0.075, 1.05, [PAL.straw, PAL.sand], 0, 0, 0, { seg: 6, flat: true });
  b.cyl(0.078, 0.078, 0.1, PAL.copper, 0, 0.12, 0, { seg: 6, flat: true });
  b.cyl(0.07, 0.075, 0.12, PAL.copperLight, 0, 0, 0, { seg: 6, flat: true });
  b.cone(0.075, 0.2, PAL.woodLight, 0, 1.05, 0, { seg: 6, flat: true });
  b.cone(0.028, 0.075, PAL.ink, 0, 1.175, 0, { seg: 6 });
  b.pop();

  // Little free library
  b.push(0.72, 0, 1.3, -0.35);
  b.box(0.04, 0.3, 0.04, PAL.woodDark, 0, 0, 0);
  b.box(0.24, 0.2, 0.14, [PAL.wood, PAL.woodLight], 0, 0.3, 0);
  b.box(0.2, 0.15, 0.01, PAL.warm, 0, 0.325, 0.068, { glow: true });
  const lib = [PAL.copper, PAL.deep, PAL.cream, PAL.sage, PAL.sand, PAL.copperDark];
  lib.forEach((c, i) => b.box(0.024, 0.09 + (i % 3) * 0.012, 0.012, c, -0.075 + i * 0.03, 0.33, 0.072));
  b.box(0.2, 0.012, 0.014, PAL.woodDark, 0, 0.325, 0.074);
  b.gable(0.2, 0.08, 0.3, roof, 0, 0.5, 0, { ry: Math.PI / 2 });
  b.halo(0.2, PAL.warm, 0.3, 0, 0.4, 0.1, { r: [Math.PI / 2, 0, 0] });
  b.pop();

  // Easel board in the yard with a diagram half drawn
  b.push(1.42, 0, 0.3, -0.75);
  for (const s of [-1, 1]) b.bar([s * 0.14, 0, 0.06], [s * 0.05, 0.5, -0.02], 0.018, PAL.woodDark);
  b.bar([0, 0, -0.16], [0, 0.5, -0.02], 0.018, PAL.woodDark);
  b.box(0.36, 0.26, 0.016, [PAL.night, PAL.deep], 0, 0.17, 0.035, { r: [-0.14, 0, 0] });
  b.box(0.4, 0.02, 0.04, PAL.wood, 0, 0.155, 0.045);
  b.torus(0.06, 0.005, PAL.paper, -0.06, 0.31, 0.03, { r: [Math.PI / 2 - 0.14, 0, 0], seg: 14, tube: 4, arc: 4.6 });
  b.box(0.1, 0.007, 0.004, PAL.sand, 0.09, 0.34, 0.022, { r: [-0.14, 0, 0] });
  b.box(0.07, 0.007, 0.004, PAL.sand, 0.075, 0.31, 0.027, { r: [-0.14, 0, 0] });
  b.pop();

  // A globe on a stand, big enough to spin by hand
  b.push(0.25, 0, 0.5);
  b.cyl(0.09, 0.11, 0.03, PAL.woodDark, 0, 0, 0, { seg: 10 });
  b.cyl(0.014, 0.02, 0.18, PAL.brass, 0, 0.03, 0, { seg: 6 });
  b.ball(0.13, [PAL.steel, PAL.mist], 0, 0.33, 0, { seg: 14 });
  for (let i = 0; i < 6; i++) b.blob(0.05 + (i % 3) * 0.012, i % 2 ? PAL.sage : PAL.sageLight, Math.sin(i * 1.3) * 0.095, 0.33 + Math.cos(i * 2.1) * 0.075, Math.cos(i * 1.3) * 0.095, { detail: 0, lump: 0.3, seed: i, s: [1, 1, 0.8] });
  b.torus(0.15, 0.008, PAL.brass, 0, 0.33, 0, { r: [0.4, 0, 0.35], seg: 20, tube: 4 });
  b.pop();

  // Ruler and set square leaning on the end wall
  b.push(WING[0] + ww / 2 + 0.08, 0, WING[1] + 0.05, 0, 1, 0, 0.2);
  b.box(0.02, 0.8, 0.1, [PAL.sand, PAL.straw], 0, 0, 0);
  for (let i = 1; i < 10; i++) b.box(0.022, 0.006, i % 5 === 0 ? 0.05 : 0.03, PAL.woodDark, 0, i * 0.08, 0.03);
  b.pop();

  /* Planting */
  tree(b, 2.05, -0.75, { kind: "round", h: 0.8, seed: 14 });
  tree(b, -2.2, -0.2, { kind: "blossom", h: 0.7, seed: 15 });
  tree(b, 0.2, -1.95, { kind: "round", h: 0.95, seed: 16 });
  tree(b, -0.9, -1.85, { kind: "pine", h: 0.9, seed: 17 });
  tree(b, 1.5, 1.75, { kind: "blossom", h: 0.55, seed: 18 });
  for (const [x, z, r, s] of [
    [-1.0, -0.2, 0.11, 1],
    [0.05, -0.2, 0.1, 2],
    [-0.9, -0.12, 0.09, 3],
    [1.9, -1.3, 0.13, 4],
    [-2.25, 0.7, 0.12, 5],
  ]) bush(b, x, z, r, s);
  rock(b, 2.3, 0.1, 0, 0.14, 41);
  rock(b, -0.6, 0, 2.3, 0.15, 42);
  rock(b, -2.3, 0, -1.0, 0.18, 43);
  fence(
    b,
    [
      [0.75, 0, 2.3],
      [1.25, 0, 2.05],
      [1.7, 0, 1.75],
      [2.05, 0, 1.35],
    ],
    0.16,
    PAL.cream,
  );
  fence(
    b,
    [
      [-0.85, 0, 2.2],
      [-1.35, 0, 1.95],
      [-1.8, 0, 1.6],
    ],
    0.16,
    PAL.cream,
  );
  if (!low) {
    tufts(b, 0.9, 1.6, 0.8, 16, 31);
    tufts(b, -1.6, 0.2, 0.6, 10, 32);
    tufts(b, 1.6, 0.9, 0.5, 8, 33);
    flowers(b, -0.9, 1.0, 0.25, 8, 21);
    flowers(b, 1.1, 1.8, 0.3, 9, 22, [PAL.cream, PAL.copperLight]);
    flowers(b, -1.9, 0.4, 0.25, 7, 23, [PAL.cream, PAL.mist]);
    flowers(b, 0.1, 0.05, 0.16, 5, 24);
  }
  group.add(b.build());

  /* ── Moving things ───────────────────────────────────────────────── */
  const bell = new Group();
  bell.position.set(TOWER[0], BELFRY_Y + 0.3, TOWER[1]);
  const bb = new Batch();
  bb.lathe(
    [
      [0.1, -0.2],
      [0.085, -0.17],
      [0.06, -0.08],
      [0.04, -0.03],
      [0, -0.02],
    ],
    [PAL.copperDark, PAL.brass],
    0,
    0,
    0,
    { seg: 10 },
  );
  bb.ball(0.022, PAL.rockDark, 0, -0.2, 0, { seg: 6 });
  bell.add(bb.build());
  group.add(bell);

  const planes: { pivot: Group; body: Group; r: number; y: number; speed: number; phase: number }[] = [];
  const planeSpecs: [number, number, number, number][] = [
    [1.15, 2.05, 0.22, 0.4],
    [0.75, 1.55, -0.3, 2.6],
  ];
  for (const [r, y, speed, phase] of low ? planeSpecs.slice(0, 1) : planeSpecs) {
    const pb = new Batch();
    const top = col(PAL.paper);
    const keel = shade(PAL.paper, 0.84);
    // Nose at +z, two wings and a keel. Each triangle is added twice, once per side of the paper.
    const wings = [0, 0, 0.11, -0.07, 0.012, -0.08, -0.008, 0, -0.08, 0, 0, 0.11, 0.008, 0, -0.08, 0.07, 0.012, -0.08];
    const fold = [0, 0, 0.11, -0.008, 0, -0.08, 0, -0.035, -0.08, 0, 0, 0.11, 0, -0.035, -0.08, 0.008, 0, -0.08];
    for (const [tris, c] of [
      [wings, top],
      [fold, keel],
    ] as const) {
      const both = [...tris];
      for (let i = 0; i < tris.length; i += 9) both.push(tris[i], tris[i + 1], tris[i + 2], tris[i + 6], tris[i + 7], tris[i + 8], tris[i + 3], tris[i + 4], tris[i + 5]);
      const cols: number[] = [];
      for (let i = 0; i < both.length; i += 3) cols.push(c.r, c.g, c.b);
      pb.raw(both, cols);
    }
    const body = pb.build(undefined, false);
    const pivot = new Group();
    pivot.position.set(TOWER[0] + 0.5, 0, TOWER[1] + 0.3);
    pivot.add(body);
    group.add(pivot);
    planes.push({ pivot, body, r, y, speed, phase });
  }

  if (!low) {
    const lamp = new PointLight(PAL.warm, 1.6, 2.2, 1.7);
    lamp.position.set(WING[0], 0.5, WING[1] + 0.15);
    group.add(lamp);
  }

  const update = (t: number) => {
    bell.rotation.z = Math.sin(t * 1.1) * 0.22 * (0.5 + 0.5 * Math.sin(t * 0.13));
    for (let i = 0; i < planes.length; i++) {
      const p = planes[i];
      const a = p.phase + t * p.speed;
      p.pivot.rotation.y = a;
      p.body.position.set(0, p.y + Math.sin(t * 0.6 + p.phase) * 0.12, p.r);
      p.body.rotation.set(Math.cos(t * 0.6 + p.phase) * 0.12, p.speed > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
      p.body.rotation.z = p.speed > 0 ? -0.25 : 0.25;
    }
  };
  update(0);

  return {
    group,
    view: { target: [0, 0.6, 0], distance: 10.8, azimuth: 0.48, elevation: 0.4 },
    hotspots: [],
    update,
  };
}
