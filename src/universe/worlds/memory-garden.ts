import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, Points, PointsMaterial } from "three";
import type { BuildOptions, World } from "../types";
import {
  Batch,
  PAL,
  TAU,
  bush,
  cottage,
  flowers,
  glowTexture,
  hotspotSet,
  island,
  litWindow,
  makeHotspot,
  patch,
  robotInto,
  rock,
  roundedRect,
  shade,
  stones,
  tree,
  tufts,
  type HotspotRig,
} from "../kit";

type Prop = { rig: HotspotRig; update: (t: number) => void };
const still = () => {};

/** A flat stone for a prop to sit on, so it reads as placed, not dropped. */
function slab(b: Batch, r: number, seed: number): void {
  b.cyl(r, r * 1.06, 0.045, [PAL.stoneDark, PAL.stoneLight], 0, 0, 0, { seg: 7, flat: true, ry: seed, vary: 0.05 });
}

function radio(parent: Group, x: number, z: number, ry: number): Prop {
  const rig = makeHotspot(parent, "radio", { x, z, ry, labelY: 0.86, hit: [0.36, 0.72] }, (b) => {
    // On a tree stump
    b.cyl(0.26, 0.3, 0.2, [PAL.woodDark, PAL.wood], 0, 0, 0, { seg: 9, flat: true, vary: 0.05 });
    b.cyl(0.25, 0.25, 0.012, PAL.woodLight, 0, 0.2, 0, { seg: 9 });
    b.push(0, 0.21, 0, 0.12);
    b.extrude(roundedRect(0.52, 0.36, 0.11), 0.2, [PAL.wood, PAL.woodLight], 0, 0.18, -0.1, { bevel: 0.012, curve: 6 });
    // Speaker cloth and slats
    b.box(0.22, 0.22, 0.012, [PAL.bone, PAL.cream], -0.11, 0.07, 0.112);
    for (let i = 0; i < 5; i++) b.box(0.012, 0.22, 0.016, PAL.woodDark, -0.2 + i * 0.045, 0.07, 0.114);
    // Dial, left a little off the station
    b.box(0.17, 0.1, 0.012, [PAL.warmDeep, PAL.warmHi], 0.13, 0.19, 0.112, { glow: true });
    b.box(0.19, 0.012, 0.018, PAL.brass, 0.13, 0.29, 0.112);
    b.box(0.19, 0.012, 0.018, PAL.brass, 0.13, 0.18, 0.112);
    for (let i = 0; i < 6; i++) b.box(0.004, 0.02 + (i % 2) * 0.012, 0.004, PAL.woodDark, 0.065 + i * 0.026, 0.25 - (i % 2) * 0.012, 0.12);
    for (const kx of [0.08, 0.18]) {
      b.cyl(0.03, 0.03, 0.03, PAL.brass, kx, 0.11, 0.12, { r: [Math.PI / 2, 0, 0], seg: 10, center: true });
      b.box(0.006, 0.022, 0.006, PAL.woodDark, kx, 0.11, 0.137);
    }
    b.bar([0.2, 0.36, -0.03], [0.34, 0.72, -0.08], 0.008, PAL.stoneLight, { round: true });
    b.ball(0.014, PAL.copper, 0.34, 0.72, -0.08, { seg: 6 });
    b.halo(0.36, PAL.warmDeep, 0.3, 0.1, 0.0, 0.32, { s: [1, 1, 0.7] });
    b.pop();
  });
  const needle = rig.part((b) => b.box(0.006, 0.085, 0.006, PAL.ember, 0, 0, 0));
  needle.rotation.y = 0.12;
  const s = Math.sin(0.12);
  const c = Math.cos(0.12);
  return {
    rig,
    update(t) {
      const off = 0.165 + Math.sin(t * 0.25) * 0.02 + Math.sin(t * 1.9) * 0.004;
      needle.position.set(off * c + 0.125 * s, 0.405, -off * s + 0.125 * c);
    },
  };
}

