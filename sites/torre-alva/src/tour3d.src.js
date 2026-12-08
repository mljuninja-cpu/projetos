// Torre Alva · maquete 3D + tour na primeira pessoa (Three.js, carregado só ao abrir um piso)
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, HemisphereLight, DirectionalLight, AmbientLight,
  Mesh, Group, BoxGeometry, PlaneGeometry, CylinderGeometry, IcosahedronGeometry, SphereGeometry,
  MeshStandardMaterial, MeshPhysicalMaterial, ShadowMaterial, MeshBasicMaterial, CanvasTexture, TextureLoader,
  RepeatWrapping, SRGBColorSpace, ACESFilmicToneMapping, PCFSoftShadowMap, Vector3, Fog, InstancedMesh,
  Object3D, MathUtils, DoubleSide, BackSide
} from 'three';

const EYE = 1.6, H = 2.8, TI = 0.1, TE = 0.22;
const STUDIO = new Color(0xe4e1dc);

/* ---------- materiais (cada um tem versão maquete branca e versão real) ---------- */
function makeMats(tex) {
  const M = {};
  const def = (k, real, white = 0xf4f3f0, extra = {}) => {
    const m = new MeshStandardMaterial({ color: white, roughness: 0.92, metalness: 0, ...extra });
    m.userData = { real, white };
    M[k] = m;
  };
  def('wall', { color: 0xf3efe8, roughness: 0.95 });
  def('ceil', { color: 0xf7f5f1, roughness: 1 }, 0xf6f5f2);
  def('floor', { color: 0xffffff, map: tex.oak, roughness: 0.6 }, 0xe2e0dc);
  def('stoneFloor', { color: 0xffffff, map: tex.lime, roughness: 0.55 }, 0xe2e0dc);
  def('slab', { color: 0xd9d6d0, roughness: 0.9 }, 0xe4e2de);
  def('outFloor', { color: 0xcfc9bf, roughness: 0.85 }, 0xe2e0dc);
  def('oak', { color: 0xb08a5e, roughness: 0.6 });
  def('oakDark', { color: 0x7a5a3c, roughness: 0.6 });
  def('linen', { color: 0xd8cdbb, roughness: 1 });
  def('linenLight', { color: 0xf1ece3, roughness: 1 });
  def('fabricBlue', { color: 0x5d7486, roughness: 1 });
  def('rug', { color: 0xc9bfae, roughness: 1 }, 0xf0efec);
  def('marble', { color: 0xffffff, map: tex.marble, roughness: 0.25 });
  def('limestone', { color: 0xffffff, map: tex.lime, roughness: 0.5 });
  def('cabinet', { color: 0xb7b2aa, roughness: 0.7 });
  def('brass', { color: 0xc09a5b, roughness: 0.35, metalness: 0.9 });
  def('black', { color: 0x1d1f22, roughness: 0.4 }, 0xdddcd8);
  def('ceramic', { color: 0xfbfaf8, roughness: 0.2 });
  def('leaf', { color: 0x5f7a4a, roughness: 0.9 }, 0xeae9e5);
  def('pot', { color: 0x9c8f80, roughness: 0.9 });
  def('terracotta', { color: 0xb07a5a, roughness: 0.9 });
  def('mirror', { color: 0xc9d4db, roughness: 0.12, metalness: 0 }, 0xe8e8e6);
  M.glass = new MeshPhysicalMaterial({ color: 0xdfeef7, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false, side: DoubleSide });
  M.frame = new MeshStandardMaterial({ color: 0xf4f3f0, roughness: 0.6 }); M.frame.userData = { real: { color: 0x2a2d31, roughness: 0.5 }, white: 0xf4f3f0 };
  return M;
}
function setMatMode(M, real) {
  M.glass.visible = real;
  for (const m of Object.values(M)) {
    const u = m.userData; if (!u || !u.real) continue;
    if (real) { m.color.set(u.real.color); m.map = u.real.map || null; m.roughness = u.real.roughness ?? m.roughness; m.metalness = u.real.metalness || 0; }
    else { m.color.set(u.white); m.map = null; m.roughness = 0.92; m.metalness = 0; }
    m.needsUpdate = true;
  }
}

/* ---------- texturas procedurais ---------- */
function marbleTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#f3f1ed'; g.fillRect(0, 0, 512, 512);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let v = 0; v < 14; v++) {
    g.strokeStyle = `rgba(150,145,140,${0.15 + rnd() * 0.25})`; g.lineWidth = 0.6 + rnd() * 1.6; g.beginPath();
    let x = rnd() * 512, y = 0; g.moveTo(x, y);
    while (y < 512) { x += (rnd() - 0.45) * 40; y += 18 + rnd() * 30; g.lineTo(x, y); }
    g.stroke();
  }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; return t;
}
function skyTex() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 512; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#6f93c4'); gr.addColorStop(0.45, '#b9c9de'); gr.addColorStop(0.5, '#f0d2bb'); gr.addColorStop(0.52, '#c9b8ad'); gr.addColorStop(1, '#5b6f86');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

/* ---------- utilitários de geometria ---------- */
function box(M, mat, w, h, d, x, y, z, parent, opts = {}) {
  const m = new Mesh(new BoxGeometry(w, h, d), M[mat] || mat);
  m.position.set(x, y + h / 2, z); m.castShadow = opts.cast !== false; m.receiveShadow = true;
  if (opts.ry) m.rotation.y = opts.ry;
  parent.add(m); return m;
}
function cyl(M, mat, r, h, x, y, z, parent, seg = 14, r2) {
  const m = new Mesh(new CylinderGeometry(r2 ?? r, r, h, seg), M[mat] || mat);
  m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function uvScale(geo, sx, sy) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy); uv.needsUpdate = true; return geo; }
function floorPlane(M, mat, w, d, x, z, y, parent, tile = 1.7) {
  const g = uvScale(new PlaneGeometry(w, d), w / tile, d / tile);
  const m = new Mesh(g, M[mat]); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; parent.add(m); return m;
}

