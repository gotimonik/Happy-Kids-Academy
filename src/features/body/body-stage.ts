import {
  AmbientLight,
  BufferAttribute,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  type WebGLProgramParametersWithUniforms,
} from "three";
import { BODY_PARTS, type BodyLayer, type BodyPart } from "@/lib/body/parts";
import { loadBodyModel, type BodyModel } from "./body-model";

/** The model stands from about -5.9 (feet) to 9.3 (hair). */
const MIDDLE = new Vector3(0, 1.75, 0);
const HALF_HEIGHT = 8.7;
const HALF_WIDTH = 5.4;
const FOV = 24;
const MAX_ZOOM = 6;
const TAP_SLOP = 9;
const GLOW = new Color("#FFC21A");
/** Around a fingertip, nearest first, so small parts like the nose are easy to hit. */
const FINGERTIP = [0, 7, 14].flatMap((radius) =>
  radius === 0
    ? [[0, 0] as const]
    : Array.from({ length: 6 }, (_, i) => [Math.cos((i * Math.PI) / 3) * radius, Math.sin((i * Math.PI) / 3) * radius] as const),
);

interface LayerView {
  readonly group: Group;
  readonly model: BodyModel;
  readonly meshes: readonly Mesh[];
  /** Outside only: the colors before anything glows. */
  readonly plain?: readonly Float32Array[];
}

interface Spot {
  readonly center: Vector3;
  readonly size: number;
}

const smooth = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/**
 * The 3D body: drawing it, turning and zooming it with a finger, and working
 * out which part was touched. Plain three.js with no React, so it can run at
 * full speed; `BodyCanvas` puts it on the page.
 */
