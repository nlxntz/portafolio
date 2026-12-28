import * as THREE from 'three';
import { animateBlocks } from './shader';
import { Screens } from './screens';
import { BLOCKS, GRID_H, GRID_W, R, SCENES, buildSceneData } from './shapes';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const { clamp, lerp, smoothstep } = THREE.MathUtils;

interface Pose {
  p: THREE.Vector3;
  t: THREE.Vector3;
  bg: string;
  night?: number;
}
/** Camera, target and background of each scene. */
const POSES = (
  [
    { p: V(7.5, 6.2, 17), t: V(0, 0.2, 0), bg: '#063b40' },
    { p: V(8, 3.4, 17), t: V(0, 0.5, 0), bg: '#d3dfda' },
    { p: V(-9, 5.2, 17), t: V(0, 1.2, 0), bg: '#0c6266' },
    { p: V(7, 4.6, 17), t: V(0, -0.2, 0), bg: '#f0b32c' },
    { p: V(-6.5, 2.2, 17.5), t: V(0.2, 0, 0), bg: '#07484d' },
    { p: V(0, 0, 17), t: V(0, 0, 0), bg: '#d92645' },
    { p: V(5.5, 5.6, 15.5), t: V(0, -0.7, 0), bg: '#04252b', night: 1 }
  ] as Pose[]
).map(pose => ({ ...pose, night: pose.night ?? 0, bgColor: new THREE.Color(pose.bg) }));
const QR_SCENE = 5,
  LAST_SCENE = SCENES - 1;

/** Sections with their own background that cover the canvas; the navbar matches them. */
const COVERS: [selector: string, background: string, ink: string][] = [
  ['#menu', '#d92645', '#ffffff'],
  ['#proyectos', '#e3ebe7', '#062a2e'],
  ['#ayuda', '#f6b92f', '#062a2e']
];
const PC_LIGHTS = ['#5d86ff', '#a6f01e', '#ff5512', '#22d8d0'];

const LABELS: [text: string, scene: number, x: number, y: number, z: number][] = [
  ['Angular', 0, -5.4, 3.3, 0],
  ['API CodeIgniter 4', 0, 0, 3.1, 0],
  ['MySQL', 0, 4.6, 3.2, 0],
  ['Docker', 0, 0, -1.7, 2.6],
  ['216 horas', 3, -4.3, -3.2, 1],
  ['1.116 horas en total', 3, 0, 3.6, 0],
  ['RUT único', 4, -3.2, 2.7, 0.6]
];

const REQUEST_STEPS: [at: number, text: string, label: number][] = [
  [0, 'Angular envía GET /api/projects', 0],
  [1.1, 'La API valida la petición', 1],
  [2.2, 'MySQL busca los proyectos', 2],
  [3.3, 'La API arma la respuesta', 1],
  [4.3, '200 OK. Angular muestra los datos', 0]
];

const LIGHT_INK = '#e3ebe7',
  DARK_INK = '#062a2e';
/** WCAG relative luminance; three.js colors are already linear. */
const luminance = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
const LIGHT = luminance(new THREE.Color(LIGHT_INK)),
  DARK = luminance(new THREE.Color(DARK_INK));
/** Text color with the best contrast on `background`, also halfway between two scenes. */
function readableInk(background: THREE.Color): string {
  const l = luminance(background);
  return (LIGHT + 0.05) / (l + 0.05) >= (l + 0.05) / (DARK + 0.05) ? LIGHT_INK : DARK_INK;
}

export interface WorldOptions {
  canvas: HTMLCanvasElement;
  labels: HTMLElement;
  onLog(text: string): void;
  onRequestEnd(): void;
  /** The browser took the GPU away and did not give it back. */
  onLost(): void;
}