/* ---------- mobiliário (frame local: largura em X, profundidade em Z, frente para +Z, chão em y=0) ---------- */
const F = {
  sofa(M, g, w = 2.6) { box(M, 'linen', w, 0.42, 0.95, 0, 0.0, 0, g); box(M, 'linen', w, 0.42, 0.22, 0, 0.42, -0.36, g); box(M, 'linen', 0.2, 0.22, 0.95, -w / 2 + 0.1, 0.42, 0, g); box(M, 'linen', 0.2, 0.22, 0.95, w / 2 - 0.1, 0.42, 0, g);
    const n = Math.round(w / 0.9); for (let i = 0; i < n; i++) box(M, 'linenLight', (w - 0.5) / n - 0.04, 0.1, 0.62, -w / 2 + 0.25 + ((w - 0.5) / n) * (i + 0.5), 0.42, 0.08, g);
    box(M, 'fabricBlue', 0.42, 0.36, 0.12, -w / 2 + 0.55, 0.52, -0.2, g, { ry: 0.15 }); return [w, 0.95]; },
  armchair(M, g) { box(M, 'linenLight', 0.85, 0.4, 0.85, 0, 0.05, 0, g); box(M, 'linenLight', 0.85, 0.4, 0.18, 0, 0.45, -0.33, g); box(M, 'oak', 0.06, 0.05, 0.06, -0.36, 0, 0.36, g); box(M, 'oak', 0.06, 0.05, 0.06, 0.36, 0, 0.36, g); box(M, 'oak', 0.06, 0.05, 0.06, -0.36, 0, -0.36, g); box(M, 'oak', 0.06, 0.05, 0.06, 0.36, 0, -0.36, g); return [0.85, 0.85]; },
  coffee(M, g) { box(M, 'limestone', 1.2, 0.36, 0.7, 0, 0, 0, g); cyl(M, 'black', 0.08, 0.18, 0.25, 0.36, 0.05, g, 10, 0.05); return [1.2, 0.7]; },
  rug(M, g, w = 2.8, d = 2.0) { const m = box(M, 'rug', w, 0.012, d, 0, 0.004, 0, g, { cast: false }); m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; return [0, 0]; },
  dining(M, g, w = 2.0, chairs = 6) { box(M, 'oak', w, 0.05, 0.95, 0, 0.71, 0, g); box(M, 'oakDark', 0.1, 0.71, 0.7, -w / 2 + 0.25, 0, 0, g); box(M, 'oakDark', 0.1, 0.71, 0.7, w / 2 - 0.25, 0, 0, g);
    const per = chairs / 2; for (let i = 0; i < per; i++) { const x = -w / 2 + (w / per) * (i + 0.5); F.chair(M, sub(g, x, 0.7, Math.PI)); F.chair(M, sub(g, x, -0.7, 0)); }
    cyl(M, 'ceramic', 0.09, 0.22, 0, 0.76, 0, g, 12, 0.06); return [w + 0.2, 2.2]; },
  chair(M, g) { box(M, 'oak', 0.46, 0.05, 0.46, 0, 0.44, 0, g); box(M, 'oak', 0.46, 0.42, 0.04, 0, 0.49, -0.21, g); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) box(M, 'oakDark', 0.04, 0.44, 0.04, a, 0, b, g); return [0.5, 0.5]; },
  sideboard(M, g, w = 1.9) { box(M, 'oak', w, 0.55, 0.45, 0, 0.12, 0, g); box(M, 'black', w * 0.95, 0.12, 0.4, 0, 0, 0, g); cyl(M, 'ceramic', 0.12, 0.3, -w / 2 + 0.35, 0.67, 0, g, 12, 0.07); return [w, 0.45]; },
  tv(M, g, w = 1.9) { F.sideboard(M, g, w); box(M, 'black', 1.4, 0.8, 0.04, 0.1, 1.1, -0.15, g); return [w, 0.45]; },
  lamp(M, g) { cyl(M, 'black', 0.15, 0.03, 0, 0, 0, g); cyl(M, 'black', 0.015, 1.45, 0, 0.03, 0, g, 6); cyl(M, 'linenLight', 0.22, 0.3, 0, 1.45, 0, g, 16, 0.16); return [0.4, 0.4]; },
  plant(M, g, s = 1) { cyl(M, 'pot', 0.22 * s, 0.45 * s, 0, 0, 0, g, 14, 0.26 * s); cyl(M, 'oakDark', 0.025 * s, 0.6 * s, 0, 0.45 * s, 0, g, 6);
    for (const [x, y, z, r] of [[0, 1.25, 0, 0.42], [0.18, 1.05, 0.1, 0.3], [-0.16, 1.12, -0.08, 0.3], [0.05, 1.5, 0.08, 0.26]]) { const m = new Mesh(new IcosahedronGeometry(r * s, 1), M.leaf); m.position.set(x * s, y * s, z * s); m.castShadow = true; g.add(m); }
    return [0.6 * s, 0.6 * s]; },
  kitchenRun(M, g, L, uppers = true) { box(M, 'cabinet', L, 0.86, 0.62, 0, 0.0, 0, g); box(M, 'marble', L + 0.02, 0.04, 0.64, 0, 0.86, 0.01, g);
    box(M, 'black', 0.6, 0.012, 0.5, L * 0.18, 0.9, 0.02, g, { cast: false }); box(M, 'black', 0.5, 0.01, 0.4, -L * 0.22, 0.9, 0.02, g, { cast: false }); cyl(M, 'brass', 0.015, 0.3, -L * 0.22, 0.9, -0.2, g, 8);
    box(M, 'marble', L, 0.6, 0.02, 0, 0.9, -0.3, g, { cast: false });
    if (uppers) box(M, 'cabinet', L, 0.72, 0.36, 0, 1.55, -0.13, g);
    for (let x = -L / 2 + 0.6; x < L / 2 - 0.3; x += 0.6) box(M, 'black', 0.004, 0.8, 0.005, x, 0.04, 0.312, g, { cast: false });
    return [L, 0.64]; },
  tall(M, g, w = 1.2) { box(M, 'cabinet', w, 2.3, 0.64, 0, 0, 0, g); box(M, 'black', 0.55, 0.6, 0.01, -w / 4, 0.9, 0.325, g, { cast: false }); return [w, 0.64]; },
  island(M, g, L = 2.2) { box(M, 'cabinet', L, 0.88, 0.95, 0, 0, 0, g); box(M, 'marble', L + 0.25, 0.05, 1.05, 0, 0.88, 0, g);
    for (let i = 0; i < 3; i++) { const x = -L / 2 + 0.45 + i * ((L - 0.9) / 2); cyl(M, 'oak', 0.19, 0.05, x, 0.68, 0.78, g, 14); cyl(M, 'black', 0.02, 0.68, x, 0, 0.78, g, 6); } return [L + 0.3, 1.9]; },
  bed(M, g, w = 1.8) { box(M, 'oak', w + 0.1, 0.3, 2.1, 0, 0, 0, g); box(M, 'linenLight', w, 0.22, 2.0, 0, 0.3, 0.02, g); box(M, 'linen', w + 0.04, 0.06, 0.8, 0, 0.5, 0.55, g);
    box(M, 'oak', w + 0.5, 1.1, 0.08, 0, 0, -1.06, g); box(M, 'linenLight', w / 2 - 0.12, 0.14, 0.4, -w / 4, 0.52, -0.72, g); box(M, 'linenLight', w / 2 - 0.12, 0.14, 0.4, w / 4, 0.52, -0.72, g);
    for (const s of [-1, 1]) { box(M, 'oak', 0.48, 0.45, 0.4, s * (w / 2 + 0.38), 0, -0.82, g); cyl(M, 'brass', 0.03, 0.4, s * (w / 2 + 0.38), 0.45, -0.85, g, 8); cyl(M, 'linenLight', 0.12, 0.16, s * (w / 2 + 0.38), 0.82, -0.85, g, 14, 0.09); }
    return [w + 1.3, 2.2]; },
  wardrobe(M, g, w = 1.0) { box(M, 'oak', w - 0.02, 2.4, 0.6, 0, 0, 0, g); box(M, 'black', 0.004, 2.2, 0.005, 0, 0.1, 0.302, g, { cast: false }); box(M, 'brass', 0.02, 0.4, 0.03, -0.06, 1.0, 0.31, g, { cast: false }); return [w, 0.6]; },
  desk(M, g) { box(M, 'oak', 1.2, 0.04, 0.55, 0, 0.72, 0, g); box(M, 'oak', 0.04, 0.72, 0.5, -0.56, 0, 0, g); box(M, 'oak', 0.04, 0.72, 0.5, 0.56, 0, 0, g); F.chair(M, sub(g, 0, 0.45, Math.PI)); return [1.2, 1.0]; },
  vanity(M, g, w = 1.3) { box(M, 'oak', w, 0.45, 0.5, 0, 0.42, 0, g); box(M, 'limestone', w + 0.02, 0.04, 0.52, 0, 0.87, 0, g); cyl(M, 'ceramic', 0.22, 0.12, 0, 0.91, 0.02, g, 20, 0.18); cyl(M, 'brass', 0.015, 0.25, 0, 1.0, -0.22, g, 8);
    const mi = new Mesh(new CylinderGeometry(0.4, 0.4, 0.02, 32), M.mirror); mi.rotation.x = Math.PI / 2; mi.position.set(0, 1.62, -0.23); g.add(mi); box(M, 'limestone', w + 0.6, H - 0.02, 0.02, 0, 0, -0.25, g, { cast: false }); return [w, 0.52]; },
  toilet(M, g) { box(M, 'ceramic', 0.38, 0.3, 0.18, 0, 0.45, -0.24, g); cyl(M, 'ceramic', 0.19, 0.4, 0, 0.0, 0.02, g, 16, 0.2); return [0.45, 0.65]; },
  shower(M, g, w = 1.0, d = 1.0) { box(M, 'limestone', w, 0.03, d, 0, 0, 0, g, { cast: false }); const p = new Mesh(new BoxGeometry(0.012, 2.0, d), M.glass); p.position.set(w / 2, 1.0, 0); g.add(p);
    cyl(M, 'brass', 0.13, 0.02, 0, 2.1, -d / 2 + 0.3, g, 18); cyl(M, 'brass', 0.012, 0.32, 0, 1.8, -d / 2 + 0.06, g, 6); return [w, d]; },
  bath(M, g, w = 1.7) { box(M, 'ceramic', w, 0.55, 0.78, 0, 0, 0, g); box(M, 'mirror', w - 0.16, 0.02, 0.62, 0, 0.5, 0, g, { cast: false }); cyl(M, 'brass', 0.02, 0.9, w / 2 + 0.12, 0, 0, g, 8); return [w + 0.25, 0.8]; },
  washer(M, g) { box(M, 'ceramic', 0.6, 0.85, 0.6, 0, 0, 0, g); const d = new Mesh(new CylinderGeometry(0.2, 0.2, 0.02, 24), M.black); d.rotation.x = Math.PI / 2; d.position.set(0, 0.45, 0.305); g.add(d); box(M, 'ceramic', 0.6, 0.85, 0.6, 0, 0.86, 0, g); return [0.6, 0.6]; },
  shelf(M, g, w = 1.0) { for (let i = 0; i < 4; i++) box(M, 'oak', w, 0.03, 0.4, 0, 0.3 + i * 0.5, 0, g); box(M, 'oak', 0.03, 1.9, 0.4, -w / 2, 0, 0, g); box(M, 'oak', 0.03, 1.9, 0.4, w / 2, 0, 0, g); return [w, 0.4]; },
  console(M, g) { box(M, 'oak', 1.1, 0.05, 0.32, 0, 0.8, 0, g); box(M, 'oakDark', 0.04, 0.8, 0.28, -0.5, 0, 0, g); box(M, 'oakDark', 0.04, 0.8, 0.28, 0.5, 0, 0, g); cyl(M, 'ceramic', 0.1, 0.28, 0.3, 0.85, 0, g, 12, 0.06); return [1.1, 0.32]; },
  lounger(M, g) { box(M, 'oak', 0.7, 0.3, 1.8, 0, 0, 0, g); box(M, 'linenLight', 0.66, 0.08, 1.2, 0, 0.3, 0.25, g); const b = box(M, 'linenLight', 0.66, 0.08, 0.6, 0, 0.45, -0.55, g); b.rotation.x = -0.7; return [0.7, 1.8]; },
  sideTable(M, g) { cyl(M, 'oak', 0.25, 0.5, 0, 0, 0, g, 18); return [0.5, 0.5]; },
};
function sub(g, x, z, ry) { const s = new Group(); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s); return s; }