function vinyl(parent: Group, x: number, z: number, ry: number): Prop {
  const rig = makeHotspot(parent, "vinyl", { x, z, ry, labelY: 0.86, hit: [0.4, 0.72] }, (b) => {
    slab(b, 0.42, 1);
    b.box(0.52, 0.11, 0.44, [PAL.woodDark, PAL.wood], 0, 0.045, 0);
    b.box(0.54, 0.02, 0.46, [PAL.night, PAL.deep], 0, 0.155, 0);
    b.cyl(0.2, 0.2, 0.012, PAL.stoneDark, 0.04, 0.175, 0.02, { seg: 20 });
    // Tone arm
    b.cyl(0.022, 0.026, 0.05, PAL.brass, 0.23, 0.175, -0.16, { seg: 8 });
    b.bar([0.23, 0.225, -0.16], [0.13, 0.205, 0.04], 0.012, PAL.stoneLight, { round: true });
    b.box(0.03, 0.016, 0.045, PAL.copper, 0.13, 0.196, 0.04, { ry: 0.45 });
    // Horn
    b.cyl(0.02, 0.026, 0.2, PAL.brass, -0.2, 0.175, -0.16, { seg: 8 });
    b.push(-0.2, 0.37, -0.16, -0.9, 0.82, 0.75);
    b.lathe(
      [
        [0.02, 0],
        [0.035, 0.1],
        [0.07, 0.2],
        [0.15, 0.3],
        [0.25, 0.36],
      ],
      [PAL.copperDark, PAL.brass],
      0,
      0,
      0,
      { seg: 12 },
    );
    b.lathe(
      [
        [0.25, 0.355],
        [0.15, 0.295],
        [0.07, 0.195],
        [0.035, 0.095],
      ],
      [PAL.copperDark, PAL.copper],
      0,
      0,
      0,
      { seg: 12 },
    );
    b.pop();
    // A sleeve leaning on the side, with a record half out of it
    b.push(-0.36, 0.045, 0.2, 0.5, 1, -0.22);
    b.box(0.34, 0.34, 0.014, [PAL.bone, PAL.cream], 0, 0, 0);
    b.box(0.34, 0.07, 0.016, PAL.copper, 0, 0.14, 0, { r: [0, 0, 0.5] });
    b.box(0.34, 0.025, 0.016, PAL.deep, 0, 0.1, 0, { r: [0, 0, 0.5] });
    b.cyl(0.155, 0.155, 0.008, PAL.ink, 0.1, 0.19, -0.012, { r: [Math.PI / 2, 0, 0], seg: 18, center: true });
    b.pop();
  });
  const disc = rig.part((b) => {
    b.cyl(0.19, 0.19, 0.012, PAL.ink, 0, 0, 0, { seg: 22 });
    b.torus(0.13, 0.004, PAL.slate, 0, 0.012, 0, { seg: 20, tube: 3 });
    b.torus(0.1, 0.004, PAL.slate, 0, 0.012, 0, { seg: 18, tube: 3 });
    b.cyl(0.07, 0.07, 0.014, PAL.copper, 0, 0, 0, { seg: 12 });
    b.box(0.03, 0.004, 0.012, PAL.cream, 0.03, 0.012, 0);
  });
  disc.position.set(0.04, 0.187, 0.02);
  return { rig, update: (t) => (disc.rotation.y = -t * 1.1) };
}

function tea(parent: Group, x: number, z: number, ry: number): Prop {
  const rig = makeHotspot(parent, "tea", { x, z, ry, labelY: 0.74, hit: [0.36, 0.56] }, (b) => {
    slab(b, 0.4, 2);
    // Saucer
    b.lathe(
      [
        [0, 0.02],
        [0.14, 0.02],
        [0.24, 0.045],
        [0.26, 0.06],
      ],
      [PAL.bone, PAL.paper],
      0,
      0.04,
      0,
      { seg: 16 },
    );
    b.cyl(0.14, 0.12, 0.022, PAL.bone, 0, 0.045, 0, { seg: 14 });
    b.torus(0.255, 0.008, PAL.copper, 0, 0.1, 0, { seg: 20, tube: 4 });
    // Cup
    b.lathe(
      [
        [0.07, 0],
        [0.1, 0.012],
        [0.145, 0.1],
        [0.165, 0.21],
      ],
      [PAL.bone, PAL.paper],
      0,
      0.07,
      0,
      { seg: 16 },
    );
    b.lathe(
      [
        [0.155, 0.21],
        [0.135, 0.1],
        [0.09, 0.03],
      ],
      PAL.bone,
      0,
      0.07,
      0,
      { seg: 16 },
    );
    b.torus(0.162, 0.008, PAL.copper, 0, 0.28, 0, { seg: 20, tube: 4 });
    b.cyl(0.148, 0.148, 0.006, [PAL.copperDark, PAL.rust], 0, 0.245, 0, { seg: 16 });
    b.torus(0.06, 0.016, [PAL.bone, PAL.paper], 0.17, 0.18, 0, { r: [Math.PI / 2, 0, 0], seg: 12, tube: 5, arc: Math.PI * 1.1, s: [1, 1.1, 1] });
    b.torus(0.11, 0.005, PAL.copper, 0, 0.2, 0, { seg: 16, tube: 3 });
    // Spoon and sugar
    b.bar([-0.2, 0.095, 0.1], [-0.08, 0.085, 0.2], 0.012, PAL.silver, { round: true });
    b.ball(0.022, PAL.silver, -0.21, 0.095, 0.095, { s: [1, 0.4, 1.3], seg: 6 });
    b.box(0.04, 0.04, 0.04, PAL.paper, 0.12, 0.09, 0.19, { ry: 0.4 });
    b.box(0.04, 0.04, 0.04, PAL.paper, 0.17, 0.085, 0.14, { ry: 1.0 });
  });
  const steamMat = new MeshBasicMaterial({ color: PAL.haze, transparent: true, opacity: 0.2, depthWrite: false });
  const geo = new IcosahedronGeometry(1, 1);
  const wisps: Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const m = new Mesh(geo, steamMat);
    rig.group.add(m);
    wisps.push(m);
  }
  return {
    rig,
    update(t) {
      for (let i = 0; i < wisps.length; i++) {
        const f = (t * 0.14 + i / 3) % 1;
        wisps[i].position.set(Math.sin(f * 5 + i * 2) * 0.04, 0.3 + f * 0.36, Math.cos(f * 4 + i) * 0.03);
        wisps[i].scale.setScalar((0.025 + f * 0.04) * Math.sin(Math.PI * f));
      }
    },
  };
}