export class BodyStage {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 1, 200);
  private readonly body = new Group();
  private readonly raycaster = new Raycaster();
  private readonly layers = new Map<BodyLayer, LayerView>();
  private readonly loading = new Map<BodyLayer, Promise<LayerView>>();
  private readonly ghost = new Group();
  private readonly wave = { value: 0 };
  private readonly clock = { value: 0 };
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private readonly still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  private readonly resizer: ResizeObserver;

  private layer: BodyLayer = "outside";
  private selected: string | null = null;
  private hint: string | null = null;
  private frame = 0;
  private closed = false;
  private last = 0;
  private distance = 40;

  // Where things are now, and where they are gliding to.
  private yaw = 0;
  private yawTo = 0;
  private zoom = 1;
  private zoomTo = 1;
  private readonly look = MIDDLE.clone();
  private readonly lookTo = MIDDLE.clone();
  private spin = 0;

  private press: { x: number; y: number; time: number; moved: boolean } | null = null;
  private pinch = 0;
  private waveFrom = -1;
  private jumpFrom = -1;
  private selectedAt = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    /** The part touched, and everything else a fingertip there would cover. */
    private readonly onTouch: (id: string | null, near: ReadonlySet<string>) => void,
  ) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const sun = new DirectionalLight("#FFF6E4", 2.1);
    sun.position.set(6, 12, 16);
    const fill = new DirectionalLight("#CFE0FF", 0.9);
    fill.position.set(-10, 3, 8);
    const rim = new DirectionalLight("#BFD4FF", 1.5);
    rim.position.set(0, 6, -14);
    this.scene.add(new HemisphereLight("#FFFFFF", "#9FB4DA", 1.35), new AmbientLight("#FFFFFF", 0.25), sun, fill, rim, this.body);
    this.body.add(this.ghost);

    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(canvas.parentElement ?? canvas);
    this.resize();

    canvas.addEventListener("pointerdown", this.down);
    canvas.addEventListener("pointermove", this.move);
    canvas.addEventListener("pointerup", this.up);
    canvas.addEventListener("pointercancel", this.cancel);
    canvas.addEventListener("wheel", this.wheel, { passive: false });
    this.frame = requestAnimationFrame(this.tick);
  }

  destroy() {
    this.closed = true;
    cancelAnimationFrame(this.frame);
    this.resizer.disconnect();
    const { canvas } = this;
    canvas.removeEventListener("pointerdown", this.down);
    canvas.removeEventListener("pointermove", this.move);
    canvas.removeEventListener("pointerup", this.up);
    canvas.removeEventListener("pointercancel", this.cancel);
    canvas.removeEventListener("wheel", this.wheel);
    this.scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.geometry.dispose();
      for (const material of [object.material].flat()) material.dispose();
    });
    this.renderer.dispose();
  }

  // ---- What the page asks for ----

  /** Shows a layer, loading it the first time. */
  async show(layer: BodyLayer) {
    this.layer = layer;
    this.select(null);
    const view = await this.load(layer);
    // The muscles wrap around the bones, so those come along.
    if (layer === "muscles") await this.load("bones");
    if (layer !== "outside") await this.load("outside");
    if (this.closed || this.layer !== layer) return;
    for (const [name, other] of this.layers) other.group.visible = other === view || (layer === "muscles" && name === "bones");
    this.ghost.visible = layer === "bones" || layer === "inside";
    this.select(null);
  }

  /** Fetches a layer early, so switching to it is instant. */
  preload(layer: BodyLayer) {
    return this.load(layer);
  }

  /** Makes a part glow and brings it close. `null` goes back to the whole body. */
  select(id: string | null, { near }: { near?: Vector3 } = {}) {
    this.selected = id;
    this.hint = null;
    this.selectedAt = performance.now();
    this.restyle();
    if (!id) return this.reset();
    const spot = this.spotOf(id, near);
    const part = this.partOf(id);
    if (!spot || !part) return;
    this.turnTo(part, spot.center.x);
    this.lookTo.copy(spot.center);
    this.zoomTo = Math.min(4.2, Math.max(1.15, (HALF_HEIGHT * 0.5) / spot.size));
  }

  /** A gentle glow on the answer, for a child who is stuck. Doesn't move the camera's zoom. */
  showHint(id: string | null) {
    this.hint = id;
    this.selectedAt = performance.now();
    this.restyle();
    const part = id && this.partOf(id);
    const spot = id && this.spotOf(id);
    if (part && spot) this.turnTo(part, spot.center.x);
  }

  reset() {
    this.zoomTo = 1;
    this.lookTo.copy(MIDDLE);
    const turns = Math.round(this.yawTo / (Math.PI * 2));
    this.yawTo = turns * Math.PI * 2;
  }

  /** Half a turn, for children who haven't found out they can drag. */
  turnAround() {
    this.yawTo = (Math.round(this.yawTo / Math.PI) + 1) * Math.PI;
  }

  hello() {
    if (!this.still) this.waveFrom = performance.now();
  }

  jump() {
    if (!this.still) this.jumpFrom = performance.now();
  }

  /** Which parts are under a fingertip, nearest its middle first. */
  private partsAt(clientX: number, clientY: number) {
    return FINGERTIP.flatMap(([dx, dy]) => this.cast(clientX + dx, clientY + dy) ?? []);
  }

  // ---- Building the layers ----

  private load(layer: BodyLayer): Promise<LayerView> {
    let promise = this.loading.get(layer);
    if (!promise) {
      promise = loadBodyModel(layer).then((model) => this.build(layer, model));
      // A failed download may be tried again.
      promise.catch(() => this.loading.delete(layer));
      this.loading.set(layer, promise);
    }
    return promise;
  }

  private build(layer: BodyLayer, model: BodyModel): LayerView {
    const group = new Group();
    group.visible = layer === this.layer;
    const meshes = model.shapes.map((shape) => {
      const part = BODY_PARTS[layer].find((entry) => entry.id === shape.id);
      const glossy = layer === "inside" || shape.id.startsWith("eye");
      const material = new MeshStandardMaterial({
        color: layer === "outside" ? "#FFFFFF" : (part?.color ?? "#F6EBD3"),
        vertexColors: true,
        roughness: glossy ? 0.34 : layer === "muscles" ? 0.5 : 0.72,
        side: DoubleSide,
      });
      if (layer === "outside") this.addWaving(shape.geometry, material);
      const mesh = new Mesh(shape.geometry, material);
      mesh.name = shape.id;
      group.add(mesh);
      return mesh;
    });
    if (!this.closed) this.body.add(group);

    if (layer === "outside") this.buildGhost(meshes);
    const view: LayerView = {
      group,
      model,
      meshes,
      plain: layer === "outside" ? meshes.map((mesh) => (mesh.geometry.getAttribute("color").array as Float32Array).slice()) : undefined,
    };
    this.layers.set(layer, view);
    return view;
  }

  /** A glassy outline of the person around the bones and organs, so children see where things are. */
  private buildGhost(meshes: readonly Mesh[]) {
    const glass = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec3 vNormal2; varying vec3 vView;
        void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vNormal2 = normalize(normalMatrix * normal); vView = normalize(-p.xyz); gl_Position = projectionMatrix * p; }`,
      fragmentShader: `varying vec3 vNormal2; varying vec3 vView;
        void main() { float edge = 1.0 - abs(dot(normalize(vNormal2), normalize(vView))); gl_FragColor = vec4(mix(vec3(0.62, 0.80, 1.0), vec3(0.30, 0.50, 0.92), edge), 0.07 + 0.55 * pow(edge, 2.6)); }`,
    });
    // Drawn first into the depth buffer only, so just the nearest surface of the glass shows.
    // Counted as see-through so it waits until the faded parts inside are drawn.
    const depth = new MeshStandardMaterial({ colorWrite: false, transparent: true });
    for (const mesh of meshes) {
      if (!["skin", "shirt", "shorts"].includes(mesh.name)) continue;
      const front = new Mesh(mesh.geometry, depth);
      front.renderOrder = 20;
      const skin = new Mesh(mesh.geometry, glass);
      skin.renderOrder = 21;
      this.ghost.add(front, skin);
    }
  }

  /** Lets the graphics card swing the left arm, for waving hello. */
  private addWaving(geometry: Mesh["geometry"], material: MeshStandardMaterial) {
    const position = geometry.getAttribute("position");
    const arm = new Float32Array(position.count * 2);
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      if (y <= 5.9 - 2.2 * x || y >= 5.95) continue;
      arm[i * 2] = smooth(1.3, 2.15, x);
      arm[i * 2 + 1] = smooth(2.95, 3.5, x);
    }
    geometry.setAttribute("arm", new BufferAttribute(arm, 2));

    material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
      shader.uniforms.uWave = this.wave;
      shader.uniforms.uTime = this.clock;
      const turn = `vec2 turn(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }`;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\nattribute vec2 arm; uniform float uWave; uniform float uTime;\n${turn}`)
        .replace(
          "#include <beginnormal_vertex>",
          `#include <beginnormal_vertex>
          float upper = arm.x * uWave * 1.15; float lower = arm.y * uWave * (0.75 + 0.38 * sin(uTime * 9.0));
          objectNormal.xy = turn(turn(objectNormal.xy, lower), upper);`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          transformed.xy = turn(transformed.xy - vec2(3.13, 3.49), lower) + vec2(3.13, 3.49);
          transformed.xy = turn(transformed.xy - vec2(1.68, 5.2), upper) + vec2(1.68, 5.2);`,
        );
    };
  }

  // ---- Finding things ----

  private partOf(id: string): BodyPart | undefined {
    return BODY_PARTS[this.layer].find((part) => part.id === id);
  }

  /** The middle and size of a part. For a pair, like ears, just one of them. */
  private spotOf(id: string, near?: Vector3): Spot | null {
    const view = this.layers.get(this.layer);
    if (!view) return null;
    const label = view.model.labels.indexOf(id);
    const points: Vector3[] = [];
    view.model.shapes.forEach((shape) => {
      if (shape.partOf ? label < 0 : shape.id !== id) return;
      const position = shape.geometry.getAttribute("position");
      for (let i = 0; i < position.count; i++) {
        if (shape.partOf && shape.partOf[i] !== label) continue;
        points.push(new Vector3().fromBufferAttribute(position, i));
      }
    });
    if (points.length === 0) return null;
    // A pair has nothing in the middle of the body.
    const pair = !points.some((point) => Math.abs(point.x) < 0.045);
    const side = near ? Math.sign(near.x) || 1 : 1;
    const own = pair ? points.filter((point) => point.x * side > 0) : points;
    const low = new Vector3(Infinity, Infinity, Infinity);
    const high = low.clone().negate();
    for (const point of own) {
      low.min(point);
      high.max(point);
    }
    return { center: low.clone().add(high).multiplyScalar(0.5), size: high.distanceTo(low) / 2 };
  }

  private cast(clientX: number, clientY: number): { id: string; point: Vector3 } | null {
    const view = this.layers.get(this.layer);
    if (!view) return null;
    const box = this.canvas.getBoundingClientRect();
    const at = new Vector2(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2);
    this.raycaster.setFromCamera(at, this.camera);
    const hits = this.raycaster.intersectObjects(view.meshes as Mesh[], false);
    // The glowing part wins: the faded ones in front of it look like glass.
    const hit = hits.find(({ object }) => object.name === this.selected) ?? hits[0];
    if (!hit) return null;
    const point = this.body.worldToLocal(hit.point.clone());
    const mesh = hit.object as Mesh;
    const shape = view.model.shapes[view.meshes.indexOf(mesh)];
    if (!shape?.partOf || !hit.face) return { id: mesh.name, point };
    // The corner nearest the finger decides.
    const position = mesh.geometry.getAttribute("position");
    const corner = [hit.face.a, hit.face.b, hit.face.c]
      .map((index) => ({ index, away: new Vector3().fromBufferAttribute(position, index).distanceTo(point) }))
      .sort((a, b) => a.away - b.away)[0];
    const id = view.model.labels[shape.partOf[corner?.index ?? 0] ?? -1];
    return id ? { id, point } : null;
  }

  private turnTo(part: BodyPart, x: number) {
    const side = part.from === "side" ? (x >= 0 ? 1.2 : -1.2) : 0;
    const wanted = part.from === "back" ? Math.PI : -side;
    // The short way round.
    const away = Math.atan2(Math.sin(wanted - this.yawTo), Math.cos(wanted - this.yawTo));
    this.yawTo += away;
    this.spin = 0;
  }

  // ---- How parts look ----

  private restyle() {
    const view = this.layers.get(this.layer);
    if (!view) return;
    const bright = this.selected ?? this.hint;
    if (view.plain) return this.glowOutside(view, bright, 0);
    view.meshes.forEach((mesh) => {
      const material = mesh.material as MeshStandardMaterial;
      const chosen = mesh.name === bright;
      const faded = this.selected !== null && !chosen;
      material.transparent = faded;
      material.opacity = faded ? (this.layer === "muscles" ? 0.55 : 0.28) : 1;
      material.emissive.copy(chosen ? GLOW : new Color(0));
      material.emissiveIntensity = 0;
      material.needsUpdate = true;
      mesh.renderOrder = faded ? 5 : 0;
      mesh.position.set(0, 0, 0);
      mesh.scale.setScalar(1);
    });
  }

  private glowOutside(view: LayerView, id: string | null, amount: number) {
    const label = id ? view.model.labels.indexOf(id) : -1;
    view.model.shapes.forEach((shape, index) => {
      const attribute = shape.geometry.getAttribute("color") as BufferAttribute;
      const now = attribute.array as Float32Array;
      const plain = view.plain?.[index];
      if (!plain || !shape.partOf) return;
      for (let i = 0; i < shape.partOf.length; i++) {
        const mix = shape.partOf[i] === label ? amount : 0;
        now[i * 3] = (plain[i * 3] ?? 0) * (1 - mix) + GLOW.r * mix;
        now[i * 3 + 1] = (plain[i * 3 + 1] ?? 0) * (1 - mix) + GLOW.g * mix;
        now[i * 3 + 2] = (plain[i * 3 + 2] ?? 0) * (1 - mix) + GLOW.b * mix;
      }
      attribute.needsUpdate = true;
    });
  }

  private animateParts(now: number) {
    const view = this.layers.get(this.layer);
    if (!view) return;
    const seconds = (now - this.selectedAt) / 1000;
    const bright = this.selected ?? this.hint;
    const pulse = this.still ? 0.7 : 0.5 + 0.5 * Math.cos(seconds * 4.5);
    if (view.plain) {
      if (bright) this.glowOutside(view, bright, 0.35 + 0.4 * pulse);
      return;
    }
    const toCamera = this.body.worldToLocal(this.camera.position.clone()).sub(this.look).normalize();
    for (const mesh of view.meshes) {
      const material = mesh.material as MeshStandardMaterial;
      const sphere = mesh.geometry.boundingSphere;
      if (!sphere) continue;
      let size = 1;
      if (mesh.name === bright) material.emissiveIntensity = 0.12 + 0.3 * pulse;
      // The heart beats twice and rests; the lungs fill and empty.
      if (!this.still && mesh.name === "heart") {
        const beat = (now / 1000) % 0.9;
        size += 0.08 * Math.exp(-((beat - 0.12) ** 2) / 0.003) + 0.05 * Math.exp(-((beat - 0.34) ** 2) / 0.003);
      }
      if (!this.still && mesh.name === "lungs") size += 0.025 * Math.sin((now / 1000) * 1.7);
      mesh.scale.setScalar(size);
      mesh.position.copy(sphere.center).multiplyScalar(1 - size);
      // The chosen part floats out towards the child.
      if (mesh.name === this.selected && this.layer !== "muscles") {
        mesh.position.addScaledVector(toCamera, 0.9 * smooth(0, 0.45, seconds));
      }
    }
  }

  // ---- Fingers and mouse ----

  private readonly down = (event: PointerEvent) => {
    this.canvas.setPointerCapture(event.pointerId);
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    this.spin = 0;
    if (this.pointers.size === 1) {
      this.press = { x: event.clientX, y: event.clientY, time: performance.now(), moved: false };
    } else {
      if (this.press) this.press.moved = true;
      this.pinch = this.fingerGap();
    }
  };

  private readonly move = (event: PointerEvent) => {
    const before = this.pointers.get(event.pointerId);
    if (!before) return;
    const dx = event.clientX - before.x;
    const dy = event.clientY - before.y;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (this.pointers.size > 1) {
      const gap = this.fingerGap();
      if (this.pinch > 0) this.zoomBy(gap / this.pinch);
      this.pinch = gap;
      return;
    }
    if (this.press && Math.hypot(event.clientX - this.press.x, event.clientY - this.press.y) > TAP_SLOP) this.press.moved = true;
    if (!this.press?.moved) return;
    this.yawTo += dx * 0.011;
    this.yaw = this.yawTo;
    this.spin = dx * 0.011;
    this.lookTo.y += (dy * this.unitsPerPixel()) / this.zoom;
    this.keepInView();
  };

  private readonly up = (event: PointerEvent) => {
    this.pointers.delete(event.pointerId);
    this.pinch = 0;
    const { press } = this;
    if (this.pointers.size > 0) return;
    this.press = null;
    if (!press || press.moved || performance.now() - press.time > 900) return;
    const ids = this.partsAt(event.clientX, event.clientY).map(({ id }) => id);
    this.onTouch(ids[0] ?? null, new Set(ids));
  };

  private readonly cancel = (event: PointerEvent) => {
    this.pointers.delete(event.pointerId);
    this.press = null;
    this.pinch = 0;
  };

  private readonly wheel = (event: WheelEvent) => {
    event.preventDefault();
    this.zoomBy(Math.exp(-event.deltaY * 0.0016));
  };

  private fingerGap() {
    const [a, b] = [...this.pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }

  zoomBy(times: number) {
    this.zoomTo = Math.min(MAX_ZOOM, Math.max(1, this.zoomTo * times));
    this.keepInView();
  }

  private keepInView() {
    const room = HALF_HEIGHT * (1 - 1 / Math.max(1, this.zoomTo)) + 0.01;
    this.lookTo.y = Math.min(MIDDLE.y + room, Math.max(MIDDLE.y - room, this.lookTo.y));
    if (this.zoomTo < 1.2) {
      this.lookTo.x = 0;
      this.lookTo.z = 0;
    }
  }

  // ---- Drawing ----

  private unitsPerPixel() {
    return (2 * this.distance * Math.tan((FOV * Math.PI) / 360)) / Math.max(1, this.canvas.clientHeight);
  }

  private resize() {
    const box = (this.canvas.parentElement ?? this.canvas).getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return;
    this.renderer.setSize(box.width, box.height, false);
    this.camera.aspect = box.width / box.height;
    const half = Math.tan((FOV * Math.PI) / 360);
    this.distance = Math.max(HALF_HEIGHT / half, HALF_WIDTH / (half * this.camera.aspect)) + 2;
    this.camera.updateProjectionMatrix();
  }

  private readonly tick = (now: number) => {
    if (this.closed) return;
    this.frame = requestAnimationFrame(this.tick);
    const step = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const glide = this.still ? 1 : 1 - Math.exp(-step * 7);

    // A flick keeps turning for a moment.
    if (this.pointers.size === 0 && Math.abs(this.spin) > 0.0005) {
      this.yawTo += this.spin;
      this.spin *= Math.exp(-step * 4);
    }
    this.yaw += (this.yawTo - this.yaw) * glide;
    this.zoom += (this.zoomTo - this.zoom) * glide;
    this.look.lerp(this.lookTo, glide);

    const sway = this.still || this.pointers.size > 0 ? 0 : Math.sin(now / 1900) * (this.selected ? 0.16 : 0.07);
    this.body.rotation.y = this.yaw + sway;
    this.body.position.y = 0;
    this.body.scale.setScalar(1);

    if (this.jumpFrom > 0) {
      const t = (now - this.jumpFrom) / 1000;
      if (t > 1.1) this.jumpFrom = -1;
      else {
        this.body.position.y = Math.abs(Math.sin((t / 1.1) * Math.PI * 2)) * 0.55 * (1 - t / 1.4);
      }
    }
    this.clock.value = now / 1000;
    if (this.waveFrom > 0) {
      const t = (now - this.waveFrom) / 1000;
      this.wave.value = smooth(0, 0.45, t) * (1 - smooth(2, 2.5, t));
      if (t > 2.5) this.waveFrom = -1;
    } else this.wave.value = 0;

    // The camera stays in front; the body turns. So follow the part round as it goes.
    const at = this.look.clone().applyAxisAngle(new Vector3(0, 1, 0), this.body.rotation.y);
    const front = this.zoom > 1.15 ? at : new Vector3(0, this.look.y, 0);
    this.camera.position.set(front.x, front.y, front.z + this.distance / this.zoom);
    this.camera.lookAt(front);
    this.body.updateMatrixWorld();
    this.camera.updateMatrixWorld();
    this.animateParts(now);
    this.renderer.render(this.scene, this.camera);
  };
}
