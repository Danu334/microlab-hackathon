// Scroll-driven 3D scene: brand cube -> bursts -> ESP32 board -> exploded view with labels.
const htmlEl = document.documentElement;
const fail = e => {
  console.warn('3D scene disabled:', e);
  document.getElementById('stage3d')?.remove();
  htmlEl.classList.remove('has-3d', 'reduce-3d', 'lenis');
  htmlEl.classList.add('no-3d');
};

let THREE, RoomEnvironment, RoundedBoxGeometry, Lenis;
try {
  let a, b, c, d;
  [a, b, c, d] = await Promise.all([
    import('./vendor/three.module.min.js'),
    import('./vendor/addons/RoomEnvironment.js'),
    import('./vendor/addons/RoundedBoxGeometry.js'),
    matchMedia('(prefers-reduced-motion: reduce)').matches ? null : import('./vendor/lenis.js'),
  ]);
  THREE = a; RoomEnvironment = b.RoomEnvironment; RoundedBoxGeometry = c.RoundedBoxGeometry; Lenis = d && d.default;
} catch (e) { fail(e); }

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- helpers (from prototype) ---------- */
const RED = '#E8473F';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeInOutCubic = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const RB = (w, h, d, r = 0.05, s = 3) => new RoundedBoxGeometry(w, h, d, s, r);
const C = (rt, rb, h, s = 28) => new THREE.CylinderGeometry(rt, rb, h, s);

function mesh(geo, mat, pos, parent, rot) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.receiveShadow = true;
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  if (parent) parent.add(m);
  return m;
}

// Build context: root group + parts registry. part() returns a Group placed at its assembled position.
function ctx() {
  const root = new THREE.Group();
  const parts = [];
  const part = (pos, offset, label, spin) => {
    const g = new THREE.Group();
    g.position.set(...pos);
    root.add(g);
    parts.push({ mesh: g, offset: new THREE.Vector3(...offset), label, spin });
    return g;
  };
  return { root, parts, part };
}

const GOLD = () => std('#d4a73a', { metalness: 1, roughness: 0.3 });
const SILVER = () => std('#c9ccd0', { metalness: 1, roughness: 0.3 });