function telescope(parent: Group, x: number, z: number, ry: number): Prop {
  const rig = makeHotspot(parent, "telescope", { x, z, ry, labelY: 0.98, hit: [0.36, 0.84] }, (b) => {
    slab(b, 0.36, 3);
    for (const a of [0.3, 2.4, 4.5]) {
      b.bar([Math.sin(a) * 0.24, 0.04, Math.cos(a) * 0.24], [0, 0.5, 0], 0.026, [PAL.woodDark, PAL.woodLight]);
      b.cyl(0.02, 0.026, 0.02, PAL.brass, Math.sin(a) * 0.24, 0.04, Math.cos(a) * 0.24, { seg: 6 });
    }
    b.cyl(0.04, 0.04, 0.05, PAL.brass, 0, 0.48, 0, { seg: 8 });
    b.torus(0.12, 0.008, PAL.brass, 0, 0.26, 0, { seg: 12, tube: 3 });
  });
  const tube = rig.part((b) => {
    b.push(0, 0, 0, 0, 1, -0.82);
    b.cyl(0.055, 0.045, 0.42, [PAL.bone, PAL.paper], 0, -0.18, 0, { seg: 10 });
    b.cyl(0.068, 0.062, 0.18, [PAL.copperDark, PAL.copper], 0, 0.24, 0, { seg: 10 });
    b.cyl(0.07, 0.07, 0.02, PAL.brass, 0, 0.42, 0, { seg: 10 });
    b.cyl(0.058, 0.058, 0.006, PAL.holo, 0, 0.436, 0, { seg: 10, glow: true });
    b.cyl(0.03, 0.036, 0.1, PAL.brass, 0, -0.28, 0, { seg: 8 });
    b.cyl(0.06, 0.06, 0.018, PAL.brass, 0, 0.06, 0, { seg: 10 });
    b.cyl(0.016, 0.016, 0.16, PAL.brass, 0.065, 0.02, 0, { seg: 6 });
    b.pop();
    b.cyl(0.03, 0.03, 0.09, PAL.brass, 0, 0, 0, { r: [0, 0, Math.PI / 2], seg: 8, center: true });
  });
  tube.position.set(0, 0.56, 0);
  return {
    rig,
    update(t) {
      tube.rotation.y = Math.sin(t * 0.16) * 0.5;
      tube.rotation.x = Math.sin(t * 0.23) * 0.07;
    },
  };
}

