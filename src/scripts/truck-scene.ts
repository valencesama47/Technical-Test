import {
  BoxGeometry,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  WebGLRenderer,
} from 'three';

const COLORS = {
  ink: 0x101b2d,
  accent: 0xc2490a,
  paper: 0xf5f3ee,
  ground: 0x1b2a42,
  road: 0x2a3a55,
  tyre: 0x0b1320,
} as const;

const ROAD_SPEED = 7;
const WHEEL_RADIUS = 0.45;
const DASH_SPACING = 4;
const DASH_COUNT = 14;
const DASH_SPAN = DASH_SPACING * DASH_COUNT;
// Long frames (tab switch, slow device) would otherwise make the road jump.
const MAX_DELTA_S = 0.05;

const material = (color: number): MeshLambertMaterial => new MeshLambertMaterial({ color, flatShading: true });

function box(width: number, height: number, depth: number, color: number, x: number, y: number, z = 0): Mesh {
  const mesh = new Mesh(new BoxGeometry(width, height, depth), material(color));
  mesh.position.set(x, y, z);
  return mesh;
}

function buildTruck(): { truck: Group; wheels: Mesh[] } {
  const truck = new Group();
  truck.add(
    box(5.8, 0.3, 1.5, COLORS.ink, 0, 0.6),
    box(4.2, 2.1, 1.9, COLORS.paper, -0.8, 1.8),
    box(1.5, 1.6, 1.8, COLORS.accent, 2.1, 1.55),
    box(0.06, 0.65, 1.5, COLORS.ink, 2.86, 1.85),
    box(0.3, 0.3, 1.9, COLORS.ink, 2.8, 0.75),
  );

  const wheelGeometry = new CylinderGeometry(WHEEL_RADIUS, WHEEL_RADIUS, 0.35, 14);
  wheelGeometry.rotateX(Math.PI / 2);
  const wheelMaterial = material(COLORS.tyre);
  const wheels: Mesh[] = [];
  for (const x of [-2.3, -1.3, 2.1]) {
    for (const z of [-0.85, 0.85]) {
      const wheel = new Mesh(wheelGeometry, wheelMaterial);
      wheel.position.set(x, WHEEL_RADIUS, z);
      wheels.push(wheel);
      truck.add(wheel);
    }
  }
  return { truck, wheels };
}

function buildRoad(scene: Scene): Mesh[] {
  const ground = new Mesh(new PlaneGeometry(120, 60), material(COLORS.ground));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.01;
  const road = new Mesh(new PlaneGeometry(120, 7), material(COLORS.road));
  road.rotation.x = -Math.PI / 2;
  road.position.z = 1.8;
  scene.add(ground, road);

  const dashGeometry = new BoxGeometry(1.8, 0.02, 0.16);
  const dashMaterial = material(COLORS.paper);
  const dashes: Mesh[] = [];
  for (let i = 0; i < DASH_COUNT; i += 1) {
    const dash = new Mesh(dashGeometry, dashMaterial);
    dash.position.set(i * DASH_SPACING - DASH_SPAN / 2, 0.01, 2.4);
    dashes.push(dash);
    scene.add(dash);
  }
  return dashes;
}

function startScene(container: HTMLElement, renderer: WebGLRenderer): void {
  const scene = new Scene();
  scene.add(new HemisphereLight(0xffffff, COLORS.ink, 1.6));
  const sun = new DirectionalLight(0xffffff, 1.8);
  sun.position.set(4, 8, 6);
  scene.add(sun);

  const { truck, wheels } = buildTruck();
  scene.add(truck);
  const dashes = buildRoad(scene);

  const camera = new PerspectiveCamera(38, 4 / 3, 0.1, 100);
  let elapsed = 0;

  const resize = (): void => {
    const { clientWidth, clientHeight } = container;
    if (clientWidth === 0 || clientHeight === 0) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  };

  const update = (delta: number): void => {
    elapsed += delta;
    const travel = ROAD_SPEED * delta;
    for (const wheel of wheels) wheel.rotation.z -= travel / WHEEL_RADIUS;
    for (const dash of dashes) {
      dash.position.x -= travel;
      if (dash.position.x < -DASH_SPAN / 2) dash.position.x += DASH_SPAN;
    }
    truck.position.y = Math.sin(elapsed * 11) * 0.015;
    camera.position.set(6.5 + Math.sin(elapsed * 0.35) * 1.2, 3.2 + Math.sin(elapsed * 0.25) * 0.3, 9);
    camera.lookAt(0.2, 1.1, 0.4);
    renderer.render(scene, camera);
  };

  let lastTime = 0;
  let running = false;
  let inView = true;
  const tick = (time: number): void => {
    update(Math.min((time - lastTime) / 1000, MAX_DELTA_S));
    lastTime = time;
  };
  const syncLoop = (): void => {
    const shouldRun = inView && !document.hidden;
    if (shouldRun === running) return;
    running = shouldRun;
    lastTime = performance.now();
    renderer.setAnimationLoop(shouldRun ? tick : null);
  };

  resize();
  update(0);

  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'absolute inset-0 size-full';
  container.append(canvas);
  container.querySelector<HTMLElement>('[data-truck-fallback]')?.setAttribute('hidden', '');

  new ResizeObserver(resize).observe(container);
  new IntersectionObserver(([entry]) => {
    inView = entry?.isIntersecting ?? false;
    syncLoop();
  }).observe(container);
  document.addEventListener('visibilitychange', syncLoop);
  syncLoop();
}

// Split in two tasks so renderer creation and scene build do not form one long main-thread task.
export function mountTruckScene(container: HTMLElement): void {
  const renderer = new WebGLRenderer({
    antialias: window.devicePixelRatio < 2,
    alpha: true,
    powerPreference: 'low-power',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  requestAnimationFrame(() => {
    // Runs outside the loader's promise chain, so failures must be reported here; the static image stays.
    try {
      startScene(container, renderer);
    } catch (error) {
      console.error('Truck scene failed to start', error);
      renderer.dispose();
    }
  });
}