/* ---------- construir o apartamento ---------- */
export function buildApartment(M, plan, doors, s) {
  const root = new Group();
  const PW = 120, PD = 62;
  const X = u => (u - PW / 2) * s, Z = v => (v - PD / 2) * s;
  const W = PW * s, D = PD * s, outD = plan.out[3] * s;
  const walls = []; // AABBs 2D para colisão {x0,z0,x1,z1}
  // laje + base
  box(M, 'slab', W + 0.4, 0.3, D + 0.4 + outD, 0, -0.31, outD / 2, root);
  // tecto (só visível por baixo)
  const ce = new Mesh(new PlaneGeometry(W, D), M.ceil); ce.rotation.x = Math.PI / 2; ce.position.set(0, H, 0); root.add(ce);
  if (plan.out[6] === 'bal') { const c2 = new Mesh(new PlaneGeometry(W, outD), M.ceil); c2.rotation.x = Math.PI / 2; c2.position.set(0, H + 0.2, D / 2 + outD / 2); root.add(c2); }
  // divisões
  const rooms = plan.rooms.map(([x, y, w, h, n], i) => ({ i, n, u: { x, y, w, h }, x0: X(x), z0: Z(y), x1: X(x + w), z1: Z(y + h), w: w * s, d: h * s, cx: X(x + w / 2), cz: Z(y + h / 2), doors: [], items: [] }));
  for (const r of rooms) floorPlane(M, /^WC/.test(r.n) ? 'stoneFloor' : 'floor', r.w, r.d, r.cx, r.cz, 0.002, root, /^WC/.test(r.n) ? 1.2 : 1.7);
  const out = { x0: X(0), x1: X(PW), z0: Z(PD), z1: Z(PD) + outD, n: plan.out[6] === 'ter' ? 'Terraço' : 'Varanda' };
  floorPlane(M, 'outFloor', W, outD, 0, Z(PD) + outD / 2, 0.002, root, 1.2);
  // portas em metros
  const D3 = doors.map(d => ({ ...d, o: d.o, c: d.o === 'v' ? X(d.c) : Z(d.c), m: d.o === 'v' ? Z(d.m) : X(d.m), hw: d.w * s / 2 }));
  for (const d of D3) { rooms[d.a].doors.push(d); rooms[d.b].doors.push(d); }
  // paredes interiores: juntar arestas
  const segs = { v: new Map(), h: new Map() };
  const addSeg = (o, c, a0, a1) => { const k = c.toFixed(2); const m = segs[o]; if (!m.has(k)) m.set(k, []); m.get(k).push([a0, a1]); };
  for (const r of plan.rooms) { const [x, y, w, h] = r; if (x > 0) addSeg('v', x, y, y + h); if (x + w < PW) addSeg('v', x + w, y, y + h); if (y > 0) addSeg('h', y, x, x + w); if (y + h < PD) addSeg('h', y + h, x, x + w); }
  const wallMat = M.wall;
  function wallPiece(o, c, a0, a1, y0, y1, t) {
    if (a1 - a0 < 0.01) return;
    const len = a1 - a0, mid = (a0 + a1) / 2;
    const m = new Mesh(new BoxGeometry(o === 'v' ? t : len, y1 - y0, o === 'v' ? len : t), wallMat);
    m.position.set(o === 'v' ? c : mid, (y0 + y1) / 2, o === 'v' ? mid : c); m.castShadow = true; m.receiveShadow = true; root.add(m);
    if (y0 < 1) walls.push(o === 'v' ? { x0: c - t / 2, x1: c + t / 2, z0: a0, z1: a1 } : { x0: a0, x1: a1, z0: c - t / 2, z1: c + t / 2 });
  }
  for (const o of ['v', 'h']) for (const [k, list] of segs[o]) {
    const c = +k; list.sort((a, b) => a[0] - b[0]);
    const merged = []; for (const [a, b] of list) { const l = merged[merged.length - 1]; if (l && a <= l[1] + 1e-6) l[1] = Math.max(l[1], b); else merged.push([a, b]); }
    for (const [a, b] of merged) {
      const cc = o === 'v' ? X(c) : Z(c), A = o === 'v' ? Z(a) : X(a), B = o === 'v' ? Z(b) : X(b);
      const ds = D3.filter(d => d.o === o && Math.abs(d.c - cc) < 1e-3 && d.m > A && d.m < B).sort((p, q) => p.m - q.m);
      let cur = A;
      for (const d of ds) { wallPiece(o, cc, cur, d.m - d.hw, 0, H, TI); wallPiece(o, cc, d.m - d.hw, d.m + d.hw, d.wide ? 2.45 : 2.1, H, TI); cur = d.m + d.hw; }
      wallPiece(o, cc, cur, B, 0, H, TI);
    }
  }
  // paredes exteriores laterais (cheias) e fachadas em vidro
  wallPiece('v', X(0) - TE / 2, Z(0) - TE, Z(PD) + 0.0, 0, H, TE);
  wallPiece('v', X(PW) + TE / 2, Z(0) - TE, Z(PD) + 0.0, 0, H, TE);
  for (const zc of [Z(0) - 0.04, Z(PD) + 0.04]) {
    const g = new Mesh(new BoxGeometry(W, H, 0.02), M.glass); g.position.set(0, H / 2, zc); root.add(g);
    walls.push({ x0: X(0), x1: X(PW), z0: zc - 0.05, z1: zc + 0.05 });
    const n = Math.round(W / 1.6); for (let i = 0; i <= n; i++) { const m = box(M, 'frame', 0.05, H, 0.08, X(0) + (W / n) * i, 0, zc, root); m.castShadow = false; }
    box(M, 'frame', W, 0.05, 0.1, 0, 0, zc, root, { cast: false }); box(M, 'frame', W, 0.06, 0.1, 0, H - 0.06, zc, root, { cast: false });
  }
  // guarda em vidro da varanda / terraço
  const rz = Z(PD) + outD - 0.05;
  for (const [w, x, z, ry] of [[W, 0, rz, 0], [outD, X(0) + 0.03, Z(PD) + outD / 2, Math.PI / 2], [outD, X(PW) - 0.03, Z(PD) + outD / 2, Math.PI / 2]]) {
    const g = new Mesh(new BoxGeometry(w, 1.05, 0.02), M.glass); g.position.set(x, 0.53, z); g.rotation.y = ry; root.add(g);
    const t = box(M, 'frame', w, 0.04, 0.06, x, 1.05, z, root, { cast: false }); t.rotation.y = ry;
  }
  walls.push({ x0: X(0), x1: X(PW), z0: rz - 0.05, z1: rz + 0.05 });
  // mobilar
  const allRooms = [...rooms, { ...out, i: -1, w: W, d: outD, cx: 0, cz: Z(PD) + outD / 2, doors: [], items: [], outdoor: true }];
  const focus = {};
  for (const r of allRooms) furnish(M, root, r, focus, plan, s);
  return { root, rooms, out: allRooms[allRooms.length - 1], walls, doors: D3, focus, size: { W, D: D + outD } };
}