function computer(parent: Group, x: number, z: number, ry: number): Prop {
  const rig = makeHotspot(parent, "computer", { x, z, ry, labelY: 0.9, hit: [0.42, 0.76] }, (b) => {
    slab(b, 0.46, 4);
    const beige: [number, number] = [PAL.bone, PAL.cream];
    // Base unit with a disk slot
    b.box(0.56, 0.12, 0.44, beige, 0, 0.045, -0.06);
    b.box(0.2, 0.014, 0.012, PAL.ink, 0.12, 0.1, 0.162);
    b.box(0.03, 0.02, 0.012, PAL.warm, -0.2, 0.09, 0.162, { glow: true });
    for (let i = 0; i < 4; i++) b.box(0.012, 0.05, 0.012, PAL.stone, -0.12 + i * 0.03, 0.075, 0.162);
    // Monitor
    b.extrude(roundedRect(0.46, 0.38, 0.05), 0.32, beige, 0, 0.37, -0.24, { bevel: 0.012, curve: 4 });
    b.box(0.36, 0.27, 0.012, PAL.ink, 0, 0.245, 0.09);
    b.box(0.32, 0.23, 0.014, [0x4f7f8c, 0x9cc9c4], 0, 0.265, 0.094, { glow: true });
    // A few lines of a story, and a save prompt
    const lines = [0.24, 0.2, 0.26, 0.14, 0.22];
    lines.forEach((w, i) => b.box(w, 0.014, 0.004, PAL.paper, -0.15 + w / 2, 0.455 - i * 0.034, 0.103, { glow: true }));
    b.box(0.07, 0.02, 0.012, beige, 0.15, 0.2, 0.092);
    // Keyboard
    b.push(0, 0.045, 0.3, 0, 1, 0.14);
    b.box(0.5, 0.035, 0.18, beige, 0, 0, 0);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) b.box(0.032, 0.012, 0.03, (r * 11 + k) % 9 === 0 ? PAL.copper : PAL.stoneLight, -0.2 + k * 0.04 + (r % 2) * 0.008, 0.035, -0.06 + r * 0.04);
    b.pop();
    b.halo(0.42, 0x9cc9c4, 0.24, 0, 0.05, 0.42, { s: [1.1, 1, 0.8] });
    // A cartridge left out
    b.box(0.1, 0.02, 0.13, PAL.deep, 0.36, 0.045, 0.22, { ry: 0.5 });
    b.box(0.07, 0.006, 0.07, PAL.sand, 0.36, 0.065, 0.2, { ry: 0.5 });
  });
  const cursor = rig.part((b) => b.box(0.018, 0.02, 0.004, PAL.paper, 0, 0, 0, { glow: true }));
  cursor.position.set(-0.06, 0.282, 0.103);
  return {
    rig,
    update(t) {
      cursor.visible = Math.sin(t * 4.2) > -0.1;
    },
  };
}

function book(parent: Group, x: number, z: number, ry: number): Prop {
  const rig = makeHotspot(parent, "book", { x, z, ry, labelY: 0.92, hit: [0.42, 0.76] }, (b) => {
    // A stone to prop it up
    b.blob(0.3, [PAL.rockDark, PAL.stone], 0, 0.08, -0.08, { seed: 12, lump: 0.2, s: [1.25, 0.7, 0.8], vary: 0.07 });
    b.push(0, 0.22, 0.04, 0, 1, 0.55);
    for (const s of [-1, 1]) {
      b.push(0, 0, 0, 0, 1, 0, s * -0.14);
      b.box(0.36, 0.02, 0.48, [PAL.copperDark, PAL.copper], s * 0.18, 0, 0);
      b.box(0.33, 0.045, 0.44, [PAL.bone, PAL.paper], s * 0.175, 0.02, 0);
      for (let i = 0; i < 7; i++) {
        if (s > 0 && i < 2) continue;
        b.box(0.24 - ((i * 3) % 4) * 0.03, 0.004, 0.012, PAL.slate, s * 0.175 - ((i * 3) % 4) * 0.012, 0.066, -0.17 + i * 0.052);
      }
      b.pop();
    }
    // Chapter heading and a small drawing on the right-hand page
    b.box(0.14, 0.004, 0.02, PAL.copper, 0.17, 0.048, -0.17, { r: [0, 0, -0.14] });
    b.cyl(0.03, 0.03, 0.004, PAL.steel, 0.24, 0.036, -0.1, { seg: 10, r: [0, 0, -0.14] });
    b.box(0.04, 0.05, 0.5, PAL.copperDark, 0, -0.012, 0);
    // Ribbon
    b.box(0.03, 0.006, 0.2, PAL.ember, 0.02, 0.05, 0.3, { r: [0.5, 0.1, 0] });
    b.pop();
  });
  // What the story is about rises off the page.
  const sky = rig.part((b) => {
    b.ball(0.07, [PAL.copperDark, PAL.copperLight], 0, 0, 0, { seg: 10 });
    b.torus(0.115, 0.012, PAL.sand, 0, 0, 0, { r: [0.4, 0, 0.3], seg: 18, tube: 4, s: [1, 0.3, 1] });
    b.blob(0.022, PAL.warmHi, 0.19, 0.08, 0.03, { detail: 0, lump: 0, glow: true });
    b.blob(0.016, PAL.paper, -0.17, 0.14, -0.05, { detail: 0, lump: 0, glow: true });
    b.blob(0.014, PAL.holo, -0.1, -0.06, 0.1, { detail: 0, lump: 0, glow: true });
    b.blob(0.012, PAL.paper, 0.1, 0.2, -0.1, { detail: 0, lump: 0, glow: true });
  });
  sky.traverse((m) => (m.castShadow = false));
  const page = rig.part((b) => {
    b.box(0.32, 0.004, 0.43, PAL.paper, 0.16, 0, 0);
  });
  page.position.set(0, 0.29, 0.04);
  page.rotation.x = 0.55;
  return {
    rig,
    update(t) {
      sky.position.set(0.0, 0.66 + Math.sin(t * 0.6) * 0.02, -0.02);
      sky.rotation.y = t * 0.25;
      // The page lifts as if in a breeze and settles again.
      page.rotation.z = 0.2 + Math.pow((Math.sin(t * 0.5) + 1) / 2, 3) * 1.0;
    },
  };
}

