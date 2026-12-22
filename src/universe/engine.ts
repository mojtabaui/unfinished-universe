import * as THREE from "three";
import { locations, type LocationId } from "@/content/locations";
import type { Environment, Quality, World } from "./types";
import { buildEnvironment } from "./environment";
import { buildCore, worldBuilders } from "./worlds";
import { getStage, onStageCommand, setStage, subscribeStage, worldLabels } from "./store";

export type StageMode = { kind: "arrival" } | { kind: "map" } | { kind: "world"; id: LocationId };

type Pose = {
  tx: number;
  ty: number;
  tz: number;
  dist: number;
  az: number;
  el: number;
  /** Shift of the subject on screen, as a fraction of the viewport. */
  ox: number;
  oy: number;
};

type Placed = {
  id: LocationId | "core";
  world: World;
  home: THREE.Vector3;
  scale: number;
  scaleGoal: number;
  /** Seconds to wait before growing, so worlds appear one after another. */
  delay: number;
};

const FOV = 35;
const DESKTOP = 960;
const DRAG_THRESHOLD = 6;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);

export class UniverseEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 600);
  private env: Environment;
  private placed: Placed[] = [];
  private mode: StageMode;
  private quality: Quality;
  private reduced: boolean;

  private pose: Pose;
  private from: Pose;
  private to: Pose;
  private flight = { elapsed: 0, duration: 0, arc: 0, out: false };
  private user = { az: 0, el: 0, zoom: 1 };
  private userGoal = { az: 0, el: 0, zoom: 1 };

  private w = 1;
  private h = 1;
  private t = 0;
  private last = 0;
  private raf = 0;
  private active = true;
  private dirty = true;
  private disposed = false;
  private slowFrames = 0;
  private dpr: number;

  private pointers = new Map<number, { x: number; y: number }>();
  private pressed: { x: number; y: number; moved: boolean } | null = null;
  private pinch = 0;
  private cursor: { x: number; y: number } | null = null;
  private ray = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private v = new THREE.Vector3();
  private sphere = new THREE.Sphere();
  private glow = new Map<string, number>();
  private cleanups: (() => void)[] = [];

  onPickWorld: (id: LocationId) => void = () => {};
  hotspotLabel: HTMLElement | null = null;

  constructor(
    private canvas: HTMLCanvasElement,
    opts: { mode: StageMode; quality: Quality; reduced: boolean },
  ) {
    this.mode = opts.mode;
    this.quality = opts.quality;
    this.reduced = opts.reduced;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.shadowMap.enabled = opts.quality === "high";
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.dpr = Math.min(window.devicePixelRatio || 1, opts.quality === "high" ? 1.75 : 1.5);

    this.env = buildEnvironment({ quality: opts.quality });
    this.env.attach(this.scene);
    this.place("core", buildCore({ quality: opts.quality }), new THREE.Vector3());

    this.measure();
    this.to = this.poseFor(this.mode);
    this.pose = { ...this.to };
    this.from = { ...this.to };
    if (this.mode.kind === "arrival" && !this.reduced) {
      this.pose = { ...this.to, dist: this.to.dist * 3.4, az: this.to.az - 0.7, el: 0.12 };
      this.fly(3.6, 0, true);
    }
    this.applyScaleGoals(true);
    this.bind();
    void this.buildRest();
    this.raf = requestAnimationFrame(this.frame);
  }

  /* ── Building ─────────────────────────────────────────────────────── */

  private place(id: Placed["id"], world: World, home: THREE.Vector3) {
    world.group.position.copy(home);
    this.scene.add(world.group);
    this.placed.push({ id, world, home, scale: id === "core" ? 1 : 0, scaleGoal: 1, delay: 0 });
  }

  /** One world per task, so the page stays responsive while they are built. */
  private async buildRest() {
    const first = this.mode.kind === "world" ? this.mode.id : null;
    const queue = [...locations].sort((a, b) => Number(b.id === first) - Number(a.id === first));
    for (const l of queue) {
      await new Promise((r) => setTimeout(r, 0));
      if (this.disposed) return;
      this.place(l.id, worldBuilders[l.id]({ quality: this.quality }), this.homeOf(l.id));
      if (this.mode.kind === "world" && this.mode.id === l.id) this.retarget();
      this.applyScaleGoals(false);
      setStage({ built: getStage().built + 1 });
      this.dirty = true;
    }
    setStage({ status: "ready" });
  }

  private get portrait() {
    return this.w / this.h < 0.8;
  }

  /** On tall screens the ring of worlds is squeezed so all six still fit. */
  private homeOf(id: LocationId) {
    const [x, y, z] = locations.find((l) => l.id === id)!.position;
    return this.portrait ? new THREE.Vector3(x * 0.6, y, z * 1.35) : new THREE.Vector3(x, y, z);
  }

  /* ── Camera poses ─────────────────────────────────────────────────── */

  private poseFor(mode: StageMode): Pose {
    const aspect = this.w / this.h;
    if (mode.kind === "arrival") {
      return this.w >= DESKTOP
        ? { tx: 0, ty: 0.2, tz: 0, dist: 14.5, az: 0.55, el: 0.26, ox: 0.27, oy: 0.03 }
        : { tx: 0, ty: 0.2, tz: 0, dist: 13.2 / clamp(aspect, 0.45, 1), az: 0.55, el: 0.26, ox: 0, oy: -0.252 };
    }
    if (mode.kind === "map") {
      return this.portrait
        ? { tx: 0, ty: 0, tz: 0, dist: 37 / aspect, az: 0, el: 0.92, ox: 0, oy: 0 }
        : { tx: -1, ty: -0.5, tz: 0, dist: Math.max(44.5, 65 / aspect), az: 0, el: 0.56, ox: 0, oy: -0.015 };
    }
    const home = this.homeOf(mode.id);
    const view = this.find(mode.id)?.world.view ?? {
      target: [0, 0.5, 0] as [number, number, number],
      distance: 13,
      azimuth: 0.5,
      elevation: 0.45,
    };
    // The page column covers the right side on desktop and the lower part on phones.
    const wide = this.w >= DESKTOP;
    const freeW = wide ? this.w - this.panelWidth() : this.w;
    const freeH = wide ? this.h : this.h * 0.46;
    return {
      tx: home.x + view.target[0],
      ty: home.y + view.target[1],
      tz: home.z + view.target[2],
      dist: view.distance * Math.max(1, this.h / Math.min(freeW, freeH)),
      az: view.azimuth,
      el: view.elevation,
      ox: wide ? -(this.w - freeW) / 2 / this.w : 0,
      oy: wide ? 0 : -(this.h - freeH) / 2 / this.h + 0.03,
    };
  }

  private panelWidth() {
    return clamp(this.w * 0.44, 460, 680);
  }

  private hotspotPose(base: Pose): Pose {
    const open = getStage().openHotspot;
    if (this.mode.kind !== "world" || !open) return base;
    const spot = this.find(this.mode.id)?.world.hotspots.find((h) => h.id === open);
    if (!spot) return base;
    const box = new THREE.Box3().setFromObject(spot.object);
    if (box.isEmpty()) return base;
    const c = box.getCenter(new THREE.Vector3());
    return {
      ...base,
      tx: lerp(base.tx, c.x, 0.75),
      ty: lerp(base.ty, c.y, 0.75),
      tz: lerp(base.tz, c.z, 0.75),
      dist: base.dist * 0.6,
    };
  }

  private fly(duration: number, arc = 0, out = false) {
    this.from = { ...this.pose };
    // Take the short way round.
    const turn = Math.PI * 2;
    this.from.az = this.to.az + ((((this.from.az - this.to.az + Math.PI) % turn) + turn) % turn) - Math.PI;
    this.flight = { elapsed: 0, duration: this.reduced ? 0 : duration, arc, out };
    this.dirty = true;
  }

  private absorbUser() {
    this.pose.az += this.user.az;
    this.pose.el += this.user.el;
    this.pose.dist *= this.user.zoom;
    this.user = { az: 0, el: 0, zoom: 1 };
    this.userGoal = { az: 0, el: 0, zoom: 1 };
  }

  private retarget() {
    const flying = this.flight.elapsed < this.flight.duration;
    this.to = this.hotspotPose(this.poseFor(this.mode));
    if (!flying) this.pose = { ...this.to };
    this.dirty = true;
  }

  setMode(mode: StageMode) {
    const same =
      mode.kind === this.mode.kind && (mode.kind !== "world" || mode.id === (this.mode as { id?: string }).id);
    if (same) return;
    const hop = mode.kind === "world" && this.mode.kind === "world";
    this.mode = mode;
    setStage({ hoverWorld: null, hoverHotspot: null, openHotspot: null });
    this.absorbUser();
    this.to = this.poseFor(mode);
    this.fly(hop ? 2.1 : 1.8, hop ? 9 : 0);
    this.applyScaleGoals(false);
    this.canvas.style.touchAction = mode.kind === "map" ? "none" : "pan-y";
  }

  private find(id: string) {
    return this.placed.find((p) => p.id === id);
  }

  /** Worlds that would stand between the camera and its subject shrink away. */
  private applyScaleGoals(instant: boolean) {
    const goal = this.poseFor(this.mode);
    const target = new THREE.Vector3(goal.tx, goal.ty, goal.tz);
    const cam = this.positionOf(goal, new THREE.Vector3());
    const line = new THREE.Line3(cam, target);
    const near = new THREE.Vector3();
    this.placed.forEach((p, i) => {
      let show = true;
      if (this.mode.kind === "arrival") show = p.id === "core";
      else if (this.mode.kind === "world" && p.id !== this.mode.id) {
        line.closestPointToPoint(p.home, true, near);
        show = near.distanceTo(p.home) > 5.2;
      }
      p.scaleGoal = show ? 1 : 0;
      p.delay = show && p.scale < 0.02 && this.mode.kind === "map" ? i * 0.09 : 0;
      if (instant) p.scale = p.scaleGoal;
    });
  }

  private positionOf(p: Pose, out: THREE.Vector3) {
    const c = Math.cos(p.el);
    return out.set(
      p.tx + p.dist * Math.sin(p.az) * c,
      p.ty + p.dist * Math.sin(p.el),
      p.tz + p.dist * Math.cos(p.az) * c,
    );
  }

  /* ── Input ────────────────────────────────────────────────────────── */

  private bind() {
    const c = this.canvas;
    const on = <K extends keyof HTMLElementEventMap>(
      type: K,
      fn: (e: HTMLElementEventMap[K]) => void,
      opts?: AddEventListenerOptions,
    ) => {
      c.addEventListener(type, fn, opts);
      this.cleanups.push(() => c.removeEventListener(type, fn, opts));
    };
    c.style.touchAction = this.mode.kind === "map" ? "none" : "pan-y";

    on("pointerdown", (e) => {
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.pressed = { x: e.clientX, y: e.clientY, moved: this.pointers.size > 1 };
      this.pinch = this.pinchDistance();
      this.cursor = { x: e.clientX, y: e.clientY };
      c.setPointerCapture(e.pointerId);
    });
    on("pointermove", (e) => {
      this.cursor = { x: e.clientX, y: e.clientY };
      this.dirty = true;
      const prev = this.pointers.get(e.pointerId);
      if (!prev || !this.pressed) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (Math.hypot(e.clientX - this.pressed.x, e.clientY - this.pressed.y) > DRAG_THRESHOLD) {
        this.pressed.moved = true;
      }
      if (this.pointers.size > 1) {
        const d = this.pinchDistance();
        if (this.pinch > 0 && d > 0) this.zoomBy(this.pinch / d);
        this.pinch = d;
      } else if (this.pressed.moved) {
        this.turnBy(-dx * 0.0045, dy * 0.003);
      }
    });
    const end = (e: PointerEvent) => {
      const press = this.pressed;
      this.pointers.delete(e.pointerId);
      if (this.pointers.size === 0) this.pressed = null;
      if (e.type === "pointerup" && press && !press.moved) this.click(e.clientX, e.clientY);
      if (e.pointerType !== "mouse") this.clearCursor();
    };
    on("pointerup", end);
    on("pointercancel", end);
    on("pointerleave", () => this.clearCursor());
    on(
      "wheel",
      (e) => {
        if (this.mode.kind !== "map") return;
        e.preventDefault();
        this.zoomBy(Math.exp(clamp(e.deltaY, -120, 120) * 0.0014));
      },
      { passive: false },
    );
    const lost = (e: Event) => {
      e.preventDefault();
      setStage({ status: "unavailable" });
    };
    c.addEventListener("webglcontextlost", lost);
    this.cleanups.push(() => c.removeEventListener("webglcontextlost", lost));

    const resize = () => {
      this.measure();
      this.placed.forEach((p) => {
        if (p.id === "core") return;
        p.home.copy(this.homeOf(p.id));
        p.world.group.position.copy(p.home);
      });
      this.retarget();
      this.applyScaleGoals(false);
    };
    window.addEventListener("resize", resize);
    const visibility = () => this.wake();
    document.addEventListener("visibilitychange", visibility);
    this.cleanups.push(
      () => window.removeEventListener("resize", resize),
      () => document.removeEventListener("visibilitychange", visibility),
      onStageCommand((cmd) => {
        if (cmd === "zoom-in") this.zoomBy(0.8);
        else if (cmd === "zoom-out") this.zoomBy(1.25);
        else if (cmd === "turn-left") this.turnBy(-0.35, 0);
        else if (cmd === "turn-right") this.turnBy(0.35, 0);
        else this.userGoal = { az: 0, el: 0, zoom: 1 };
        this.dirty = true;
      }),
    );
    let open = getStage().openHotspot;
    this.cleanups.push(
      subscribeStage(() => {
        this.dirty = true;
        const next = getStage().openHotspot;
        if (next === open) return;
        open = next;
        if (this.mode.kind !== "world") return;
        this.absorbUser();
        this.to = this.hotspotPose(this.poseFor(this.mode));
        this.fly(0.95);
      }),
    );
  }

  private pinchDistance() {
    const [a, b] = [...this.pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }

  private turnBy(az: number, el: number) {
    const swing = this.mode.kind === "map" ? (this.portrait ? 0.7 : Infinity) : 0.9;
    this.userGoal.az = clamp(this.userGoal.az + az, -swing, swing);
    this.userGoal.el = clamp(this.to.el + this.userGoal.el + el, 0.12, 1.2) - this.to.el;
    this.dirty = true;
  }

  private zoomBy(k: number) {
    this.userGoal.zoom = clamp(this.userGoal.zoom * k, 0.4, 1.35);
    this.dirty = true;
  }

  private clearCursor() {
    this.cursor = null;
    this.setHover(null);
  }

  private cast(x: number, y: number) {
    this.ndc.set((x / this.w) * 2 - 1, -(y / this.h) * 2 + 1);
    this.ray.setFromCamera(this.ndc, this.camera);
  }

  private pick(x: number, y: number): string | null {
    this.cast(x, y);
    if (this.mode.kind === "map") {
      let best: string | null = null;
      let bestD = Infinity;
      for (const p of this.placed) {
        if (p.id === "core" || p.scale < 0.5) continue;
        this.sphere.set(this.v.copy(p.home).setY(p.home.y + 0.3), 3);
        if (!this.ray.ray.intersectsSphere(this.sphere)) continue;
        const d = p.home.distanceTo(this.ray.ray.origin);
        if (d < bestD) {
          bestD = d;
          best = p.id;
        }
      }
      return best;
    }
    if (this.mode.kind !== "world") return null;
    const spots = this.find(this.mode.id)?.world.hotspots ?? [];
    let best: string | null = null;
    let bestD = Infinity;
    for (const s of spots) {
      const hit = this.ray.intersectObject(s.object, true)[0];
      if (hit && hit.distance < bestD) {
        bestD = hit.distance;
        best = s.id;
      }
    }
    return best;
  }

  private setHover(id: string | null) {
    this.canvas.style.cursor = id ? "pointer" : this.mode.kind === "arrival" ? "" : "grab";
    if (this.mode.kind === "map") setStage({ hoverWorld: id as LocationId | null });
    else setStage({ hoverHotspot: id });
  }

  private click(x: number, y: number) {
    const id = this.pick(x, y);
    if (!id) return;
    if (this.mode.kind === "map") this.onPickWorld(id as LocationId);
    else setStage({ openHotspot: getStage().openHotspot === id ? null : id });
  }

  /* ── Loop ─────────────────────────────────────────────────────────── */

  private measure() {
    this.w = this.canvas.clientWidth || window.innerWidth;
    this.h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h;
    this.dirty = true;
  }

  setActive(active: boolean) {
    this.active = active;
    this.wake();
  }

  private wake() {
    cancelAnimationFrame(this.raf);
    if (this.disposed || !this.active || document.hidden) return;
    this.last = 0;
    this.dirty = true;
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.frame);
    const raw = this.last ? (now - this.last) / 1000 : 0.016;
    this.last = now;
    const dt = Math.min(raw, 0.05);
    const moving = !getStage().paused;
    if (moving) {
      this.t += dt;
      this.dirty = true;
    }
    const settling = this.step(dt);
    if (!this.dirty && !settling) return;
    this.dirty = false;

    if (moving) {
      this.env.update(this.t, dt);
      for (const p of this.placed) if (p.scale > 0.01) p.world.update(this.t, dt);
    }
    this.aim();
    if (this.cursor && !this.pressed?.moved) this.setHover(this.pick(this.cursor.x, this.cursor.y));
    this.renderer.render(this.scene, this.camera);
    this.moveLabels();
    this.watchSpeed(raw);
  };

  /** Advances camera flight and easing. Returns true while anything is still moving. */
  private step(dt: number): boolean {
    let busy = false;
    const f = this.flight;
    if (f.elapsed < f.duration) {
      f.elapsed = Math.min(f.duration, f.elapsed + dt);
      const k = f.out ? easeOut(f.elapsed / f.duration) : ease(f.elapsed / f.duration);
      for (const key of Object.keys(this.pose) as (keyof Pose)[]) {
        this.pose[key] = lerp(this.from[key], this.to[key], k);
      }
      this.pose.dist += Math.sin(Math.PI * k) * f.arc;
      busy = true;
    } else {
      Object.assign(this.pose, this.to);
    }

    const k = this.reduced ? 1 : 1 - Math.exp(-dt * 9);
    for (const key of ["az", "el", "zoom"] as const) {
      const d = this.userGoal[key] - this.user[key];
      if (Math.abs(d) < 0.0004) this.user[key] = this.userGoal[key];
      else {
        this.user[key] += d * k;
        busy = true;
      }
    }

    for (const p of this.placed) {
      if (p.delay > 0) {
        p.delay -= dt;
        busy = true;
        continue;
      }
      const d = p.scaleGoal - p.scale;
      if (Math.abs(d) < 0.002) p.scale = p.scaleGoal;
      else {
        p.scale += d * (this.reduced ? 1 : 1 - Math.exp(-dt * 5));
        busy = true;
      }
      p.world.group.visible = p.scale > 0.01;
      p.world.group.scale.setScalar(Math.max(p.scale, 0.001));
    }

    if (this.mode.kind === "world") {
      const world = this.find(this.mode.id)?.world;
      const s = getStage();
      world?.hotspots.forEach((h) => {
        const goal = h.id === s.openHotspot || h.id === s.hoverHotspot ? 1 : 0;
        const cur = this.glow.get(h.id) ?? 0;
        if (Math.abs(goal - cur) < 0.004 && cur === goal) return;
        const next = Math.abs(goal - cur) < 0.004 ? goal : cur + (goal - cur) * (1 - Math.exp(-dt * 10));
        this.glow.set(h.id, next);
        world.setHotspotGlow?.(h.id, next);
        busy = true;
      });
    }
    return busy;
  }

  private aim() {
    const drift = this.mode.kind === "world" ? 0.05 : 0.09;
    const p: Pose = {
      ...this.pose,
      az: this.pose.az + this.user.az + Math.sin(this.t * 0.11) * drift,
      el: this.pose.el + this.user.el,
      dist: this.pose.dist * this.user.zoom,
    };
    this.positionOf(p, this.camera.position);
    this.camera.lookAt(p.tx, p.ty, p.tz);
    this.camera.setViewOffset(this.w, this.h, -p.ox * this.w, -p.oy * this.h, this.w, this.h);
    this.camera.updateMatrixWorld();
  }

  private moveLabels() {
    if (this.mode.kind === "map") {
      for (const p of this.placed) {
        const el = worldLabels.get(p.id);
        if (!el) continue;
        // Just below the rim that faces the camera, whatever the angle.
        const az = this.pose.az + this.user.az;
        this.v
          .set(p.home.x + Math.sin(az) * 2.6, p.home.y - 1.6, p.home.z + Math.cos(az) * 2.6)
          .project(this.camera);
        this.put(el, p.scale);
      }
    }
    const el = this.hotspotLabel;
    if (!el || this.mode.kind !== "world") return;
    const id = getStage().hoverHotspot;
    const spot = this.find(this.mode.id)?.world.hotspots.find((h) => h.id === id);
    if (!spot) return;
    spot.anchor.getWorldPosition(this.v).project(this.camera);
    this.put(el, 1);
  }

  private put(el: HTMLElement, opacity: number) {
    const x = ((this.v.x + 1) / 2) * this.w;
    const y = ((1 - this.v.y) / 2) * this.h;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    el.style.opacity = opacity.toFixed(2);
  }

  /** Drops resolution once if the device cannot keep up. */
  private watchSpeed(raw: number) {
    if (this.dpr <= 1 || getStage().status !== "ready" || raw > 0.2) return;
    this.slowFrames = raw > 0.03 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 2);
    if (this.slowFrames < 50) return;
    this.slowFrames = 0;
    this.dpr = Math.max(1, this.dpr - 0.4);
    this.measure();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.cleanups.forEach((fn) => fn());
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      mats.forEach((x) => x.dispose());
    });
    this.renderer.dispose();
  }
}