/** The 3D journey: scroll moves the blocks from one scene to the next. */
export class World {
  private readonly calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  private readonly events = new AbortController();
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
  private readonly background = new THREE.Color(POSES[0].bg);
  private readonly fog = new THREE.Fog(POSES[0].bg, 20, 46);
  private readonly hemisphere = new THREE.HemisphereLight('#ffffff', '#3a6a6c', 1.9);
  private readonly sun = new THREE.DirectionalLight('#fff4e2', 2.7);
  private readonly pcLight = new THREE.PointLight(PC_LIGHTS[0], 0, 9, 1.6);
  private readonly monitorLight = new THREE.PointLight('#bfe9ff', 0, 9, 1.7);
  private readonly deskLight = new THREE.PointLight('#fff1dd', 0, 24, 1.2);
  private readonly screens = new Screens();
  private readonly uniforms;
  private readonly blocks: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.MeshStandardMaterial>;
  private readonly labels: HTMLElement[];
  private readonly spots = LABELS.map(([, , x, y, z]) => V(x, y, z));
  private readonly sections = [...document.querySelectorAll<HTMLElement>('[data-k]')];
  private readonly covers = COVERS.map(([selector, bg, ink]) => ({ el: document.querySelector<HTMLElement>(selector), bg, ink }));
  private readonly skip = document.querySelector<HTMLElement>('#skip');
  private readonly resizeObserver = new ResizeObserver(() => this.resize());

  private ranges: [start: number, end: number][] = [];
  private width = 1;
  private height = 1;
  private raf = 0;
  private lastTime = 0;
  private clock = 0;
  private progress = 0;
  private requestStart = -1;
  private frames = 0;
  private frameTime = 0;
  private lowQuality = false;
  private contextLost = false;
  private lostTimer = 0;
  private requestText = '';
  private labelWidths: number[] = [];

  private readonly pointer = { x: 0, y: 0, active: false, easeX: 0, easeY: 0 };
  private readonly pointerNdc = new THREE.Vector2();
  private readonly raycaster = new THREE.Raycaster();
  private readonly plane = new THREE.Plane();
  private readonly hit = V(0, 99, 0);
  private readonly tmp = V(0, 0, 0);
  private readonly target = V(0, 0, 0);
  private readonly pcGoal = new THREE.Color(PC_LIGHTS[0]);

  constructor(private readonly options: WorldOptions) {
    this.renderer = new THREE.WebGLRenderer({ canvas: options.canvas, antialias: true, powerPreference: 'high-performance' });
    if (!this.renderer.capabilities.isWebGL2) throw new Error('WebGL2 no disponible');

    const { positions, colors } = buildSceneData();
    const texture = (data: Float32Array) => {
      const t = new THREE.DataTexture(data, GRID_W, GRID_H * SCENES, THREE.RGBAFormat, THREE.FloatType);
      t.needsUpdate = true;
      return t;
    };
    this.uniforms = {
      tP: { value: texture(positions) },
      tC: { value: texture(colors) },
      tS: { value: this.screens.texture },
      uRgb: { value: new THREE.Color(PC_LIGHTS[0]) },
      uA: { value: 0 },
      uB: { value: 1 },
      uM: { value: 0 },
      uT: { value: 0 },
      uPulse: { value: -9 },
      uMouse: { value: V(0, 99, 0) }
    };
    this.blocks = this.createBlocks();
    this.setupLights();
    this.scene.background = this.background;
    this.scene.fog = this.fog;
    this.screens.draw(4);

    this.labels = LABELS.map(([text]) => {
      const el = document.createElement('div');
      el.className = 'tag';
      el.textContent = text;
      options.labels.append(el);
      return el;
    });
  }