function robot(parent: Group, x: number, z: number, ry: number): Prop {
  const rig = makeHotspot(parent, "robot", { x, z, ry, labelY: 0.82, hit: [0.32, 0.66] }, (b) => {
    b.blob(0.34, [PAL.sageDark, PAL.sage], 0, -0.02, 0, { seed: 5, lump: 0.12, s: [1, 0.3, 1], detail: 2 });
    flowers(b, 0, 0.05, 0.26, 9, 61, [PAL.cream, PAL.copperLight, PAL.sand], 0.06);
  });
  const bot = rig.part((b) => {
    b.push(0, 0, 0, 0, 1.45);
    robotInto(b, { armL: 1.25, armR: 0.15, look: 0.35, body: [PAL.stone, PAL.haze], accent: PAL.copper, eye: PAL.warm });
    // It holds one flower and does nothing else.
    b.bar([-0.105, 0.085, 0.115], [-0.105, 0.25, 0.14], 0.007, PAL.sageDark);
    b.blob(0.022, PAL.cream, -0.105, 0.26, 0.142, { detail: 0, lump: 0 });
    b.ball(0.01, PAL.sand, -0.105, 0.262, 0.16, { seg: 5 });
    b.pop();
  });
  bot.position.y = 0.07;
  return {
    rig,
    update(t) {
      bot.rotation.y = Math.sin(t * 0.33) * 0.3;
      bot.rotation.z = Math.sin(t * 0.8) * 0.025;
      bot.position.y = 0.07 + Math.abs(Math.sin(t * 0.8)) * 0.006;
    },
  };
}

function house(parent: Group, x: number, z: number, ry: number): Prop {
  const rig = makeHotspot(parent, "house", { x, z, ry, labelY: 1.02, hit: [0.5, 0.86] }, (b) => {
    b.blob(0.6, [PAL.sageDark, PAL.sage], 0, -0.1, 0, { seed: 8, lump: 0.1, s: [1, 0.3, 0.9], detail: 2 });
    b.push(0, 0.06, 0);
    cottage(b, {
      w: 0.68,
      d: 0.52,
      h: 0.36,
      roofH: 0.34,
      wall: [PAL.wood, PAL.woodLight],
      roof: [PAL.slate, PAL.steel],
      chimney: true,
      door: PAL.copperDark,
      base: PAL.stone,
      eave: 0.07,
    });
    for (let i = 1; i < 5; i++) b.box(0.69, 0.006, 0.53, PAL.woodDark, 0, 0.04 + i * 0.072, 0);
    litWindow(b, 0.21, 0.25, 0.262, 0, 0.14, 0.14, { halo: 0.34, spill: 0.5, drop: 0.31, frame: PAL.cream });
    litWindow(b, -0.21, 0.25, 0.262, 0, 0.14, 0.14, { halo: 0.34, spill: 0.5, drop: 0.31, frame: PAL.cream });
    litWindow(b, 0.342, 0.25, 0, Math.PI / 2, 0.13, 0.13, { halo: 0.28, frame: PAL.cream });
    litWindow(b, -0.342, 0.25, 0, -Math.PI / 2, 0.13, 0.13, { halo: 0.28, frame: PAL.cream });
    // Porch roof, a lantern, a bench
    b.box(0.3, 0.02, 0.16, PAL.slate, 0, 0.36, 0.33, { r: [0.25, 0, 0] });
    for (const sx of [-1, 1]) b.box(0.02, 0.3, 0.02, PAL.woodDark, sx * 0.13, 0.04, 0.39);
    b.box(0.03, 0.04, 0.03, PAL.warmHi, 0.2, 0.34, 0.3, { glow: true });
    b.box(0.22, 0.016, 0.07, PAL.woodLight, -0.33, 0.11, 0.33);
    for (const sx of [-1, 1]) b.box(0.016, 0.07, 0.06, PAL.woodDark, -0.33 + sx * 0.09, 0.04, 0.33);
    b.pop();
  });
  return { rig, update: still };
}