function buildDevBoard() {
  const { root, parts, part } = ctx();
  const gold = GOLD(), dark = std('#0d0d0e', { roughness: 0.8 });

  const board = part([0, 1, 0], [0, 0, 0]);
  mesh(B(5.2, 0.1, 2.8), std('#10161d', { roughness: 0.45 }), [0, 0, 0], board);
  for (const [x, z] of [[-2.4, -1.2], [-2.4, 1.2], [2.4, -1.2], [2.4, 1.2]]) // mounting holes (copper rings)
    mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 20), gold, [x, 0.052, z], board, [Math.PI / 2, 0, 0]);
  mesh(B(0.35, 0.07, 0.35), dark, [-1.75, 0.08, 0], board); // USB-UART bridge
  mesh(B(0.2, 0.08, 0.3), dark, [-1.75, 0.08, 0.9], board); // regulator
  mesh(B(0.12, 0.05, 0.08), std('#444'), [-1.3, 0.07, 0.15], board);
  const smd = std('#2a2622');
  [[-0.9, -0.9], [-0.7, -0.9], [-0.5, -0.9], [-0.9, 0.9], [-0.7, 0.9], [-0.15, 0.4], [-0.15, -0.4], [-1.45, -0.3], [-1.45, 0.45], [0.05, -0.9], [0.05, 0.9], [-1.0, 0.0]]
    .forEach(([x, z], i) => mesh(B(0.12, 0.045, 0.07), i % 3 === 0 ? std('#6b5a3a', { metalness: 0.4 }) : smd, [x, 0.07, z], board, [0, i % 2 ? Math.PI / 2 : 0, 0]));
  mesh(B(0.2, 0.1, 0.14), std('#5a0d0a', { emissive: '#ff2a1f', emissiveIntensity: 2.6 }), [-0.55, 0.075, 0], board); // power LED

  // Module (below shield)
  const mod = part([1.4, 1.08, 0], [0, 0.9, 0], { text: 'ESP32-WROOM', at: [0.65, 0.05, 0.7] });
  mesh(B(2.0, 0.06, 1.5), std('#1c1c1e', { roughness: 0.5 }), [0, 0, 0], mod);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) mesh(B(0.1, 0.02, 0.05), gold, [-0.85 + i * 0.23, 0.0, s * 0.75], mod);
  for (let i = 0; i < 6; i++) { // zigzag PCB antenna
    mesh(B(0.04, 0.02, 0.9), gold, [0.4 + i * 0.1, 0.035, 0], mod);
    if (i < 5) mesh(B(0.1, 0.02, 0.04), gold, [0.45 + i * 0.1, 0.035, i % 2 ? -0.45 : 0.45], mod);
  }

  // Shield can
  const shield = part([1.05, 1.2, 0], [0, 1.9, 0], { text: 'Shield', at: [0, 0.1, 0] });
  mesh(B(1.3, 0.16, 1.2), SILVER(), [0, 0, 0], shield);
  mesh(B(0.8, 0.006, 0.35), std('#8b8e92', { metalness: 1, roughness: 0.5 }), [0, 0.083, 0], shield);

  // GPIO headers
  const head = part([0, 1.18, 0], [0, -0.55, 0], { text: 'GPIO headers', at: [-1.3, 0.35, 1.2] });
  const pinG = B(0.06, 0.9, 0.06), pinM = gold;
  for (const z of [-1.2, 1.2]) {
    mesh(B(4.6, 0.26, 0.25), dark, [0, 0, z], head);
    const inst = new THREE.InstancedMesh(pinG, pinM, 19);
    inst.castShadow = true;
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < 19; i++) { m4.setPosition(-2.16 + i * 0.24, 0, z); inst.setMatrixAt(i, m4); }
    head.add(inst);
  }

  // USB-C
  const usb = part([-2.45, 1.22, 0], [-1.4, 0, 0], { text: 'USB-C', at: [-0.2, 0.25, 0] });
  mesh(RB(0.9, 0.34, 0.78, 0.12), SILVER(), [0, 0, 0], usb);
  mesh(RB(0.04, 0.14, 0.5, 0.04), dark, [-0.44, 0, 0], usb);
  mesh(B(0.3, 0.04, 0.3), std('#3a3a3c'), [0.6, -0.15, 0], usb);

  // Buttons
  const btn = part([-1.1, 1.05, 0], [0, 0.75, 0], { text: 'BOOT/EN', at: [0, 0.3, 0.6] });
  [[-0.6, '#e8e8e8'], [0.6, RED]].forEach(([z, c]) => {
    mesh(B(0.4, 0.16, 0.4), std('#222224'), [0, 0.08, z], btn);
    mesh(C(0.13, 0.13, 0.12, 20), std(c, { roughness: 0.5 }), [0, 0.21, z], btn);
    for (const sz of [-1, 1]) mesh(B(0.45, 0.02, 0.05), SILVER(), [0, 0.02, z + sz * 0.15], btn);
  });

  return { group: root, parts, cam: { pos: [5.5, 5, 8.5], target: [-0.6, 1.5, 0], shadowR: 3.6 } };
}

function buildCube() {
  const { root, parts } = ctx();
  const redM = std(RED, { roughness: 0.38, metalness: 0.05 });
  const darkM = std('#232323', { roughness: 0.4, metalness: 0.5 });
  const geo = RB(0.86, 0.86, 0.86, 0.08, 3);
  const darkSet = new Set(['-1,1,1', '1,0,-1', '0,-1,1', '1,1,0']);
  const labels = { '1,0,0': { text: 'Sense', at: [0.45, 0, 0] }, '0,1,0': { text: 'Connect', at: [0, 0.45, 0] }, '0,0,1': { text: 'Create', at: [0, 0, 0.45] } };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
  const CY = 2.7;
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    if (!x && !y && !z) continue;
    const key = `${x},${y},${z}`;
    const m = mesh(geo, darkSet.has(key) ? darkM : redM, [x, CY + y, z], root);
    parts.push({ mesh: m, offset: new THREE.Vector3(x * 2.0, y * 1.2, z * 2.0),
      spin: new THREE.Vector3(rnd() * 1.6, rnd() * 1.6, rnd() * 1.6), label: labels[key] });
  }
  // glowing core
  const core = new THREE.Group(); core.position.set(0, CY, 0); root.add(core);
  parts.push({ mesh: core, offset: new THREE.Vector3(0, 0, 0), label: { text: 'micro lab', at: [0, 0.55, 0] } });
  const coreM = std('#5a1410', { emissive: '#ff5a4d', emissiveIntensity: 2.2, roughness: 0.3 });
  mesh(new THREE.SphereGeometry(0.3, 32, 24), coreM, [0, 0, 0], core);
  mesh(B(0.62, 0.07, 0.62), std('#101010', { roughness: 0.4, metalness: 0.6 }), [0, 0, 0], core);
  mesh(new THREE.TorusGeometry(0.44, 0.02, 8, 48), std('#fff', { emissive: '#ffb0a8', emissiveIntensity: 1.5 }), [0, 0, 0], core, [Math.PI / 2, 0, 0]);
  const g = document.createElement('canvas'); g.width = g.height = 128;
  const gx = g.getContext('2d'), gr = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,110,95,.9)'); gr.addColorStop(1, 'rgba(255,110,95,0)');
  gx.fillStyle = gr; gx.fillRect(0, 0, 128, 128);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(g), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  halo.scale.set(1.8, 1.8, 1); core.add(halo);
  return { group: root, parts, cam: { pos: [7.5, 5.5, 9.5], target: [0, 2.7, 0], shadowR: 3.2 },
    tick: t => { coreM.emissiveIntensity = 2 + 0.6 * Math.sin(t * 0.002); halo.material.opacity = 0.75 + 0.25 * Math.sin(t * 0.002); } };
}