/* ---------- colocação com verificação de colisão ---------- */
function furnish(M, root, r, focus, plan, s) {
  const inset = r.outdoor ? 0.15 : TI / 2 + 0.03;
  const R = { x0: r.x0 + inset, x1: r.x1 - inset, z0: r.z0 + inset, z1: r.z1 - inset };
  if (r.outdoor) { R.z0 = r.z0 + 0.3; R.z1 = r.z1 - 0.15; R.x0 = r.x0 + 0.3; R.x1 = r.x1 - 0.3; }
  const used = [];
  for (const d of r.doors) { // zona livre junto às portas (dos dois lados)
    const pad = d.hw + 0.25, dep = 1.0;
    used.push(d.o === 'v' ? { x0: d.c - dep, x1: d.c + dep, z0: d.m - pad, z1: d.m + pad } : { x0: d.m - pad, x1: d.m + pad, z0: d.c - dep, z1: d.c + dep });
  }
  const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
  const fits = q => q.x0 >= R.x0 - 1e-3 && q.x1 <= R.x1 + 1e-3 && q.z0 >= R.z0 - 1e-3 && q.z1 <= R.z1 + 1e-3 && !used.some(u => hit(q, u));
  // coloca item centrado em (x,z) com rotação ry (0: frente +Z), dims (w,d) locais
  function put(fn, args, x, z, ry, w, d, force) {
    const sw = Math.abs(Math.sin(ry)) > 0.5; const fw = sw ? d : w, fd = sw ? w : d;
    const q = { x0: x - fw / 2, x1: x + fw / 2, z0: z - fd / 2, z1: z + fd / 2 };
    if (!force && !fits(q)) return null;
    const g = new Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g); F[fn](M, g, ...args); used.push(q); return { x, z, q };
  }
  // encostado a uma parede: side N/S/W/E, t = fração ao longo da parede
  function wallPut(fn, args, side, t, w, d, gap = 0) {
    const ry = { N: 0, S: Math.PI, W: Math.PI / 2, E: -Math.PI / 2 }[side];
    let x, z;
    if (side === 'N' || side === 'S') { x = MathUtils.lerp(R.x0 + w / 2, R.x1 - w / 2, t); z = side === 'N' ? R.z0 + d / 2 + gap : R.z1 - d / 2 - gap; }
    else { z = MathUtils.lerp(R.z0 + w / 2, R.z1 - w / 2, t); x = side === 'W' ? R.x0 + d / 2 + gap : R.x1 - d / 2 - gap; }
    return put(fn, args, x, z, ry, w, d);
  }
  function tryWall(fn, args, sides, w, d, ts = [0.5, 0.3, 0.7, 0.15, 0.85, 0, 1], gap = 0) {
    for (const sd of sides) for (const t of ts) { const p = wallPut(fn, args, sd, t, w, d, gap); if (p) return { ...p, side: sd }; }
    return null;
  }
  const glassN = Math.abs(r.u?.y ?? 1) < 1e-6, glassS = r.u ? r.u.y + r.u.h === 62 : false;
  const solid = ['N', 'S', 'W', 'E'].filter(sd => !(sd === 'N' && glassN) && !(sd === 'S' && glassS));
  const doorOn = sd => r.doors.some(d => (sd === 'W' && d.o === 'v' && Math.abs(d.c - r.x0) < 1e-3) || (sd === 'E' && d.o === 'v' && Math.abs(d.c - r.x1) < 1e-3) || (sd === 'N' && d.o === 'h' && Math.abs(d.c - r.z0) < 1e-3) || (sd === 'S' && d.o === 'h' && Math.abs(d.c - r.z1) < 1e-3));
  const quiet = solid.filter(sd => !doorOn(sd));
  const n = r.n, rw = R.x1 - R.x0, rd = R.z1 - R.z0;

  if (n === 'Sala' || n === 'Sala e cozinha') {
    let lz0 = R.z0, lx0 = R.x0;
    if (n === 'Sala e cozinha') { // cozinha na parede W, zona norte
      const L = Math.min(3.2, rd * 0.38);
      put('kitchenRun', [L, false], R.x0 + 0.32, R.z0 + 0.35 + L / 2, Math.PI / 2, L, 0.64);
      const isl = put('island', [Math.min(2.0, L - 0.6)], R.x0 + 0.64 + 1.15 + 0.5, R.z0 + 0.35 + L / 2, Math.PI / 2, Math.min(2.0, L - 0.6) + 0.3, 1.9);
      focus.Cozinha = { room: r, pos: [R.x0 + rw * 0.82, R.z0 + L * 0.95], tgt: [R.x0 + 0.5, R.z0 + L * 0.45, 1.0] };
      lz0 = R.z0 + L + 0.9;
    }
    // sofá virado para o vidro sul
    const sw = Math.min(2.8, rw * 0.45);
    const sx = n === 'Sala e cozinha' ? (R.x0 + R.x1) / 2 - 0.2 : R.x0 + rw * 0.68, sz = n === 'Sala e cozinha' ? R.z1 - 3.0 : Math.max(lz0 + 1.2, R.z1 - 3.4);
    put('rug', [sw + 0.6, 2.4], sx, sz + 1.2, 0, 0, 0, true);
    put('sofa', [sw], sx, sz, 0, sw, 0.95, true);
    put('coffee', [], sx, sz + 1.25, 0, 1.2, 0.7, true);
    put('armchair', [], sx + sw / 2 + 0.75, sz + 1.3, -Math.PI / 2 + 0.3, 0.85, 0.85);
    put('lamp', [], sx - sw / 2 - 0.4, sz - 0.1, 0, 0.4, 0.4);
    if (n === 'Sala') {
      const dw = Math.min(2.2, rw * 0.3);
      put('dining', [dw, dw > 1.9 ? 6 : 4], R.x0 + rw * 0.2 + 0.2, R.z0 + rd * 0.55, 0, dw + 0.2, 2.2);
      tryWall('tv', [1.9], quiet.filter(x => x === 'W' || x === 'E'), 1.9, 0.45);
    }
    put('plant', [1.1], R.x1 - 0.45, R.z1 - 0.45, 0, 0.6, 0.6);
    put('plant', [0.8], R.x0 + 0.45, R.z1 - 0.45, 0, 0.5, 0.5);
    focus.Sala = { room: r, pos: n === 'Sala' ? [R.x1 - 0.75, R.z0 + 0.75] : [R.x1 - 0.6, sz - 1.4], tgt: [R.x0 + rw * 0.38, R.z1 + 1.5, 1.1] };
  } else if (n === 'Cozinha') {
    const L = rd - 0.6;
    put('kitchenRun', [L - 1.2, true], R.x0 + 0.32, R.z0 + 0.3 + 1.2 + (L - 1.2) / 2, Math.PI / 2, L - 1.2, 0.64, true);
    put('tall', [1.2], R.x0 + 0.32, R.z0 + 0.3 + 0.6, Math.PI / 2, 1.2, 0.64, true);
    const il = Math.min(2.4, rd - 2.0);
    put('island', [il], R.x0 + 0.64 + 1.1 + 0.5, (R.z0 + R.z1) / 2, Math.PI / 2, il + 0.3, 1.9, true);
    put('plant', [0.9], R.x1 - 0.4, R.z0 + 0.4, 0, 0.5, 0.5);
    focus.Cozinha = { room: r, fromSala: true, tgt: [R.x0 + 1.5, (R.z0 + R.z1) / 2 - 0.4, 0.9] };
  } else if (n === 'Suite' || /^Quarto/.test(n)) {
    const big = n === 'Suite'; const bw = big ? 1.8 : 1.4;
    const sides = [...quiet.filter(x => x === 'W' || x === 'E'), ...quiet.filter(x => x === 'N' || x === 'S'), ...solid];
    const b = tryWall('bed', [bw], sides, bw + 1.3, 2.2, [0.5, 0.4, 0.6, 0.3, 0.7]);
    if (b) focus[n] = { room: r, tgt: [b.x, b.z, 0.55] };
    tryWall('wardrobe', [1.0], solid.filter(x => x !== b?.side), 1.0, 0.6, [0.9, 0.1, 0.75, 0.25]);
    tryWall('wardrobe', [1.0], solid.filter(x => x !== b?.side), 1.0, 0.6, [1, 0, 0.8, 0.2]);
    if (big) { put('armchair', [], R.x1 - 0.7, R.z1 - 0.8, -2.4, 0.85, 0.85) || put('armchair', [], R.x0 + 0.7, R.z1 - 0.8, 2.4, 0.85, 0.85); put('plant', [0.9], R.x1 - 0.4, R.z0 + 0.4, 0, 0.5, 0.5); }
    else tryWall('desk', [], ['N', 'S', 'W', 'E'], 1.2, 1.0, [0.8, 0.2, 0.5]);
  } else if (/^WC/.test(n)) {
    const v = tryWall('vanity', [Math.min(1.3, Math.max(rw, rd) * 0.35)], [...quiet, ...solid], Math.min(1.3, Math.max(rw, rd) * 0.35), 0.52, [0.3, 0.7, 0.5, 0.15, 0.85]);
    if (v) focus[n] = { room: r, tgt: [v.x, v.z, 1.25] };
    tryWall('toilet', [], solid, 0.45, 0.65, [0.95, 0.05, 0.8, 0.2]);
    if (n === 'WC suite' && Math.min(rw, rd) >= 2.4) tryWall('bath', [1.6], ['S', 'N', 'E', 'W'], 1.85, 0.8, [0.5, 0.2, 0.8]);
    tryWall('shower', [1.0, 1.0], solid, 1.0, 1.0, [1, 0, 0.9, 0.1]);
  } else if (n === 'Closet') {
    for (const sd of ['W', 'E', 'N']) for (const t of [0, 0.25, 0.5, 0.75, 1]) wallPut('wardrobe', [0.9], sd, t, 0.9, 0.6);
  } else if (n === 'Lavandaria' || n === 'Arrumos') {
    tryWall('washer', [], solid, 0.6, 0.6, [0.1, 0.9]); tryWall('shelf', [1.0], solid, 1.0, 0.4, [0.9, 0.1, 0.5]);
  } else if (n === 'Entrada') {
    tryWall('console', [], ['N', 'S'], 1.1, 0.32, [1, 0.9, 0.8, 0]); put('plant', [0.8], R.x1 - 0.35, (R.z0 + R.z1) / 2, 0, 0.45, 0.45);
  } else if (r.outdoor) {
    if (r.n === 'Terraço') {
      put('sofa', [3.0], -r.w * 0.22, R.z0 + 0.9, 0, 3.0, 0.95, true); put('coffee', [], -r.w * 0.22, R.z0 + 2.1, 0, 1.2, 0.7, true);
      put('dining', [2.2, 6], r.w * 0.18, (R.z0 + R.z1) / 2, 0, 2.4, 2.2, true);
      for (const x of [R.x0 + 0.5, R.x1 - 0.5]) put('plant', [1.4], x, R.z1 - 0.5, 0, 0.7, 0.7, true);
      focus['Terraço'] = { room: r, pos: [R.x0 + 0.9, R.z0 + 0.9], tgt: [r.w * 0.12, R.z1 + 2.5, 0.5] };
    } else {
      for (const x of [-2.2, 2.6]) put('lounger', [], x, (R.z0 + R.z1) / 2 + 0.05, Math.PI / 2, 0.7, 1.8, true);
      put('sideTable', [], 0.2, (R.z0 + R.z1) / 2, 0, 0.5, 0.5, true);
      put('plant', [0.9], R.x0 + 0.4, (R.z0 + R.z1) / 2, 0, 0.5, 0.5, true); put('plant', [0.9], R.x1 - 0.4, (R.z0 + R.z1) / 2, 0, 0.5, 0.5, true);
    }
  }
}