export function build(o: BuildOptions): World {
  const low = o.quality === "low";
  const group = new Group();
  group.name = "memory-garden";
  const b = new Batch();

  const edge = island(b, {
    radius: 2.75,
    seed: 37,
    depth: 2.3,
    wobble: 0.13,
    taper: 1.5,
    top: [0x92ab8a, 0x6f8c75],
    lip: 0x5a7562,
    soil: 0x5f5148,
    rock: [0x4c5d6c, 0x1f2c3f],
    tip: [0.25, 0.3],
    seg: low ? 22 : 32,
    spurs: 6,
  });

  /* Pond, stream and the fall off the edge */
  const pond: [number, number] = [0.1, 0.12];
  patch(b, pond[0], pond[1], 0.74, 0x5c6d66, 4, 0.006, [1.15, 0.9], 0.3);
  patch(b, pond[0], pond[1], 0.64, 0x5b86a0, 5, 0.014, [1.15, 0.9], 0.3);
  patch(b, pond[0] - 0.1, pond[1] - 0.05, 0.36, 0x82abc0, 6, 0.018, [1.2, 0.8], 0.8);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + 0.2;
    rock(b, pond[0] + Math.sin(a) * 0.78 * 1.08, -0.03, pond[1] + Math.cos(a) * 0.66, 0.07 + ((i * 7) % 4) * 0.018, 70 + i, [PAL.stoneDark, PAL.stoneLight]);
  }
  for (const [lx, lz, lr] of [
    [-0.2, 0.3, 0.1],
    [0.3, 0.0, 0.085],
    [0.05, -0.2, 0.07],
    [0.45, 0.35, 0.06],
  ]) {
    b.cyl(lr, lr, 0.008, [PAL.sageDark, PAL.sage], pond[0] + lx, 0.02, pond[1] + lz, { seg: 8 });
  }
  b.blob(0.035, PAL.paper, pond[0] - 0.2, 0.05, pond[1] + 0.3, { detail: 0, lump: 0, s: [1, 0.7, 1] });
  b.blob(0.028, PAL.copperLight, pond[0] + 0.3, 0.045, pond[1], { detail: 0, lump: 0, s: [1, 0.7, 1] });
  const fallA = 1.18;
  const fallR = edge(fallA);
  const fx = Math.sin(fallA) * fallR;
  const fz = Math.cos(fallA) * fallR;
  const streamPts: [number, number][] = [
    [pond[0] + 0.6, pond[1] + 0.2],
    [1.15, 0.5],
    [1.65, 0.72],
    [fx * 0.97, fz * 0.97],
  ];
  for (let i = 0; i < streamPts.length - 1; i++) {
    const [x0, z0] = streamPts[i];
    const [x1, z1] = streamPts[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    b.box(0.2, 0.01, len + 0.1, [0x5b86a0, 0x82abc0], (x0 + x1) / 2, 0.006, (z0 + z1) / 2, { ry: Math.atan2(x1 - x0, z1 - z0) });
  }
  // The fall: a pale ribbon that thins out into nothing
  b.push(fx, 0, fz, fallA);
  b.box(0.2, 0.05, 0.1, 0x82abc0, 0, -0.03, 0.02);
  b.box(0.2, 0.5, 0.03, [0x5b86a0, 0xa9cbdb], 0, -0.5, 0.06);
  for (let i = 0; i < 3; i++) b.halo(1, PAL.holo, 0.16, (i - 1) * 0.05, -1.0, 0.08, { r: [Math.PI / 2, 0, 0], s: [0.12, 1, 1.0] });
  b.halo(0.3, PAL.holo, 0.16, 0, -0.5, 0.1, { r: [Math.PI / 2, 0, 0], s: [1, 1, 0.6] });
  b.pop();
  // A plank bridge where the path meets the stream
  b.push(1.32, 0.02, 0.6, 0.35);
  for (let i = 0; i < 5; i++) b.box(0.07, 0.02, 0.34, shade(PAL.woodLight, 0.9 + (i % 2) * 0.12), -0.16 + i * 0.08, 0.02 + Math.sin((i / 4) * Math.PI) * 0.03, 0);
  b.pop();

  /* Paths */
  const ring: [number, number][] = [];
  for (let i = 0; i <= 18; i++) {
    const a = (i / 18) * TAU;
    ring.push([pond[0] + Math.sin(a) * 1.28, pond[1] + Math.cos(a) * 1.18]);
  }
  stones(b, ring, 0.23, 9, 0xb4b6ae, 0.07);

  /* The old tree, with lanterns in it */
  tree(b, -1.95, -1.25, { kind: "round", h: 2.1, seed: 21, leaf: [0x4f6b5c, 0x9bb18f] });
  const lanterns: [number, number, number][] = [
    [-1.55, 0.95, -0.95],
    [-2.2, 1.05, -0.8],
    [-1.6, 1.15, -1.6],
  ];
  for (const [lx, ly, lz] of lanterns) {
    b.box(0.004, 0.22, 0.004, PAL.rockDark, lx, ly + 0.07, lz);
    b.box(0.055, 0.075, 0.055, [PAL.warmDeep, PAL.warmHi], lx, ly, lz, { glow: true });
    b.box(0.07, 0.012, 0.07, PAL.copperDark, lx, ly + 0.075, lz);
    b.halo(0.2, PAL.warm, 0.36, lx, ly + 0.04, lz + 0.04, { r: [Math.PI / 2, 0, 0], seg: 12 });
  }
  b.halo(0.9, PAL.warmDeep, 0.14, -1.7, 0.02, -0.95);

  /* Cypresses, blossom and everything growing */
  const cyp: [number, number, number][] = [
    [0.9, -2.2, 1.35],
    [1.3, -2.0, 1.0],
    [2.35, -0.75, 1.2],
    [-0.75, -2.3, 1.1],
    [-2.5, 0.2, 0.95],
    [2.3, 1.25, 0.7],
  ];
  cyp.forEach(([cx, cz, h], i) => {
    if (low && i > 3) return;
    tree(b, cx, cz, { kind: "cypress", h, seed: 80 + i });
  });
  tree(b, -0.15, -2.45, { kind: "blossom", h: 0.7, seed: 31 });
  tree(b, -1.9, 1.45, { kind: "blossom", h: 0.62, seed: 32 });
  tree(b, -0.3, 2.35, { kind: "round", h: 0.5, seed: 33 });
  for (const [bx, bz, br, bs] of [
    [-2.3, 0.85, 0.15, 1],
    [0.8, 2.2, 0.13, 2],
    [2.0, 0.75, 0.12, 3],
    [0.5, -1.45, 0.12, 4],
    [-0.75, -1.9, 0.14, 5],
    [-0.5, 1.0, 0.1, 6],
    [1.95, -1.4, 0.15, 7],
  ]) bush(b, bx, bz, br, bs, [0x47635a, 0x86a183]);
  rock(b, -2.45, 0, -0.35, 0.16, 51);
  rock(b, 1.75, 0, 2.0, 0.14, 52);
  rock(b, 0.2, 0, -2.45, 0.17, 53);
  const beds: [number, number, number, number][] = [
    [-1.2, 1.0, 0.32, 11],
    [0.85, 1.05, 0.3, 14],
    [1.15, -0.55, 0.3, 10],
    [-1.0, -0.2, 0.28, 12],
    [-0.5, -1.25, 0.3, 9],
    [2.3, 0.45, 0.24, 8],
    [-0.4, 1.75, 0.22, 7],
    [0.7, 1.55, 0.22, 7],
    [-2.2, -0.2, 0.2, 6],
  ];
  beds.forEach(([x, z, r, n], i) => {
    if (low && i > 4) return;
    flowers(b, x, z, r, n, 40 + i, i % 2 ? [PAL.cream, PAL.copperLight, PAL.paper] : [PAL.cream, PAL.sand, PAL.mist]);
  });
  if (!low) {
    tufts(b, 0, 0.2, 2.3, 60, 44, [0x47635a, 0x86a183]);
    // Toadstools near the old tree
    for (const [mx, mz, ms] of [
      [-1.5, -0.75, 1],
      [-1.4, -0.68, 0.7],
      [-2.2, -0.65, 0.85],
    ]) {
      b.cyl(0.012 * ms, 0.016 * ms, 0.05 * ms, PAL.paper, mx, 0, mz, { seg: 5 });
      b.dome(0.04 * ms, [PAL.copperDark, PAL.copperLight], mx, 0.045 * ms, mz, { seg: 8 });
    }
  }
  // Vines hanging from the rim
  for (let i = 0; i < (low ? 5 : 10); i++) {
    const a = 0.4 + i * 0.63;
    const r = edge(a) * 1.0;
    const len = 0.35 + ((i * 7) % 5) * 0.13;
    const vx = Math.sin(a) * r;
    const vz = Math.cos(a) * r;
    b.tube(
      [
        [vx * 0.98, 0.0, vz * 0.98],
        [vx * 1.015, -0.12, vz * 1.015],
        [vx * 1.0, -len * 0.6, vz * 1.0],
        [vx * 0.985, -len, vz * 0.985],
      ],
      0.014,
      [0x47635a, 0x86a183],
      { seg: 4, steps: 8 },
    );
    b.blob(0.03, 0x86a183, vx * 0.985, -len, vz * 0.985, { detail: 0, lump: 0.2, seed: i });
    if (i % 3 === 0) b.blob(0.022, PAL.cream, vx * 1.01, -len * 0.5, vz * 1.01, { detail: 0, lump: 0 });
  }
  // Two garden lanterns on stone posts
  for (const [px, pz] of [
    [0.95, -1.1],
    [-0.32, 1.38],
  ]) {
    b.cyl(0.05, 0.06, 0.2, [PAL.stoneDark, PAL.stoneLight], px, 0, pz, { seg: 6, flat: true });
    b.box(0.09, 0.08, 0.09, [PAL.warmDeep, PAL.warmHi], px, 0.2, pz, { glow: true });
    b.cone(0.09, 0.06, PAL.stoneDark, px, 0.28, pz, { seg: 4, ry: Math.PI / 4 });
    b.halo(0.5, PAL.warm, 0.17, px, 0.02, pz);
  }

  group.add(b.build());

  /* The eight things */
  const props: Prop[] = [
    house(group, -1.12, -0.82, 0.45),
    robot(group, 0.12, -1.68, 0.2),
    book(group, 1.42, -1.22, 0.3),
    computer(group, 2.0, 0.05, -0.75),
    telescope(group, 1.42, 1.55, 0.6),
    tea(group, 0.22, 1.98, 0.2),
    vinyl(group, -0.98, 1.6, 0.35),
    radio(group, -1.9, 0.42, 0.85),
  ];

  /* Fireflies: one draw call, moved in place */
  const count = low ? 8 : 16;
  const fp = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const a = i * 2.399;
    const r = 0.6 + ((i * 37) % 17) / 17 * 1.7;
    seeds[i * 4] = Math.sin(a) * r;
    seeds[i * 4 + 1] = 0.3 + ((i * 13) % 7) / 7 * 0.9;
    seeds[i * 4 + 2] = Math.cos(a) * r;
    seeds[i * 4 + 3] = i * 1.7;
  }
  const fg = new BufferGeometry();
  const fattr = new BufferAttribute(fp, 3);
  fg.setAttribute("position", fattr);
  const flies = new Points(
    fg,
    new PointsMaterial({ color: PAL.warmHi, size: 0.11, map: glowTexture(), transparent: true, blending: AdditiveBlending, depthWrite: false, sizeAttenuation: true, fog: false }),
  );
  flies.frustumCulled = false;
  group.add(flies);

  const update = (t: number) => {
    for (let i = 0; i < props.length; i++) props[i].update(t);
    for (let i = 0; i < count; i++) {
      const ph = seeds[i * 4 + 3];
      fp[i * 3] = seeds[i * 4] + Math.sin(t * 0.21 + ph) * 0.25;
      fp[i * 3 + 1] = seeds[i * 4 + 1] + Math.sin(t * 0.33 + ph * 1.3) * 0.14;
      fp[i * 3 + 2] = seeds[i * 4 + 2] + Math.cos(t * 0.17 + ph * 0.7) * 0.25;
    }
    fattr.needsUpdate = true;
  };
  update(0);

  return {
    group,
    view: { target: [0, 0.35, 0], distance: 10.8, azimuth: 0.36, elevation: 0.52 },
    update,
    ...hotspotSet(props.map((p) => p.rig)),
  };
}
