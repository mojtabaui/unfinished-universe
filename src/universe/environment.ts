import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  FogExp2,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineDashedMaterial,
  LineLoop,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PCFShadowMap,
  Points,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  type Scene,
  type WebGLRenderer,
} from "three";
import { locations } from "@/content/locations";
import type { BuildOptions, Environment } from "./types";
import { Batch, PAL, TAU, col, glowSprite, litMaterial, mix, noise3, rng, wob } from "./kit";

/** Optional: call once after creating the renderer. Shadows are only used on "high". */
export function rendererSettings(renderer: WebGLRenderer): void {
  renderer.shadowMap.type = PCFShadowMap;
}

const SKY_R = 230;
const STAR_R = 210;

function onSphere(dir: Vector3, r: number, out: number[]): void {
  out.push(dir.x * r, dir.y * r, dir.z * r);
}

/** A point near `centre`, offset in its tangent plane by (u, v) radians. */
function tangentPoint(centre: Vector3, u: number, v: number): Vector3 {
  const up = Math.abs(centre.y) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0);
  const right = new Vector3().crossVectors(up, centre).normalize();
  const top = new Vector3().crossVectors(centre, right).normalize();
  return centre.clone().addScaledVector(right, u).addScaledVector(top, v).normalize();
}

function buildSky(): Mesh {
  const g = new SphereGeometry(SKY_R, 48, 32);
  const pos = g.getAttribute("position") as BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const base = col(PAL.navy);
  const band = new Color(0x1a2d47);
  const low = new Color(0x0c1626);
  const bandNormal = new Vector3(0.35, 0.85, -0.4).normalize();
  const d = new Vector3();
  const c = new Color();
  for (let i = 0; i < pos.count; i++) {
    d.fromBufferAttribute(pos, i).normalize();
    const along = d.dot(bandNormal);
    const cloud = noise3(d.x * 2.2 + 4, d.y * 2.2 + 9, d.z * 2.2 + 2, 5) * 0.6 + noise3(d.x * 5 + 1, d.y * 5, d.z * 5 + 7, 9) * 0.4;
    const g1 = Math.exp(-(along * along) / 0.05) * (0.25 + cloud * 0.95);
    c.copy(base).lerp(low, Math.max(0, d.y) * 0.5);
    c.lerp(band, Math.min(1, g1 * 0.75));
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  g.setAttribute("color", new BufferAttribute(colors, 3));
  const m = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, side: BackSide, depthWrite: false, fog: false }));
  m.renderOrder = -10;
  m.frustumCulled = false;
  return m;
}

type StarField = { points: Points; lines: LineSegments; time: { value: number } };