  start(): void {
    const { signal } = this.events;
    addEventListener('resize', () => this.resize(), { signal });
    addEventListener(
      'pointermove',
      e => {
        if (e.pointerType === 'touch') return;
        this.pointer.x = (e.clientX / this.width) * 2 - 1;
        this.pointer.y = 1 - (e.clientY / this.height) * 2;
        this.pointer.active = true;
      },
      { signal }
    );
    document.documentElement.addEventListener('pointerleave', () => (this.pointer.active = false), { signal });
    // three.js rebuilds its own state once the context comes back; until then there is nothing to draw on.
    this.options.canvas.addEventListener(
      'webglcontextlost',
      () => {
        this.contextLost = true;
        this.lostTimer = window.setTimeout(() => this.options.onLost(), 5000);
      },
      { signal }
    );
    this.options.canvas.addEventListener(
      'webglcontextrestored',
      () => {
        this.contextLost = false;
        clearTimeout(this.lostTimer);
      },
      { signal }
    );
    // Web fonts change the label widths.
    void document.fonts?.ready.then(() => this.measureLabels());
    this.resizeObserver.observe(document.body);
    this.resize();
    this.progress = this.scrollProgress();
    this.raf = requestAnimationFrame(this.frame);
  }

  sendRequest(): void {
    this.requestStart = this.clock;
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.lostTimer);
    this.events.abort();
    this.resizeObserver.disconnect();
    this.labels.forEach(el => el.remove());
    this.blocks.geometry.dispose();
    this.blocks.material.dispose();
    this.blocks.customDepthMaterial?.dispose();
    [this.uniforms.tP, this.uniforms.tC, this.uniforms.tS].forEach(u => u.value.dispose());
    this.renderer.dispose();
  }

  /** Read once, not on every frame: offsetWidth forces a layout. */
  private measureLabels(): void {
    this.labelWidths = this.labels.map(el => el.offsetWidth);
  }

  private get small(): boolean {
    return innerWidth <= 760;
  }

  private createBlocks() {
    const geometry = new THREE.InstancedBufferGeometry();
    const cube = new THREE.BoxGeometry(1, 1, 1);
    geometry.setIndex(cube.index);
    geometry.setAttribute('position', cube.attributes['position']);
    geometry.setAttribute('normal', cube.attributes['normal']);
    geometry.instanceCount = BLOCKS;
    geometry.setAttribute(
      'aId',
      new THREE.InstancedBufferAttribute(
        Float32Array.from({ length: BLOCKS }, (_, i) => i),
        1
      )
    );
    geometry.setAttribute('aRnd', new THREE.InstancedBufferAttribute(Float32Array.from({ length: BLOCKS * 3 }, R), 3));

    const mesh = new THREE.Mesh(
      geometry,
      animateBlocks(new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0.04 }), this.uniforms, true)
    );
    mesh.customDepthMaterial = animateBlocks(
      new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }),
      this.uniforms,
      false
    );
    mesh.frustumCulled = false; // the shader moves the blocks
    this.scene.add(mesh);
    return mesh;
  }

  private setupLights(): void {
    const shadows = !this.small;
    this.renderer.shadowMap.enabled = shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.blocks.castShadow = this.blocks.receiveShadow = shadows;
    const { sun } = this;
    sun.position.set(6, 13, 9);
    sun.castShadow = shadows;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.normalBias = 0.06;
    sun.shadow.bias = -0.0006;
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
    this.pcLight.position.set(3.1, -0.2, -1.2);
    this.monitorLight.position.set(-1.6, 0.6, 0.6);
    this.deskLight.position.set(5, 6, 9);
    this.scene.add(this.hemisphere, sun, this.pcLight, this.monitorLight, this.deskLight);
  }

  private resize(): void {
    const w = (this.width = innerWidth),
      h = (this.height = innerHeight);
    this.renderer.setPixelRatio(this.lowQuality ? 1 : Math.min(devicePixelRatio, this.small ? 1.5 : 1.75));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Leaves room for the text: below the figure on phones, to its left on wider screens.
    if (this.small) this.camera.setViewOffset(w, h, 0, h * 0.2, w, h);
    else this.camera.setViewOffset(w, h, -w * 0.2, 0, w, h);
    this.measureLabels();
    this.ranges = this.sections.map(el => {
      const box = el.getBoundingClientRect();
      return [box.top + scrollY, box.bottom + scrollY - h];
    });
  }

  /** Scene index as a decimal: 1.5 is halfway between the second and the third. */
  private scrollProgress(): number {
    for (let i = 0; i < this.ranges.length; i++) {
      const [start, end] = this.ranges[i];
      if (scrollY < start) {
        if (!i) return 0;
        const from = this.ranges[i - 1][1];
        return i - 1 + clamp((scrollY - from) / (start - from || 1), 0, 1);
      }
      if (scrollY <= end) return i;
    }
    return LAST_SCENE;
  }

  private readonly frame = (time: number): void => {
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.05, (time - this.lastTime) / 1000);
    this.lastTime = time;
    this.clock += dt;
    this.checkSpeed(dt);
    if (!this.calm) this.uniforms.uT.value += dt;

    const goal = this.scrollProgress();
    // After a jump (menu, anchors) skip the scenes in between.
    const gap = goal - this.progress;
    if (Math.abs(gap) > 1) this.progress = goal - Math.sign(gap) * 0.4;
    this.progress += (goal - this.progress) * (this.calm ? 1 : 1 - Math.exp(-dt * 7));
    if (Math.abs(goal - this.progress) < 0.0005) this.progress = goal;
    const from = Math.min(LAST_SCENE - 1, Math.floor(this.progress));
    const part = this.progress - from;
    const mix = this.calm ? Math.round(part) : smoothstep(part, 0.12, 0.88);
    this.uniforms.uA.value = from;
    this.uniforms.uB.value = from + 1;
    this.uniforms.uM.value = mix;

    this.updateColors(from, mix);
    if (this.contextLost || this.isCovered()) return; // nothing to see: save GPU and battery
    this.updateCamera(from, mix);
    this.updatePointer(this.progress > LAST_SCENE - 0.5);
    this.updateLights(lerp(POSES[from].night, POSES[from + 1].night, mix));
    this.updateLabels(this.updateRequest());
    this.renderer.render(this.scene, this.camera);
  };

  /** Drops shadows and resolution if the device cannot keep up. */
  private checkSpeed(dt: number): void {
    if (this.lowQuality || this.clock < 1) return;
    this.frameTime += dt;
    if (++this.frames < 60) return;
    if (this.frameTime / 60 > 0.03) {
      this.lowQuality = true;
      this.renderer.shadowMap.enabled = this.sun.castShadow = false;
      this.blocks.material.needsUpdate = true;
      this.resize();
    }
    this.frames = this.frameTime = 0;
  }

  private updateColors(from: number, mix: number): void {
    const a = POSES[from],
      b = POSES[from + 1];
    this.background.lerpColors(a.bgColor, b.bgColor, smoothstep(mix, 0.3, 0.7));
    this.fog.color.copy(this.background);

    const cover = this.covers.find(({ el }) => {
      const box = el?.getBoundingClientRect();
      return box && box.top < 34 && box.bottom > 34;
    });
    const { style } = document.body;
    style.setProperty('--ink', cover?.ink ?? readableInk(this.background));
    style.setProperty('--sky', cover?.bg ?? '#' + this.background.getHexString());

    const tourEnd = this.covers[0].el?.getBoundingClientRect().top ?? 0;
    this.skip?.classList.toggle('off', tourEnd < this.height * 0.6);
  }

  private isCovered(): boolean {
    const last = this.covers[this.covers.length - 1].el,
      demo = this.covers[0].el;
    if (!demo || !last) return false;
    // The demo, the projects and the services follow each other without gaps.
    return demo.getBoundingClientRect().top <= 0 && last.getBoundingClientRect().bottom >= this.height;
  }

  private updateCamera(from: number, mix: number): void {
    const { pointer, tmp, target, camera } = this;
    const a = POSES[from],
      b = POSES[from + 1];
    pointer.easeX += ((pointer.active ? pointer.x : 0) - pointer.easeX) * 0.06;
    pointer.easeY += ((pointer.active ? pointer.y : 0) - pointer.easeY) * 0.06;
    target.lerpVectors(a.t, b.t, mix);
    tmp.lerpVectors(a.p, b.p, mix).sub(target);
    if (!this.calm) {
      const sway = Math.abs(this.progress - QR_SCENE) < 0.5 ? 0.35 : 1; // keeps the QR readable
      tmp.applyAxisAngle(camera.up, (pointer.easeX * 0.28 + Math.sin(this.clock * 0.25) * 0.05) * sway);
      tmp.y -= pointer.easeY * 1.4 * sway;
    }
    const fit = this.small
      ? Math.max(1, 1.02 / camera.aspect + 0.55)
      : Math.max(1.2, (this.width < 1200 ? 2.5 : 2.15) / camera.aspect);
    camera.position.copy(target).addScaledVector(tmp, fit);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    this.fog.near = 20 * fit;
    this.fog.far = 44 * fit;
  }

  /** Blocks move away from the pointer, and the river ripples under it. */
  private updatePointer(overRiver: boolean): void {
    const { hit, plane, pointer, raycaster, tmp } = this;
    const mouse = this.uniforms.uMouse.value;
    hit.set(0, 99, 0);
    if (pointer.active && !this.calm) {
      raycaster.setFromCamera(this.pointerNdc.set(pointer.x, pointer.y), this.camera);
      if (overRiver) plane.setFromNormalAndCoplanarPoint(tmp.set(0, 1, 0), V(0, -4.1, 0));
      else plane.setFromNormalAndCoplanarPoint(this.camera.getWorldDirection(tmp), this.target);
      if (!raycaster.ray.intersectPlane(plane, hit)) hit.set(0, 99, 0);
    }
    mouse.lerp(hit, mouse.y > 50 || hit.y > 50 ? 1 : 0.15);
  }

  private updateLights(night: number): void {
    this.sun.intensity = 2.7 - 1.75 * night;
    this.hemisphere.intensity = 1.9 - 1.25 * night;
    this.pcGoal.set(PC_LIGHTS[Math.floor(this.clock / 8) % PC_LIGHTS.length]);
    this.uniforms.uRgb.value.lerp(this.pcGoal, 0.08);
    this.pcLight.color.copy(this.uniforms.uRgb.value);
    this.pcLight.intensity = night * 14;
    this.monitorLight.intensity = night * 12;
    this.deskLight.intensity = night * 26;
    if (night > 0.05 && !this.calm) this.screens.draw(this.clock);
  }

  /** Moves the pulse of a simulated request; returns the label it is passing by. */
  private updateRequest(): number {
    if (this.requestStart < 0) return -1;
    const t = this.clock - this.requestStart;
    if (t > 5.6) {
      this.requestStart = -1;
      this.requestText = '';
      this.uniforms.uPulse.value = -9;
      this.options.onRequestEnd();
      return -1;
    }
    const [, text, label] = REQUEST_STEPS.filter(([at]) => t >= at).at(-1)!;
    if (text !== this.requestText) this.options.onLog((this.requestText = text));
    this.uniforms.uPulse.value = t < 2.6 ? (t / 2.6) * 1.05 : 1.05 - ((t - 2.6) / 2) * 1.1;
    return label;
  }

  private updateLabels(active: number): void {
    this.labels.forEach((el, i) => {
      const width = this.labelWidths[i];
      const spot = this.tmp.copy(this.spots[i]).project(this.camera);
      const x = clamp(((spot.x + 1) / 2) * this.width - width / 2, 8, this.width - width - 8);
      el.style.transform = `translate(${x}px,${((1 - spot.y) / 2) * this.height}px)`;
      el.style.opacity = Math.abs(this.progress - LABELS[i][1]) < 0.1 ? '1' : '0';
      el.classList.toggle('on', i === active);
    });
  }
}