/* ---------- ambiente exterior ---------- */
function buildEnv(level) {
  const g = new Group(); const gy = -(level * 3.2) - 2;
  const water = new Mesh(new PlaneGeometry(6000, 3000), new MeshBasicMaterial({ color: 0x6f8aa6 })); water.rotation.x = -Math.PI / 2; water.position.set(0, gy, 1700); g.add(water);
  const land = new Mesh(new PlaneGeometry(6000, 3000), new MeshBasicMaterial({ color: 0x8a8f86 })); land.rotation.x = -Math.PI / 2; land.position.set(0, gy - 0.1, -1300); g.add(land);
  const far = new Mesh(new PlaneGeometry(6000, 3000), new MeshBasicMaterial({ color: 0x9a9890 })); far.rotation.x = -Math.PI / 2; far.position.set(0, gy - 0.1, 4500); g.add(far);
  const im = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({ color: 0xd9d2c8 }), 260); const o = new Object3D(); let k = 0, sd = 3;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) {
    const far = i < 150; const x = (rnd() - 0.5) * 4000, z = far ? 2900 + rnd() * 500 : -150 - rnd() * 900;
    if (!far && Math.abs(x) < 60 && z > -260) continue;
    const h = far ? 8 + rnd() * 40 : 10 + rnd() * 50; o.position.set(x, gy + h / 2, z); o.scale.set(20 + rnd() * 50, h, 20 + rnd() * 40); o.updateMatrix(); im.setMatrixAt(k++, o.matrix);
  }
  im.count = k; g.add(im); return g;
}