/* ---------- scene ---------- */
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a));
// phase ranges over scroll progress p (0 = page top, 1 = bottom of #board at viewport bottom)
const PH = { burst: [0.12, 0.36], assemble: [0.2, 0.4], explode: [0.45, 0.7], exit: [0.88, 1] };
const LABEL_FROM = 0.55; // explode fraction after which labels show

function init() {
  const stage = document.getElementById('stage3d');
  const canvas = stage.querySelector('canvas');
  const layer = stage.querySelector('.labels');
  const hero = document.getElementById('top');
  const board = document.getElementById('board');
  if (!stage || !hero || !board) throw new Error('missing elements');
  const mobile = () => innerWidth < 900;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.autoClear = false; // frame() clears once, then draws the 3D scene and/or the cards pass
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.7;

  const cube = buildCube(), dev = buildDevBoard();
  const spinner = new THREE.Group(); // spins the cube around its centre
  spinner.position.set(0, 1.8, 0);
  cube.group.position.y = -2.7; // cube centre (CY 2.7) at spinner origin
  spinner.add(cube.group);
  scene.add(spinner);
  const devWrap = new THREE.Group();
  devWrap.add(dev.group);
  scene.add(devWrap);

  const key = new THREE.DirectionalLight(0xffffff, 1.7);
  key.position.set(5, 10, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
  key.shadow.radius = 4; key.shadow.bias = -0.0005;
  scene.add(key);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.45 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.002; ground.receiveShadow = true; scene.add(ground);
  const dc = document.createElement('canvas'); dc.width = dc.height = 128;
  const dx = dc.getContext('2d'), dg = dx.createRadialGradient(64, 64, 0, 64, 64, 64);
  dg.addColorStop(0, 'rgba(0,0,0,.65)'); dg.addColorStop(1, 'rgba(0,0,0,0)');
  dx.fillStyle = dg; dx.fillRect(0, 0, 128, 128);
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 7.4),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(dc), transparent: true, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.002; scene.add(disc);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const target = new THREE.Vector3(-0.3, 1.5, 0);
  const dir = new THREE.Vector3(5.5, 4.2, 9).normalize();

  // parts
  for (const p of cube.parts) p.base = p.mesh.position.clone();
  const cubeParts = cube.parts.filter(p => p.mesh.children.length || p.spin);
  const halo = cube.parts.find(p => p.label && p.label.text === 'micro lab').mesh.children.find(c => c.isSprite);
  for (const p of dev.parts) {
    p.base = p.mesh.position.clone();
    p.scatter = p.offset.lengthSq() > 0 ? p.offset.clone().multiplyScalar(2.5) : new THREE.Vector3(0, -2.2, 0);
    if (p.label) {
      const el = document.createElement('div');
      el.className = 'lbl';
      el.innerHTML = '<b></b><i></i><span></span>';
      el.querySelector('span').textContent = p.label.text;
      layer.appendChild(el);
      p.el = el; p.at = new THREE.Vector3(...p.label.at);
    }
  }
  const tmp = new THREE.Vector3();
  let W = 1, H = 1;

  // "about" cards: a brand cube flies in per card, flattens into it, then the text fades in.
  const cards = [...document.querySelectorAll('#about .card')];
  const ui = { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(30, 1, 1, 10000), items: [] };
  ui.scene.environment = scene.environment;
  ui.scene.environmentIntensity = 0.8;
  const uiKey = new THREE.DirectionalLight(0xffffff, 1.6);
  uiKey.position.set(0.5, 0.9, 1);
  ui.scene.add(uiKey);
  const CARD = new THREE.Color('#1c1c1c');
  const CARD_HOT = new THREE.Color('#2a1817'); // middle card keeps a red tint
  const cardGeo = RB(1, 1, 1, 0.05, 3);
  let seedC = 11; const rndC = () => (seedC = (seedC * 16807) % 2147483647) / 2147483647 - 0.5;
  cards.forEach((el, i) => {
    const dark = i !== 1; // red cube in the middle, dark ones on the sides
    const mat = std(dark ? '#232323' : RED, { roughness: 0.38, metalness: dark ? 0.5 : 0.05, transparent: true });
    const m = new THREE.Mesh(cardGeo, mat);
    m.visible = false;
    ui.scene.add(m);
    ui.items.push({ el, m, mat, from: mat.color.clone(), to: dark ? CARD : CARD_HOT, metal: mat.metalness, last: -1,
      spin: new THREE.Vector3(2 + rndC(), 2.5 + rndC(), 1 + rndC()) });
  });

  // "program" timeline: a GPIO pin header flies in per step and lands where the line used to be.
  const PITCH = 13, MAXPINS = 80;
  const hdrBar = B(1, 11, 11), hdrPin = B(3, 1, 3);
  const hdrDark = std('#0d0d0e', { roughness: 0.8 }), hdrGold = GOLD();
  const steps = [...document.querySelectorAll('#program .timeline li')].map((el, i) => {
    const outer = new THREE.Group(), orient = new THREE.Group(), tilt = new THREE.Group();
    outer.add(orient); orient.add(tilt);
    const bar = new THREE.Mesh(hdrBar, hdrDark);
    const pins = new THREE.InstancedMesh(hdrPin, hdrGold, MAXPINS);
    pins.count = 0;
    tilt.add(bar, pins);
    outer.visible = false;
    ui.scene.add(outer);
    return { el, dot: el.querySelector('.dot'), outer, orient, tilt, bar, pins, len: -1, last: -1,
      spin: new THREE.Vector3(3 + rndC(), 1.5 + rndC(), 0.6 + rndC()) };
  });
  const oneCol = matchMedia('(max-width: 900px)');
  function layHeader(it, len) {
    if (Math.abs(len - it.len) < 0.5) return;
    it.len = len;
    it.bar.scale.x = len;
    const n = Math.min(MAXPINS, Math.max(2, Math.floor(len / PITCH)));
    const x0 = -((n - 1) * PITCH) / 2, m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { // short pin on top, longer leg below (like a soldered header)
      m4.makeScale(1, 34, 1).setPosition(x0 + i * PITCH, -3, 0);
      it.pins.setMatrixAt(i, m4);
    }
    it.pins.count = n;
    it.pins.instanceMatrix.needsUpdate = true;
  }
  function progPass(vh) {
    let any = false;
    const vertical = oneCol.matches; // mobile: the timeline is a single column with a line on the left
    steps.forEach((it, i) => {
      const r = it.el.getBoundingClientRect(), d = it.dot.getBoundingClientRect();
      const t = clamp((vh - r.top) / (vh * 0.45) - (vertical ? 0 : i * 0.14));
      if (t !== it.last) { it.last = t; it.el.style.setProperty('--ct', seg(t, 0.72, 1).toFixed(3)); }
      const on = t > 0 && r.bottom > -60 && r.top < vh + 60;
      it.outer.visible = on;
      if (!on) return;
      any = true;
      const len = vertical ? r.height : r.width;
      layHeader(it, len);
      const ex = vertical ? d.left + d.width / 2 : r.left + r.width / 2;
      const ey = vertical ? r.top + r.height / 2 : d.top + d.height / 2;
      const fly = easeInOutCubic(seg(t, 0, 0.85));
      const sx = W + len * 0.6, sy = ey - vh * 0.35; // come in from the right, above the landing spot
      it.outer.position.set(lerp(sx, ex, fly), -lerp(sy, ey, fly), Math.sin(fly * Math.PI) * 260);
      const rs = (1 - fly) * 2.2;
      it.outer.rotation.set(it.spin.x * rs, it.spin.y * rs, it.spin.z * rs);
      it.orient.rotation.z = vertical ? -Math.PI / 2 : 0;
      it.tilt.rotation.x = 0.45; // show a bit of the top face at rest
    });
    return any;
  }

  // Returns true when a cube is on screen and the cards pass must be rendered.
  function aboutPass(vh) {
    if (!ui.items.length) return false;
    let any = false;
    const top0 = ui.items[0].el.getBoundingClientRect().top;
    ui.items.forEach((it, i) => {
      const r = it.el.getBoundingClientRect();
      const sameRow = Math.abs(r.top - top0) < 4; // desktop row: stagger left to right
      const t = clamp((vh - r.top) / (vh * 0.5) - (sameRow ? i * 0.16 : 0));
      if (t !== it.last) {
        it.last = t;
        it.el.style.setProperty('--ca', seg(t, 0.84, 1).toFixed(3));
        it.el.style.setProperty('--ct', seg(t, 0.78, 1).toFixed(3));
      }
      const on = t > 0 && t < 1 && r.bottom > -100 && r.top < vh + 100;
      it.m.visible = on;
      if (!on) return;
      any = true;
      const S = Math.min(110, r.width * 0.32);
      const fly = easeInOutCubic(seg(t, 0, 0.5)), flat = easeInOutCubic(seg(t, 0.45, 0.82));
      const sx = mobile() ? W * 0.5 : W * 0.72, sy = -S * 1.5; // drop in from above the viewport
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      it.m.position.set(lerp(sx, cx, fly), -lerp(sy, cy, fly), Math.sin(fly * Math.PI) * S * 2.2);
      const rs = (1 - fly) * (1 - flat) * 2.4;
      it.m.rotation.set(it.spin.x * rs, it.spin.y * rs, it.spin.z * rs);
      it.m.scale.set(lerp(S, r.width, flat), lerp(S, r.height, flat), lerp(S, 2, flat));
      it.mat.color.lerpColors(it.from, it.to, flat);
      it.mat.metalness = lerp(it.metal, 0, flat);
      it.mat.opacity = 1 - seg(t, 0.86, 1);
    });
    return any;
  }

  function resize() {
    W = stage.clientWidth || innerWidth; H = stage.clientHeight || innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, mobile() ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const m = mobile();
    // distance so ~8.5 world units fit in the visible fraction of the width
    const frac = m ? 0.92 : 0.5;
    const need = 8.6 / frac;
    const vis = need / camera.aspect; // visible height needed to get that width
    const dist = Math.max(vis / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))), 11);
    camera.position.copy(target).addScaledVector(dir, dist);
    camera.lookAt(target);
    if (m) camera.setViewOffset(W, H, 0, -H * 0.06, W, H); // centred, a bit below the tall mobile header
    else camera.setViewOffset(W, H, -W * 0.24, 0, W, H); // push object into the right half
    camera.updateProjectionMatrix();
    // cards pass: perspective camera where the z=0 plane maps 1:1 to CSS pixels (y down = -y)
    const d = (H / 2) / Math.tan(THREE.MathUtils.degToRad(15));
    ui.cam.aspect = W / H; ui.cam.near = d * 0.05; ui.cam.far = d * 4;
    ui.cam.position.set(W / 2, -H / 2, d); ui.cam.lookAt(W / 2, -H / 2, 0);
    ui.cam.updateProjectionMatrix();
    dirty = true;
  }

  const easeIO = easeInOutCubic;
  function applyScene(f) {
    // f: { spin, burst, asm, exp, exit }
    const bE = easeIO(f.burst), aE = easeIO(f.asm);
    const cubeVisible = f.burst < 1;
    spinner.visible = cubeVisible;
    if (cubeVisible) {
      for (const p of cubeParts) {
        p.mesh.position.copy(p.base).addScaledVector(p.offset, 1.5 * bE);
        if (p.spin) p.mesh.rotation.set(p.spin.x * bE * 2, p.spin.y * bE * 2, p.spin.z * bE * 2);
        p.mesh.scale.setScalar(Math.max(0.0001, 1 - bE));
      }
      halo.visible = f.burst < 0.05;
    }
    spinner.rotation.y = f.spin;
    const eE = easeIO(f.exp) * (1 - 0.75 * easeIO(f.exit));
    const devVisible = f.asm > 0.001;
    devWrap.visible = devVisible;
    if (devVisible) {
      for (const p of dev.parts) {
        p.mesh.position.copy(p.base).addScaledVector(p.offset, eE).addScaledVector(p.scatter, 1 - aE);
        p.mesh.scale.setScalar(Math.max(0.0001, aE));
      }
    }
    devWrap.position.y = 3.2 * easeIO(f.exit);
    disc.visible = ground.visible = f.exit < 0.6;
    // labels
    const a = clamp((f.exp - LABEL_FROM) / 0.3) * (1 - f.exit);
    for (const p of dev.parts) {
      if (!p.el) continue;
      if (a <= 0.001) { p.el.style.display = 'none'; continue; }
      tmp.copy(p.at); p.mesh.localToWorld(tmp); tmp.project(camera);
      if (tmp.z > 1) { p.el.style.display = 'none'; continue; }
      const x = (tmp.x * 0.5 + 0.5) * W, y = (-tmp.y * 0.5 + 0.5) * H;
      p.el.style.display = 'block';
      p.el.style.opacity = a;
      p.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      p.el.classList.toggle('flip', x > W * 0.78);
    }
  }

  // Lenis
  let lenis = null;
  if (Lenis && !reduceMotion) {
    lenis = new Lenis({ autoRaf: false });
    htmlEl.classList.add('lenis', 'lenis-smooth');
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      const id = a.getAttribute('href');
      if (id === '#' || id === '#top') { e.preventDefault(); lenis.scrollTo(0); return; }
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -72 });
      history.replaceState(null, '', id);
    });
  }

  // last text element of each block (the hero has extra bottom padding on mobile)
  const textEls = [hero.querySelector('.hero-in > :last-child'), board.querySelector('.board-txt > :last-child')].filter(Boolean);
  let dirty = true, spinT = 0, last = performance.now(), reducedState = null;
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    if (lenis) lenis.raf(now);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const vh = innerHeight;
    const hr = hero.getBoundingClientRect(), br = board.getBoundingClientRect();
    const total = (br.bottom - hr.top) - vh; // scroll distance for p: 0 -> 1
    const p = total > 1 ? clamp(-hr.top / total) : 0;
    let f;
    if (reduceMotion) {
      const inBoard = br.top < vh * 0.5;
      f = inBoard ? { spin: 0.6, burst: 1, asm: 1, exp: 1, exit: 0 }
                  : { spin: 0.6, burst: 0, asm: 0, exp: 0, exit: 0 };
      const op = br.bottom < vh * 0.3 ? 0 : 1;
      stage.style.opacity = op;
      stage.style.visibility = op ? 'visible' : 'hidden';
      if (!op) return;
      if (!dirty && reducedState === inBoard) return;
      reducedState = inBoard;
      renderer.clear();
    } else {
      spinT += dt;
      let op = 1 - seg(p, PH.exit[0], PH.exit[1]);
      // Mobile: text and object share the screen, so dim the object while text covers it.
      if (mobile()) {
        let cover = 0;
        for (const el of textEls) {
          const r = el.getBoundingClientRect();
          if (r.bottom > 0) cover = Math.max(cover, clamp((r.bottom - vh * 0.3) / (vh * 0.3)));
        }
        op *= 1 - 0.8 * cover;
      }
      const mainOn = p < 1 && op > 0.001;
      const aboutOn = aboutPass(vh) | progPass(vh);
      if (!mainOn && !aboutOn) { stage.style.visibility = 'hidden'; return; }
      stage.style.visibility = 'visible';
      stage.style.opacity = aboutOn ? '1' : op.toFixed(3);
      renderer.clear();
      if (aboutOn) {
        hideLabels();
        if (!mainOn) { renderer.render(ui.scene, ui.cam); return; }
      }
      f = {
        spin: spinT * 0.35 + p * 2.0,
        burst: seg(p, PH.burst[0], PH.burst[1]),
        asm: seg(p, PH.assemble[0], PH.assemble[1]),
        exp: seg(p, PH.explode[0], PH.explode[1]),
        exit: seg(p, PH.exit[0], PH.exit[1]),
      };
    }
    dirty = false;
    if (cube.tick) cube.tick(now);
    applyScene(f);
    renderer.render(scene, camera);
    if (!reduceMotion && (ui.items.some(it => it.m.visible) || steps.some(it => it.outer.visible))) renderer.render(ui.scene, ui.cam);
  }
  function hideLabels() { for (const p of dev.parts) if (p.el) p.el.style.display = 'none'; }

  addEventListener('resize', resize);
  resize();
  htmlEl.classList.add('has-3d');
  if (reduceMotion) htmlEl.classList.add('reduce-3d');
  requestAnimationFrame(frame);
}

if (THREE) { try { init(); } catch (e) { fail(e); } }