function buildStars(count: number, onFrame?: (scene: Scene) => void): StarField {
  const r = rng(20261222);
  const pos: number[] = [];
  const colors: number[] = [];
  const size: number[] = [];
  const phase: number[] = [];
  const tints = [PAL.cream, PAL.cream, PAL.paper, PAL.mist, PAL.mist, PAL.sand, PAL.copperLight];
  const placed: Vector3[] = [];
  const put = (d: Vector3, s: number, tint: number, bright = 1, tw = -1) => {
    onSphere(d, STAR_R, pos);
    const c = col(tint);
    colors.push(c.r * bright, c.g * bright, c.b * bright);
    size.push(s);
    phase.push(tw);
    placed.push(d);
  };

  // Three small constellations, drawn by hand as offsets in radians.
  const figures: { at: [number, number, number]; stars: [number, number][]; links: [number, number][] }[] = [
    {
      at: [-0.52, -0.38, -0.76],
      stars: [
        [-0.16, 0.02],
        [-0.07, 0.07],
        [0.02, 0.03],
        [0.1, 0.08],
        [0.17, 0.01],
        [0.11, -0.08],
        [0.02, -0.06],
      ],
      links: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 6],
        [6, 2],
      ],
    },
    {
      at: [0.66, -0.3, -0.69],
      stars: [
        [-0.1, -0.06],
        [-0.03, 0.05],
        [0.07, 0.09],
        [0.12, -0.02],
        [0.03, -0.1],
      ],
      links: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [1, 4],
      ],
    },
    {
      at: [0.1, -0.72, -0.68],
      stars: [
        [-0.13, 0.04],
        [-0.04, 0],
        [0.05, 0.05],
        [0.13, -0.03],
      ],
      links: [
        [0, 1],
        [1, 2],
        [2, 3],
      ],
    },
    {
      at: [-0.86, -0.2, 0.1],
      stars: [
        [-0.08, -0.08],
        [-0.06, 0.06],
        [0.05, 0.1],
        [0.09, -0.04],
      ],
      links: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
      ],
    },
  ];
  const linePos: number[] = [];
  for (const f of figures) {
    const centre = new Vector3(...f.at).normalize();
    const pts = f.stars.map(([u, v]) => tangentPoint(centre, u, v));
    pts.forEach((p, i) => put(p, 4.6 + (i % 3) * 0.9, i % 4 === 0 ? PAL.sand : PAL.cream, 1, r()));
    for (const [a, b] of f.links) {
      // Stop the line short of each star so it reads as a chart, not a wire.
      const pa = pts[a].clone().lerp(pts[b], 0.16).normalize();
      const pb = pts[b].clone().lerp(pts[a], 0.16).normalize();
      onSphere(pa, STAR_R, linePos);
      onSphere(pb, STAR_R, linePos);
    }
  }

  // The rest: sparse, kept apart so no two crowd each other.
  let guard = 0;
  let made = 0;
  while (made < count && guard++ < count * 40) {
    const u = r() * 2 - 1;
    const a = r() * TAU;
    const s = Math.sqrt(1 - u * u);
    const d = new Vector3(Math.cos(a) * s, u, Math.sin(a) * s);
    if (placed.some((p) => p.dot(d) > 0.9925)) continue;
    const big = r();
    const sz = big > 0.94 ? 6.2 + r() * 1.6 : big > 0.7 ? 3.4 + r() * 1.4 : 1.8 + r() * 1.2;
    put(d, sz, tints[Math.floor(r() * tints.length)], 0.7 + r() * 0.3, big > 0.6 ? r() : -1);
    made++;
  }

  // Two faint spiral galaxies out past the lighthouse.
  // Placed where the lighthouse's close-up looks, up and to the left of the tower.
  const frontier = locations.find((l) => l.id === "next-frontier");
  const out = frontier ? new Vector3(frontier.position[0], -6, frontier.position[2]).normalize() : new Vector3(-0.8, -0.35, -0.5).normalize();
  const galaxies: { centre: Vector3; scale: number; tilt: number; squash: number; tint: number }[] = [
    { centre: tangentPoint(out, 0.16, 0.2), scale: 0.075, tilt: 0.6, squash: 0.42, tint: PAL.mist },
    { centre: tangentPoint(out, -0.2, 0.3), scale: 0.045, tilt: -0.9, squash: 0.55, tint: PAL.sand },
  ];
  for (const g of galaxies) {
    put(g.centre, 9, PAL.cream, 0.75);
    for (let i = 0; i < 90; i++) {
      const arm = i % 2;
      const f = Math.pow(r(), 0.7);
      const ang = arm * Math.PI + f * 4.2 + wob(r, 0.22);
      const rad = (0.08 + f) * g.scale;
      const x = Math.cos(ang) * rad;
      const y = Math.sin(ang) * rad * g.squash;
      const u = x * Math.cos(g.tilt) - y * Math.sin(g.tilt);
      const v = x * Math.sin(g.tilt) + y * Math.cos(g.tilt);
      const d = tangentPoint(g.centre, u, v);
      onSphere(d, STAR_R, pos);
      const c = mix(PAL.cream, g.tint, f);
      const k = 0.5 * (1 - f * 0.6);
      colors.push(c.r * k, c.g * k, c.b * k);
      size.push(2.6 - f * 1.1);
      phase.push(-1);
    }
  }

  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  geo.setAttribute("color", new BufferAttribute(new Float32Array(colors), 3));
  geo.setAttribute("aSize", new BufferAttribute(new Float32Array(size), 1));
  geo.setAttribute("aPhase", new BufferAttribute(new Float32Array(phase), 1));
  const time = { value: 0 };
  const scale = { value: 1 };
  const mat = new ShaderMaterial({
    uniforms: { uTime: time, uScale: scale },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 color;
      uniform float uTime;
      uniform float uScale;
      varying vec3 vColor;
      varying float vBig;
      void main() {
        float tw = aPhase < 0.0 ? 1.0 : 0.84 + 0.16 * sin(uTime * (0.5 + aPhase * 0.6) + aPhase * 40.0);
        vColor = color * tw;
        vBig = smoothstep(4.2, 6.0, aSize);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uScale * (1.0 + vBig * 1.6);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vBig;
      void main() {
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        float d = length(p);
        float small = smoothstep(1.0, 0.25, d);
        // Larger stars get a tight core and a faint four-point glint.
        float core = smoothstep(0.42, 0.08, d);
        float glint = max(0.0, 1.0 - abs(p.x) * 14.0) * (1.0 - abs(p.y)) + max(0.0, 1.0 - abs(p.y) * 14.0) * (1.0 - abs(p.x));
        float a = mix(small, core + glint * 0.55 + smoothstep(1.0, 0.0, d) * 0.12, vBig);
        gl_FragColor = vec4(vColor * a, 1.0);
        #include <colorspace_fragment>
      }`,
    blending: AdditiveBlending,
    depthWrite: false,
    transparent: true,
  });
  const points = new Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = -9;
  const v = new Vector2();
  // Star size follows the canvas height so it looks the same at any resolution.
  points.onBeforeRender = (renderer, scene) => {
    scale.value = renderer.getDrawingBufferSize(v).y / 900;
    onFrame?.(scene);
  };

  const lg = new BufferGeometry();
  lg.setAttribute("position", new BufferAttribute(new Float32Array(linePos), 3));
  const lines = new LineSegments(
    lg,
    new LineBasicMaterial({ color: PAL.mist, transparent: true, opacity: 0.2, depthWrite: false, fog: false }),
  );
  lines.frustumCulled = false;
  lines.renderOrder = -9;
  return { points, lines, time };
}

function buildMoon(low: boolean): { group: Group; spin: Group } {
  const group = new Group();
  const spin = new Group();
  const r = 2.7;
  const g = new SphereGeometry(r, low ? 20 : 28, low ? 14 : 20);
  const pos = g.getAttribute("position") as BufferAttribute;
  // Soft latitude bands with a little turbulence, like a quiet gas giant.
  const colors = new Float32Array(pos.count * 3);
  const c = new Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / r;
    const n = noise3(pos.getX(i) * 0.7, y * 5, pos.getZ(i) * 0.7, 3);
    const band = Math.sin(y * 9 + n * 2.4) * 0.5 + 0.5;
    c.copy(mix(PAL.steel, PAL.mist, band)).lerp(col(PAL.bone), Math.pow(noise3(y * 3.1, 2, 4, 8), 2) * 0.7);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  g.setAttribute("color", new BufferAttribute(colors, 3));
  const body = new Mesh(g, litMaterial());
  spin.add(body);

  const ring = new Batch();
  ring.torus(r * 1.75, r * 0.26, [PAL.bone, PAL.sand], 0, 0, 0, { s: [1, 0.012, 1], seg: 56, tube: 4 });
  ring.torus(r * 2.18, r * 0.09, PAL.copperLight, 0, 0, 0, { s: [1, 0.012, 1], seg: 56, tube: 4 });
  const ringMesh = ring.mesh(undefined, false)!;
  group.add(spin, ringMesh);
  ringMesh.rotation.set(0.42, 0, 0.3);
  spin.rotation.set(0.42, 0, 0.3);
  return { group, spin };
}

function buildSatellite(): Group {
  const b = new Batch();
  b.box(0.16, 0.16, 0.22, [PAL.bone, PAL.cream], 0, -0.08, 0);
  b.box(0.17, 0.03, 0.23, PAL.copper, 0, -0.01, 0);
  for (const s of [-1, 1]) {
    b.box(0.05, 0.02, 0.02, PAL.stoneDark, s * 0.1, 0, 0);
    b.box(0.34, 0.012, 0.16, [PAL.deep, PAL.slate], s * 0.3, -0.006, 0, { r: [0.5, 0, 0] });
    b.box(0.012, 0.016, 0.17, PAL.stoneLight, s * 0.3, -0.006, 0, { r: [0.5, 0, 0] });
  }
  b.cyl(0.004, 0.004, 0.14, PAL.stoneLight, 0, 0.08, 0.05, { seg: 4 });
  b.dome(0.07, PAL.cream, 0, 0.1, -0.05, { r: [Math.PI, 0, 0], seg: 10 });
  b.ball(0.014, PAL.warm, 0, 0.22, 0.05, { glow: true, seg: 6 });
  return b.build(undefined, false);
}

function buildComet(): Group {
  const g = new Group();
  const b = new Batch();
  b.ball(0.1, PAL.paper, 0, 0, 0, { glow: true, seg: 10 });
  // Tail runs along local -z, fading to nothing.
  const head = col(PAL.haze);
  const pos: number[] = [];
  const cols: number[] = [];
  const steps = 8;
  for (const tilt of [0, Math.PI / 2]) {
    for (let i = 0; i < steps; i++) {
      const f0 = i / steps;
      const f1 = (i + 1) / steps;
      const w0 = 0.08 + f0 * 0.4;
      const w1 = 0.08 + f1 * 0.4;
      const k0 = Math.pow(1 - f0, 2.2) * 0.28;
      const k1 = Math.pow(1 - f1, 2.2) * 0.28;
      const cx = Math.cos(tilt);
      const sy = Math.sin(tilt);
      const spine: [number, number, number][] = [
        [0, f0, k0],
        [w1, f1, 0],
        [0, f1, k1],
        [0, f0, k0],
        [0, f1, k1],
        [-w1, f1, 0],
        [0, f0, k0],
        [w0, f0, 0],
        [w1, f1, 0],
        [0, f0, k0],
        [-w1, f1, 0],
        [-w0, f0, 0],
      ];
      for (const [w, f, k] of spine) {
        pos.push(w * cx, w * sy, -f * 7);
        cols.push(head.r * k, head.g * k, head.b * k);
      }
    }
  }
  const tg = new BufferGeometry();
  tg.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  tg.setAttribute("color", new BufferAttribute(new Float32Array(cols), 3));
  const tail = new Mesh(
    tg,
    new MeshBasicMaterial({ vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, fog: false }),
  );
  g.add(b.build(undefined, false), tail, glowSprite(PAL.haze, 1.1, 0.4));
  return g;
}

export function buildEnvironment(o: BuildOptions): Environment {
  const low = o.quality === "low";
  const root = new Group();
  root.name = "environment";

  /* Lights: a warm key from the upper left, cool sky fill, and a dim cool rim. */
  const hemi = new HemisphereLight(0xb4cde2, 0x22344c, 1.55);
  const keyDir = new Vector3(-0.55, 0.78, 0.5).normalize();
  const key = new DirectionalLight(0xffe6c0, 2.35);
  const rim = new DirectionalLight(0x8fb6d8, 0.7);
  rim.position.set(18, 9, -22);

  // The shadow frustum is fitted to every world at once, as seen from the key light.
  // bounds: left, right, bottom, top, nearest and farthest along the light.
  const centre = new Vector3(-1.5, 0.5, 0);
  const right = new Vector3().crossVectors(new Vector3(0, 1, 0), keyDir).normalize();
  const up = new Vector3().crossVectors(keyDir, right).normalize();
  const want = new Float64Array(6);
  const have = new Float64Array(6);
  const p = new Vector3();
  const include = (x: number, y: number, z: number) => {
    p.set(x, y, z).sub(centre);
    const u = p.dot(right);
    const v = p.dot(up);
    const w = p.dot(keyDir);
    want[0] = Math.min(want[0], u - 4.2);
    want[1] = Math.max(want[1], u + 4.2);
    want[2] = Math.min(want[2], v - 4.6);
    want[3] = Math.max(want[3], v + 4.6);
    want[4] = Math.min(want[4], w - 6);
    want[5] = Math.max(want[5], w + 6);
  };
  const includeHomes = () => {
    want[0] = want[2] = want[4] = Infinity;
    want[1] = want[3] = want[5] = -Infinity;
    include(0, 0, 0);
    for (let i = 0; i < locations.length; i++) {
      const q = locations[i].position;
      include(q[0], q[1], q[2]);
    }
  };
  const lightDistance = 60;
  const fit = () => {
    let same = true;
    for (let i = 0; i < 6; i++) if (Math.abs(want[i] - have[i]) > 0.01) same = false;
    if (same) return;
    have.set(want);
    const cam = key.shadow.camera;
    cam.left = have[0];
    cam.right = have[1];
    cam.bottom = have[2];
    cam.top = have[3];
    cam.near = lightDistance - have[5];
    cam.far = lightDistance - have[4];
    cam.updateProjectionMatrix();
  };
  key.position.copy(centre).addScaledVector(keyDir, lightDistance);
  key.target.position.copy(centre);
  if (!low) {
    key.castShadow = true;
    // One map covers every world. At 4096 the shadow pass alone cost about 17 ms a frame on
    // integrated graphics; 2048 halves the whole frame and the softer edge suits the look.
    key.shadow.mapSize.set(2048, 2048);
    includeHomes();
    fit();
    key.shadow.bias = -0.001;
    key.shadow.normalBias = 0.05;
    key.shadow.radius = 1.2;
  }
  root.add(hemi, key, key.target, rim);

  /* A dashed circle through the ring of worlds, like a line on a star chart. */
  const orbitPts: number[] = [];
  const orbitR = 11;
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * TAU;
    orbitPts.push(Math.cos(a) * orbitR, -0.4, Math.sin(a) * orbitR);
  }
  const og = new BufferGeometry();
  og.setAttribute("position", new BufferAttribute(new Float32Array(orbitPts), 3));
  const orbit = new LineLoop(
    og,
    new LineDashedMaterial({ color: PAL.mist, transparent: true, opacity: 0.16, dashSize: 0.22, gapSize: 0.3, depthWrite: false }),
  );
  orbit.computeLineDistances();
  root.add(orbit);

  // The engine is free to move the worlds (it squeezes the ring on tall screens). Each frame
  // this looks at the groups that sit in the scene beside this one: the shadow fit takes them
  // in, and the dashed circle is stretched by the same amount as the ring it is drawn through.
  const follow = (scene: Scene) => {
    let sx = 0;
    let sz = 0;
    let nx = 0;
    let nz = 0;
    if (!low) includeHomes();
    for (let i = 0; i < scene.children.length; i++) {
      const c = scene.children[i];
      if (c === root || !(c as Group).isGroup || c.position.lengthSq() > 1600) continue;
      if (!low) include(c.position.x, c.position.y, c.position.z);
      // A world is told apart by its height, which the engine leaves alone.
      for (let k = 0; k < locations.length; k++) {
        const q = locations[k].position;
        if (Math.abs(q[1] - c.position.y) > 0.001) continue;
        if (Math.abs(q[0]) > 0.5) {
          sx += c.position.x / q[0];
          nx++;
        }
        if (Math.abs(q[2]) > 0.5) {
          sz += c.position.z / q[2];
          nz++;
        }
      }
    }
    if (!low) fit();
    if (nx > 2 && nz > 2) orbit.scale.set(sx / nx, 1, sz / nz);
  };

  /* Sky */
  const sky = buildSky();
  const stars = buildStars(low ? 90 : 150, follow);
  root.add(sky, stars.points, stars.lines);

  /* Slow astronomical company */
  const moon = buildMoon(low);
  // Both bodies sit where only the map view finds them, so no close-up has a planet
  // cut off by the edge of the frame or the page column.
  moon.group.position.set(25, -3, -33.5);
  moon.group.scale.setScalar(0.9);
  root.add(moon.group);

  const planet = new Batch();
  planet.ball(1.1, [PAL.copperDark, PAL.copperLight], 0, 0, 0, { seg: 18 });
  planet.ball(0.2, [PAL.stone, PAL.haze], 2.1, 0.3, 0, { seg: 10 });
  const planetGroup = planet.build(undefined, false);
  planetGroup.position.set(22, -22, -4);
  root.add(planetGroup);

  const satellite = buildSatellite();
  const satPivot = new Group();
  satPivot.rotation.set(0.32, 0, 0.18);
  satPivot.add(satellite);
  root.add(satPivot);

  const comet = buildComet();
  root.add(comet);
  const cometPos = new Vector3();
  const cometNext = new Vector3();
  const cometAt = (t: number, out: Vector3) => {
    const a = 2.05 + t * 0.011;
    return out.set(8 + Math.cos(a) * 52, -24 + Math.sin(a) * 9, -44 + Math.sin(a) * 26);
  };

  const update = (t: number) => {
    stars.time.value = t;
    moon.spin.rotation.y = t * 0.012;
    planetGroup.rotation.y = 0.6 + t * 0.03;
    const a = 2.4 + t * 0.045;
    satellite.position.set(Math.cos(a) * 5.1, 0.4, Math.sin(a) * 5.1);
    satellite.rotation.set(0.3, -a + 0.4, Math.sin(t * 0.2) * 0.15);
    cometAt(t, cometPos);
    cometAt(t + 1, cometNext);
    comet.position.copy(cometPos);
    comet.lookAt(cometNext);
  };
  update(0);

  return {
    attach(scene: Scene) {
      scene.background = col(PAL.navy).clone();
      scene.fog = new FogExp2(PAL.navy, 0.0095);
      scene.add(root);
    },
    update,
  };
}