/* ---------- motor do tour ---------- */
export function start(container, opts) {
  const { plan, doors, s, level, rooms: ROOMS, onCard, onState, reduced, lowPower } = opts;
  const renderer = new WebGLRenderer({ antialias: !lowPower, powerPreference: 'high-performance' });
  const dpr = Math.min(devicePixelRatio || 1, lowPower ? 1.25 : 1.75);
  renderer.setPixelRatio(dpr); renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap;
  container.appendChild(renderer.domElement); renderer.domElement.className = 't3-canvas';
  const scene = new Scene(); scene.background = STUDIO.clone();
  const cam = new PerspectiveCamera(62, 1, 0.05, 6000);
  const loader = new TextureLoader();
  const tex = { oak: loader.load('/tex/oak.jpg'), lime: loader.load('/tex/limestone.jpg'), marble: marbleTex() };
  for (const t of [tex.oak, tex.lime]) { t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 4; }
  const M = makeMats(tex);
  const A = buildApartment(M, plan, doors, s); scene.add(A.root); M.glass.visible = false;
  const hemi = new HemisphereLight(0xffffff, 0xd9d3c9, 1.05); scene.add(hemi);
  const amb = new AmbientLight(0xffffff, 0.15); scene.add(amb);
  const sun = new DirectionalLight(0xfff1e0, 2.8); sun.position.set(9, 15, 10); sun.castShadow = true;
  const sm = lowPower ? 1024 : 2048; sun.shadow.mapSize.set(sm, sm); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
  const sc = sun.shadow.camera, half = Math.max(A.size.W, A.size.D) * 0.62; sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.near = 1; sc.far = 60;
  scene.add(sun); scene.add(sun.target);
  const catcher = new Mesh(new PlaneGeometry(200, 200), new ShadowMaterial({ opacity: 0.12 })); catcher.rotation.x = -Math.PI / 2; catcher.position.y = -0.32; catcher.receiveShadow = true; scene.add(catcher);
  const env = buildEnv(level); env.visible = false; scene.add(env);
  const sky = skyTex();

  /* paragens do tour */
  const byName = n => A.rooms.find(r => r.n === n);
  const names = ['Sala', 'Cozinha', 'Suite', 'WC suite'].concat(plan.out[6] === 'ter' ? ['Terraço'] : []);
  const key = { Sala: 'sala', Cozinha: 'cozinha', Suite: 'quarto', 'WC suite': 'wc', 'Terraço': 'terraco' };
  const graph = new Map(); // room index -> [{to, door}]
  for (const d of A.doors) { for (const [a, b] of [[d.a, d.b], [d.b, d.a]]) { if (!graph.has(a)) graph.set(a, []); graph.get(a).push({ to: b, d }); } }
  const roomOf = n => n === 'Terraço' ? -1 : (n === 'Cozinha' && !byName('Cozinha') ? byName('Sala e cozinha').i : (byName(n) || byName('Sala e cozinha')).i);
  const salaRoom = byName('Sala') || byName('Sala e cozinha');
  // ligação sala → exterior (porta de correr no vidro)
  const outDoor = { o: 'h', c: salaRoom.z1 + 0.04, m: salaRoom.cx, hw: 0.6, a: salaRoom.i, b: -1 };
  graph.get(salaRoom.i).push({ to: -1, d: outDoor }); graph.set(-1, [{ to: salaRoom.i, d: outDoor }]);
  const roomGeo = i => i === -1 ? A.out : A.rooms[i];
  function insideDoor(d, ri, dist) { // ponto à distância dist da porta, dentro da divisão ri
    const r = roomGeo(ri); const p = d.o === 'v' ? [d.c, d.m] : [d.m, d.c];
    if (d.o === 'v') p[0] += (r.cx > d.c ? 1 : -1) * dist; else p[1] += ((r.cz ?? (r.z0 + r.z1) / 2) > d.c ? 1 : -1) * dist;
    return p;
  }
  function bfs(a, b) { const prev = new Map([[a, null]]); const q = [a]; while (q.length) { const x = q.shift(); if (x === b) break; for (const e of graph.get(x) || []) if (!prev.has(e.to)) { prev.set(e.to, { from: x, d: e.d }); q.push(e.to); } }
    const path = []; let x = b; while (prev.get(x)) { const p = prev.get(x); path.unshift({ from: p.from, to: x, d: p.d }); x = p.from; } return path; }
  const clampIn = (p, r, m = 0.6) => [MathUtils.clamp(p[0], r.x0 + m, r.x1 - m), MathUtils.clamp(p[1], r.z0 + m, r.z1 - m)];
  const stops = [];
  let prevRoom = graph.has(byName('Entrada')?.i) ? byName('Entrada').i : salaRoom.i;
  for (const n of names) {
    const ri = roomOf(n); const r = roomGeo(ri); const f = A.focus[n] || A.focus[n === 'Suite' ? 'Suite' : n] || {};
    let pos, sri = ri;
    if (f.fromSala) { const d = A.doors.find(q => (q.a === ri && q.b === salaRoom.i) || (q.b === ri && q.a === salaRoom.i)); if (d) { pos = clampIn(insideDoor(d, salaRoom.i, 1.25), salaRoom, 0.6); sri = salaRoom.i; } }
    if (pos) {} else if (f.pos) pos = f.pos;
    else { const path = bfs(prevRoom, ri); const last = path[path.length - 1]; pos = last ? insideDoor(last.d, ri, n.startsWith('WC') ? 0.55 : 0.9) : [r.cx, r.cz]; if (n.startsWith('WC')) pos = [(pos[0] * 2 + r.cx) / 3, (pos[1] * 2 + r.cz) / 3]; pos = clampIn(pos, r, n.startsWith('WC') ? 0.45 : 0.6); }
    const tgt = f.tgt || [r.cx, r.cz, 1.1];
    stops.push({ n, key: key[n], ri: sri, pos: new Vector3(pos[0], EYE, pos[1]), tgt: new Vector3(tgt[0], tgt[2], tgt[1]) });
    prevRoom = sri;
  }
  function route(i, j) { // waypoints da paragem i para j
    const a = stops[i], b = stops[j]; const pts = [a.pos.clone()];
    for (const step of bfs(a.ri, b.ri)) { const p1 = insideDoor(step.d, step.from, 0.65), p2 = insideDoor(step.d, step.to, 0.65); pts.push(new Vector3(p1[0], EYE, p1[1]), new Vector3(p2[0], EYE, p2[1])); }
    pts.push(b.pos.clone()); return pts;
  }

  /* estado da câmara */
  const centre = new Vector3(0, 0.6, A.size.D / 2 - (62 * s) / 2 - 0.0); centre.z = (A.size.D - 62 * s) / 2;
  let mode = 'overview', t0 = performance.now(), orbitA = 0.45, playing = !reduced, stopIdx = 0, pauseLeft = 0;
  let path = null, pathLen = 0, pathPos = 0, speed = 1.25;
  let yaw = 0, pitch = 0, yawOff = 0, pitchOff = 0, fly = null;
  const look = new Vector3();
  const R0 = Math.max(A.size.W, A.size.D) * 0.8;
  function overviewPose(a) { const k = cam.aspect < 0.8 ? 1.5 : cam.aspect < 1.2 ? 1.3 : 1; return { p: new Vector3(Math.sin(a) * R0 * k, R0 * 0.72 * k, Math.cos(a) * R0 * k).add(centre), t: centre.clone() }; }
  function dirTo(from, to) { const v = to.clone().sub(from); return { yaw: Math.atan2(v.x, v.z), pitch: Math.atan2(v.y, Math.hypot(v.x, v.z)) }; }
  function setCard(i) { onCard && onCard(i == null ? null : { name: stops[i].n, key: stops[i].key, i, total: stops.length }); }
  function state() { onState && onState({ mode, playing, stop: stopIdx, names: stops.map(x => x.n) }); }
  let real = false;
  function goReal(on) { if (real === on) return; real = on; setMatMode(M, on); env.visible = on; catcher.visible = !on; scene.background = on ? sky : STUDIO.clone(); scene.fog = on ? new Fog(0xcbbfb5, 400, 3500) : null; hemi.intensity = on ? 1.9 : 1.05; amb.intensity = on ? 0.45 : 0.15; sun.intensity = on ? 2.2 : 2.8; renderer.toneMappingExposure = on ? 1.18 : 1.0; }

  function enterTour() {
    if (mode !== 'overview') return;
    const from = overviewPose(orbitA); const s0 = stops[0];
    const d = dirTo(s0.pos, s0.tgt);
    if (reduced) { goReal(true); cam.position.copy(s0.pos); yaw = d.yaw; pitch = d.pitch; mode = 'stop'; pauseLeft = 6; setCard(0); state(); return; }
    mode = 'fly'; fly = { t: 0, dur: 3.4, p0: from.p, p1: from.p.clone().lerp(new Vector3(s0.pos.x, 9, s0.pos.z), 0.55).setY(from.p.y * 0.8), p2: new Vector3(s0.pos.x, EYE + 4.5, s0.pos.z - 0.01), p3: s0.pos.clone(), t0: from.t, t1: s0.tgt.clone(), switched: false };
    opts.onFlash && setTimeout(() => {}, 0); state();
  }
  function toOverview() { mode = 'overview'; goReal(false); setCard(null); yawOff = pitchOff = 0; state(); }
  function goStop(j) {
    if (mode === 'overview') { enterTour(); return; }
    j = (j + stops.length) % stops.length; if (j === stopIdx && mode === 'stop') return;
    const pts = route(stopIdx, j); setCard(null);
    if (reduced) { const s1 = stops[j]; cam.position.copy(s1.pos); const d = dirTo(s1.pos, s1.tgt); yaw = d.yaw; pitch = d.pitch; stopIdx = j; mode = 'stop'; pauseLeft = 6; setCard(j); state(); return; }
    path = pts; pathLen = 0; for (let k = 1; k < pts.length; k++) pathLen += pts[k].distanceTo(pts[k - 1]); pathPos = 0; mode = 'walk'; path.target = j; yawOff *= 0.5; pitchOff *= 0.5; state();
  }
  function pointAt(dist) { let acc = 0; for (let k = 1; k < path.length; k++) { const l = path[k].distanceTo(path[k - 1]); if (acc + l >= dist) { const t = (dist - acc) / l; return { p: path[k - 1].clone().lerp(path[k], t), k }; } acc += l; } return { p: path[path.length - 1].clone(), k: path.length - 1 }; }

  /* input */
  const el = renderer.domElement; let drag = null; const keys = new Set();
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (mode === 'overview') orbitA -= dx * 0.006; else { yawOff -= dx * 0.004; pitchOff = MathUtils.clamp(pitchOff - dy * 0.003, -0.9, 0.7); } });
  el.addEventListener('pointerup', () => { drag = null; });
  const kd = e => { if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) { keys.add(e.code); if (mode !== 'overview' && mode !== 'fly') { if (mode !== 'free') { mode = 'free'; playing = false; setCard(null); state(); } } } };
  const ku = e => keys.delete(e.code);
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  function collide(p) { const r = 0.28; for (const w of A.walls) { const cx = MathUtils.clamp(p.x, w.x0, w.x1), cz = MathUtils.clamp(p.z, w.z0, w.z1); const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz; if (d2 < r * r) { const d = Math.sqrt(d2) || 1e-4; p.x = cx + (dx / d) * r; p.z = cz + (dz / d) * r; } } }

  function resize() { const w = container.clientWidth, h = container.clientHeight; renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px'; cam.aspect = w / h; cam.fov = w / h < 0.8 ? 72 : 62; cam.updateProjectionMatrix(); }
  const ro = new ResizeObserver(resize); ro.observe(container); resize();

  let raf = 0, last = performance.now(), alive = true;
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (mode === 'overview') {
      if (!drag && !reduced) orbitA += dt * 0.12;
      const o = overviewPose(orbitA); cam.position.copy(o.p); cam.lookAt(o.t);
      if (playing && !reduced && now - t0 > 4200) enterTour();
    } else if (mode === 'fly') {
      fly.t += dt / fly.dur; const t = Math.min(1, fly.t), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const u = 1 - e; const p = fly.p0.clone().multiplyScalar(u * u * u).add(fly.p1.clone().multiplyScalar(3 * u * u * e)).add(fly.p2.clone().multiplyScalar(3 * u * e * e)).add(fly.p3.clone().multiplyScalar(e * e * e));
      cam.position.copy(p); look.copy(fly.t0).lerp(fly.t1, Math.min(1, e * 1.15)); cam.lookAt(look);
      if (!fly.switched && t > 0.62) { fly.switched = true; opts.onFlash && opts.onFlash(); setTimeout(() => goReal(true), 160); }
      if (t >= 1) { const d = dirTo(stops[0].pos, stops[0].tgt); yaw = d.yaw; pitch = d.pitch; stopIdx = 0; mode = 'stop'; pauseLeft = 6; setCard(0); state(); }
    } else {
      let dy, dp;
      if (mode === 'walk') {
        pathPos = Math.min(pathLen, pathPos + dt * speed * (pathPos < 0.6 ? 0.5 + pathPos : 1));
        const { p, k } = pointAt(pathPos); cam.position.copy(p);
        const ahead = pointAt(Math.min(pathLen, pathPos + 1.2)).p; const end = stops[path.target];
        const remain = pathLen - pathPos; const d1 = dirTo(p, ahead.y ? ahead.setY(EYE) : ahead), d2 = dirTo(p, end.tgt);
        const w = MathUtils.clamp(1 - remain / 1.6, 0, 1); dy = remain < 0.05 ? d2.yaw : lerpAngle(d1.yaw, d2.yaw, w); dp = MathUtils.lerp(-0.05, d2.pitch, w);
        if (pathPos >= pathLen) { stopIdx = path.target; mode = 'stop'; pauseLeft = 6.5; setCard(stopIdx); state(); }
      } else if (mode === 'stop') {
        const st = stops[stopIdx]; const d = dirTo(cam.position, st.tgt); dy = d.yaw; dp = d.pitch;
        if (playing && !drag) { pauseLeft -= dt; if (pauseLeft <= 0) { if (stopIdx < stops.length - 1) goStop(stopIdx + 1); else { playing = false; state(); } } }
      } else if (mode === 'free') {
        dy = yaw; dp = pitch; const f = new Vector3(Math.sin(yaw + yawOff), 0, Math.cos(yaw + yawOff)), rgt = new Vector3(f.z, 0, -f.x); const v = new Vector3();
        if (keys.has('KeyW')) v.add(f); if (keys.has('KeyS')) v.sub(f); if (keys.has('KeyA')) v.add(rgt); if (keys.has('KeyD')) v.sub(rgt);
        if (v.lengthSq()) { cam.position.add(v.normalize().multiplyScalar(dt * 1.6)); collide(cam.position); }
      }
      const k = 1 - Math.exp(-dt * 3.2); yaw = lerpAngle(yaw, dy, k); pitch = MathUtils.lerp(pitch, dp, k);
      if (mode === 'walk' && !drag) { yawOff *= 1 - k; pitchOff *= 1 - k; }
      const Y = yaw + yawOff, P = MathUtils.clamp(pitch + pitchOff, -1.2, 1.0);
      look.set(cam.position.x + Math.sin(Y) * Math.cos(P), cam.position.y + Math.sin(P), cam.position.z + Math.cos(Y) * Math.cos(P)); cam.lookAt(look);
    }
    renderer.render(scene, cam);
  }
  raf = requestAnimationFrame(frame); state();

  return {
    play() { playing = true; if (mode === 'overview') enterTour(); else if (mode === 'free') { mode = 'stop'; pauseLeft = 1; } else if (mode === 'stop') pauseLeft = Math.min(pauseLeft, 1.5); state(); },
    pause() { playing = false; state(); },
    next() { if (mode === 'free') mode = 'stop'; goStop(stopIdx + (mode === 'overview' ? 0 : 1)); },
    prev() { if (mode === 'free') mode = 'stop'; goStop(stopIdx - 1); },
    overview: toOverview, enter: enterTour,
    debug: () => ({ mode, stopIdx, pos: cam.position.toArray(), stops: stops.map(x => [x.n, x.pos.toArray(), x.tgt.toArray()]) }),
    jump(j) { const st = stops[j]; goReal(true); cam.position.copy(st.pos); const d = dirTo(st.pos, st.tgt); yaw = d.yaw; pitch = d.pitch; yawOff = pitchOff = 0; stopIdx = j; mode = 'stop'; pauseLeft = 99; playing = false; setCard(j); state(); },
    dispose() {
      alive = false; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', kd); removeEventListener('keyup', ku);
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
      for (const m of Object.values(M)) m.dispose(); for (const t of Object.values(tex)) t.dispose(); sky.dispose();
      renderer.dispose(); renderer.forceContextLoss(); el.remove();
    }
  };
}
function lerpAngle(a, b, t) { let d = ((b - a + Math.PI) % (2 * Math.PI)) - Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * t; }
