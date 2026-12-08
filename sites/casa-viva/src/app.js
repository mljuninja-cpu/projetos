/* Casa Viva — demo fictícia. Interpretação original inspirada na Casa Bom Jesus II
   (Eduardo Souto de Moura, Braga, 2007). Não reproduz plantas nem fotografias. */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { makeTextures, pbr } from './tex.js';

const WA = '351910000000';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const conn = navigator.connection || {};
const cores = navigator.hardwareConcurrency || 4;
const mem = navigator.deviceMemory || 4;
const params = new URLSearchParams(location.search);
const forceLite = params.get('lite') === '1';
const forceQ = params.get('quality');

function pickQuality() {
  if (forceLite || conn.saveData) return 'lite';
  if (forceQ === 'high' || forceQ === 'medium' || forceQ === 'lite') return forceQ;
  if (!fine) {
    if (mem <= 2 || cores <= 2) return 'lite';
    if (cores >= 6 && mem >= 4) return 'high';
    return 'medium';
  }
  if (cores <= 4 || mem <= 4) return 'medium';
  return 'high';
}
const quality = pickQuality();
const Q = {
  lite:   { pr: 1,   shadow: 0,    ibl: false, physical: false, extras: false },
  medium: { pr: 1.5, shadow: 512,  ibl: true,  physical: false, extras: true },
  high:   { pr: 2,   shadow: 1024, ibl: true,  physical: true,  extras: true }
}[quality];
const seg = quality === 'lite' ? 1 : 2;

const ROOMS = [
  { id: 'sala', name: 'Sala', area: '58 m²',
    x: 0.15, z: 4.75, w: 11.90, d: 5.40,
    desc: 'Sala corrida a sul, com uma parede de vidro sobre o terraço e a piscina, lareira a poente e zona de refeições a nascente.' },
  { id: 'cozinha', name: 'Cozinha', area: '16 m²',
    x: 8.30, z: 0.15, w: 3.75, d: 4.40,
    desc: 'Cozinha com bancada em pedra, ilha e uma fresta alta a norte. Abre para a sala por um vão largo.' },
  { id: 'quarto', name: 'Quarto', area: '22 m²',
    x: 0.15, z: 0.15, w: 4.95, d: 4.40,
    desc: 'Quarto principal, mais resguardado a norte, com cama de casal, roupeiro e uma janela estreita sobre o jardim alto.' },
  { id: 'wc', name: 'Casa de banho', area: '12 m²',
    x: 5.25, z: 0.15, w: 2.90, d: 4.40,
    desc: 'Casa de banho com banheira, lavatório e um vão de duche simples, em betão e madeira.' },
  { id: 'terraco', name: 'Terraço', area: '32 m²',
    x: 0.20, z: 10.30, w: 11.80, d: 3.50,
    desc: 'Terraço de madeira sob a laje de betão, virado a sul, com mesa e a descida para a piscina no socalco seguinte.' }
];

const HOUSES = [
  {
    id: 'encosta', name: 'Casa da Encosta', place: 'Braga', typo: 'T3 · 248 m²', price: '1 890 000 €',
    blurb: 'Casa em socalcos com betão de cofragem, terraço a sul e piscina.',
    orchard: true, forest: true,
    palette: {
      concrete: 0x9a958c, concrete2: 0x8d887e, plaster: 0xf0eae0, trim: 0x2a2723,
      oak: 0xc4a06a, teak: 0x8a5a32, stone: 0xcfc6b6, steel: 0x2e2d2b,
      linen: 0xc9c3b6, linen2: 0x8a8e86, grass: 0x5c7348, water: 0x3a6a72,
      bark: 0x4a3728, leaf: 0x3a5a32, soil: 0x6b5a40, canopy: 0xb8b1a4
    }
  },
  {
    id: 'ribeira', name: 'Casa da Ribeira', place: 'Ponte de Lima', typo: 'T3 · 248 m²', price: '1 460 000 €',
    blurb: 'A mesma interpretação, com betão mais claro e madeira de tom quente.',
    orchard: true, forest: false,
    palette: {
      concrete: 0xb7b1a6, concrete2: 0xaaa498, plaster: 0xf6f1e8, trim: 0x3a332c,
      oak: 0xd0a86e, teak: 0xa06a3c, stone: 0xe0d8cc, steel: 0x3a3834,
      linen: 0xddd6c8, linen2: 0x7a6a5a, grass: 0x6a7e58, water: 0x4a7a80,
      bark: 0x5a4030, leaf: 0x4a6a3a, soil: 0x7a684c, canopy: 0xcfc8bc
    }
  },
  {
    id: 'pinhal', name: 'Casa do Pinhal', place: 'Guimarães', typo: 'T3 · 248 m²', price: '1 280 000 €',
    blurb: 'Versão mais terrosa, com pedra, pinhal e um pátio resguardado.',
    orchard: true, forest: true,
    palette: {
      concrete: 0xb29e82, concrete2: 0xa38e72, plaster: 0xefe4d2, trim: 0x3a2c22,
      oak: 0xb08a58, teak: 0x7a4e32, stone: 0xc4b49a, steel: 0x2c241c,
      linen: 0xd4c4a8, linen2: 0x7c4a3a, grass: 0x4a5c38, water: 0x3a5c62,
      bark: 0x3a2a1c, leaf: 0x2f4a2a, soil: 0x6a5238, canopy: 0xc4b49a
    }
  }
];

const VIEWS = {
  sala:     { pos: [8.55, 1.64, 9.40],  target: [4.10, 0.80, 6.90] },
  cozinha:  { pos: [9.85, 1.70, 5.35],  target: [10.25, 0.95, 1.35] },
  quarto:   { pos: [2.65, 1.58, 5.15],  target: [2.15, 0.72, 1.45] },
  wc:       { pos: [6.70, 1.58, 5.15],  target: [6.40, 0.85, 1.50] },
  terraco:  { pos: [8.60, 1.58, 11.40], target: [5.10, 0.48, 14.10] }
};

const HOUSE_CORNERS = [
  [-1.2, -1.2, -3.2], [13.4, -1.2, -3.2], [-1.2, -1.2, 20.0], [13.4, -1.2, 20.0],
  [-1.2, 3.55, -3.2], [13.4, 3.55, -3.2], [-1.2, 3.55, 20.0], [13.4, 3.55, 20.0]
];
const _ovCam = new THREE.PerspectiveCamera(46, 1, 0.2, 200);
const _ovPt = new THREE.Vector3();

const $ = (s, c) => (c || document).querySelector(s);
const $$ = (s, c) => [...(c || document).querySelectorAll(s)];
function waHref(house, room) {
  const msg = room
    ? `Quero visitar esta casa – ${room.toLowerCase()}`
    : `Quero visitar esta casa – ${house.name}, ${house.place}`;
  return `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
}
function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

/* ---------------- materials & mesh helpers ---------------- */
let TEX;
function mats(p) {
  const sh = Q.shadow > 0;
  const conc = pbr(TEX.concrete, p.concrete, { roughness: 0.88, metalness: 0.03, normalScale: new THREE.Vector2(0.55, 0.55) });
  const conc2 = pbr(TEX.concrete, p.concrete2, { roughness: 0.9, metalness: 0.03, normalScale: new THREE.Vector2(0.5, 0.5) });
  const plas = pbr(TEX.plaster, p.plaster, { roughness: 0.78, metalness: 0.02, normalScale: new THREE.Vector2(0.25, 0.25) });
  const oak = pbr(TEX.oak, p.oak, { roughness: 0.55, metalness: 0.04, normalScale: new THREE.Vector2(0.4, 0.4) });
  const teak = pbr(TEX.teak, p.teak, { roughness: 0.5, metalness: 0.05, normalScale: new THREE.Vector2(0.45, 0.45) });
  const stone = pbr(TEX.stone, p.stone, { roughness: 0.42, metalness: 0.06, normalScale: new THREE.Vector2(0.6, 0.6) });
  const linen = pbr(TEX.fabric, p.linen, { roughness: 0.85, metalness: 0, normalScale: new THREE.Vector2(0.35, 0.35) });
  const linen2 = pbr(TEX.fabric, p.linen2, { roughness: 0.85, metalness: 0, normalScale: new THREE.Vector2(0.35, 0.35) });
  const grass = pbr(TEX.grass, p.grass, { roughness: 1, metalness: 0 });
  const steel = new THREE.MeshStandardMaterial({ color: p.steel, roughness: 0.35, metalness: 0.72 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xbfc4c8, roughness: 0.18, metalness: 0.9 });
  const ceramic = new THREE.MeshStandardMaterial({ color: 0xeeeae4, roughness: 0.28, metalness: 0.08 });
  const bark = new THREE.MeshStandardMaterial({ color: p.bark, roughness: 0.92, metalness: 0 });
  const leaf = new THREE.MeshStandardMaterial({ color: p.leaf, roughness: 0.8, metalness: 0 });
  const soil = new THREE.MeshStandardMaterial({ color: p.soil, roughness: 1, metalness: 0 });
  const canopy = pbr(TEX.gravel, p.canopy, { roughness: 0.92, metalness: 0.02 });
  let glass;
  if (Q.physical) {
    glass = new THREE.MeshPhysicalMaterial({
      color: 0xb7c8d4, metalness: 0, roughness: 0.06, transmission: 0.55,
      thickness: 0.06, ior: 1.5, transparent: true, opacity: 0.42,
      envMapIntensity: 1.5, side: THREE.DoubleSide
    });
  } else {
    glass = new THREE.MeshStandardMaterial({
      color: 0xa8c0ce, metalness: 0.15, roughness: 0.08, transparent: true,
      opacity: 0.32, envMapIntensity: 1.35, side: THREE.DoubleSide
    });
  }
  glass.userData.glass = true;
  const water = Q.physical
    ? new THREE.MeshPhysicalMaterial({
        color: p.water, metalness: 0, roughness: 0.08, transmission: 0.55,
        thickness: 0.4, ior: 1.33, transparent: true, opacity: 0.75, envMapIntensity: 1.2
      })
    : new THREE.MeshStandardMaterial({
        color: p.water, metalness: 0.1, roughness: 0.12, transparent: true, opacity: 0.78, envMapIntensity: 1.1
      });
  const shade = new THREE.MeshStandardMaterial({ color: 0xf2e6c9, roughness: 0.6, metalness: 0, emissive: 0x000000, emissiveIntensity: 0 });
  return { conc, conc2, plas, oak, teak, stone, linen, linen2, grass, steel, chrome, ceramic, bark, leaf, soil, canopy, glass, water, shade, _shadow: sh };
}

function rbox(w, h, d, rad = 0.045) {
  return new RoundedBoxGeometry(w, h, d, seg, Math.min(rad, Math.min(w, h, d) * 0.45));
}
function boxUV(geo, w, h, d, tile = 1.15) {
  const uv = geo.attributes.uv;
  if (!uv) return geo;
  const scales = [
    [d / tile, h / tile], [d / tile, h / tile],
    [w / tile, d / tile], [w / tile, d / tile],
    [w / tile, h / tile], [w / tile, h / tile]
  ];
  for (let f = 0; f < 6; f++) {
    for (let i = 0; i < 4; i++) {
      const idx = f * 4 + i;
      if (idx < uv.count) uv.setXY(idx, uv.getX(idx) * scales[f][0], uv.getY(idx) * scales[f][1]);
    }
  }
  uv.needsUpdate = true;
  if (geo.attributes.uv) geo.setAttribute('uv2', uv.clone());
  return geo;
}
function mesh(geo, material, x, y, z, parent, shadow = true) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  if (Q.shadow && shadow) { m.castShadow = true; m.receiveShadow = true; }
  else if (Q.shadow) m.receiveShadow = true;
  parent.add(m);
  return m;
}
function uv2(geo) {
  if (geo.attributes.uv && !geo.attributes.uv2) geo.setAttribute('uv2', geo.attributes.uv);
  return geo;
}

function wallSegs(parent, material, axis, a, b0, b1, h, t, y0, gaps, fade) {
  const sorted = (gaps || []).slice().sort((p, q) => p[0] - q[0]);
  let c = b0;
  const segs = [];
  for (const [g0, g1] of sorted) {
    if (g0 > c + 0.04) segs.push([c, g0]);
    c = Math.max(c, g1);
  }
  if (b1 > c + 0.04) segs.push([c, b1]);
  for (const [s0, s1] of segs) {
    const len = s1 - s0, mid = (s0 + s1) / 2;
    const geo = axis === 'x' ? boxUV(new THREE.BoxGeometry(len, h, t), len, h, t) : boxUV(new THREE.BoxGeometry(t, h, len), t, h, len);
    const m = mesh(geo, material, axis === 'x' ? mid : a, y0 + h / 2, axis === 'x' ? a : mid, parent);
    if (fade) m.userData.fade = fade;
  }
}

function windowPane(parent, trim, glass, axis, a, mid, y, w, h) {
  const frameT = 0.045, depth = 0.08;
  const body = axis === 'x'
    ? mesh(new THREE.BoxGeometry(w, h, 0.03), glass, mid, y, a, parent, false)
    : mesh(new THREE.BoxGeometry(0.03, h, w), glass, a, y, mid, parent, false);
  body.userData.glass = true;
  // slim steel frame
  const bars = [
    [w, 0.03, 0.04, 0, h / 2], [w, 0.03, 0.04, 0, -h / 2],
    [0.03, h, 0.04, -w / 2, 0], [0.03, h, 0.04, w / 2, 0]
  ];
  for (const [bw, bh, bd, ox, oy] of bars) {
    if (axis === 'x') mesh(new THREE.BoxGeometry(bw, bh, bd), trim, mid + ox, y + oy, a, parent, false);
    else mesh(new THREE.BoxGeometry(bd, bh, bw), trim, a, y + oy, mid + ox, parent, false);
  }
}

function addDeck(parent, mat, x0, x1, z0, z1, y) {
  const slatW = 0.11, gap = 0.014, h = 0.03;
  const depth = z1 - z0;
  const n = Math.max(1, Math.floor((x1 - x0) / (slatW + gap)));
  const geo = new THREE.BoxGeometry(slatW, h, depth);
  const inst = new THREE.InstancedMesh(geo, mat, n);
  inst.receiveShadow = Q.shadow > 0;
  inst.castShadow = false;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    dummy.position.set(x0 + slatW / 2 + i * (slatW + gap), y + h / 2, (z0 + z1) / 2);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  parent.add(inst);
  return inst;
}

function shadowDisc(parent, x, z, rx, rz, y = 0.015) {
  if (quality === 'lite') return;
  const mat = new THREE.MeshBasicMaterial({ color: 0x1a1814, transparent: true, opacity: 0.22, depthWrite: false });
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 16), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.scale.set(rx, rz, 1);
  m.renderOrder = 1;
  parent.add(m);
}

function curtain(parent, mat, x, y, z, w, h, rotY = 0) {
  const folds = quality === 'lite' ? 8 : 18;
  const geo = new THREE.PlaneGeometry(w, h, folds, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setZ(i, Math.sin((pos.getX(i) + w / 2) / w * Math.PI * 6) * 0.05);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  parent.add(m);
  return m;
}

function books(parent, x, y, z, wood, n = 5) {
  const cols = [0x7a3a2a, 0x2c3a4a, 0x8a6a3a, 0x3a4a32, 0x5a3a4a, 0xc4b496];
  let ox = 0;
  for (let i = 0; i < n; i++) {
    const w = 0.04 + (i % 3) * 0.01, h = 0.18 + (i % 4) * 0.03, d = 0.14;
    const m = mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.8 }), x + ox, y + h / 2, z, parent, false);
    m.rotation.y = (i % 2 ? 0.04 : -0.03);
    ox += w + 0.006;
  }
}

function plant(parent, x, y, z, leaf, ceramic, s = 1) {
  mesh(new THREE.CylinderGeometry(0.14 * s, 0.11 * s, 0.22 * s, 10), ceramic, x, y + 0.11 * s, z, parent, false);
  mesh(new THREE.SphereGeometry(0.08 * s, 8, 6), new THREE.MeshStandardMaterial({ color: 0x4a3a28, roughness: 1 }), x, y + 0.2 * s, z, parent, false);
  const steps = quality === 'lite' ? 3 : 5;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const leafM = mesh(new THREE.SphereGeometry(0.16 * s, 8, 6), leaf, x + Math.cos(a) * 0.12 * s, y + 0.38 * s + (i % 2) * 0.06 * s, z + Math.sin(a) * 0.12 * s, parent, false);
    leafM.scale.set(1, 0.7, 0.8);
  }
}

function cypress(parent, x, z, s, bark, leaf) {
  mesh(new THREE.CylinderGeometry(0.07 * s, 0.11 * s, 0.55 * s, 7), bark, x, 0.28 * s, z, parent, false);
  for (let i = 0; i < 5; i++) {
    mesh(new THREE.ConeGeometry((0.42 - i * 0.055) * s, 0.95 * s, quality === 'lite' ? 6 : 8), leaf, x, 0.85 * s + i * 0.48 * s, z, parent, false);
  }
}

function fruitTree(parent, x, z, s, bark, leaf) {
  mesh(new THREE.CylinderGeometry(0.08 * s, 0.13 * s, 1.15 * s, 7), bark, x, 0.57 * s, z, parent, true);
  const c = mesh(new THREE.IcosahedronGeometry(0.72 * s, quality === 'lite' ? 0 : 1), leaf, x, 1.4 * s, z, parent, true);
  c.scale.set(1.05, 0.82, 1);
}

function sofa(parent, x, z, rot, linen, linen2, oak) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  mesh(rbox(2.55, 0.38, 0.95, 0.06), linen, 0, 0.28, 0, g);
  mesh(rbox(2.55, 0.62, 0.22, 0.05), linen, 0, 0.62, -0.38, g);
  mesh(rbox(0.18, 0.48, 0.9, 0.04), linen, -1.18, 0.52, 0.02, g);
  mesh(rbox(0.18, 0.48, 0.9, 0.04), linen, 1.18, 0.52, 0.02, g);
  mesh(rbox(0.72, 0.14, 0.7, 0.05), linen2, -0.72, 0.54, 0.06, g);
  mesh(rbox(0.72, 0.14, 0.7, 0.05), linen2, 0.0, 0.54, 0.08, g);
  mesh(rbox(0.72, 0.14, 0.7, 0.05), linen2, 0.72, 0.54, 0.05, g);
  mesh(rbox(0.32, 0.28, 0.28, 0.08), linen2, 0.85, 0.72, 0.05, g);
  // legs
  for (const [lx, lz] of [[-1.1, -0.38], [1.1, -0.38], [-1.1, 0.38], [1.1, 0.38]]) {
    mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.1, 8), oak, lx, 0.06, lz, g, false);
  }
  shadowDisc(parent, x, z, 1.5, 0.7);
}

function loungeChair(parent, x, z, rot, linen, oak) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  mesh(rbox(0.72, 0.12, 0.72, 0.04), linen, 0, 0.38, 0, g);
  mesh(rbox(0.72, 0.55, 0.12, 0.04), linen, 0, 0.68, -0.32, g);
  for (const [lx, lz] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]]) {
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 6), oak, lx, 0.18, lz, g, false);
  }
}

function table(parent, x, y, z, w, d, h, wood) {
  mesh(rbox(w, 0.05, d, 0.02), wood, x, y + h, z, parent);
  const ix = w * 0.42, iz = d * 0.42;
  for (const [lx, lz] of [[-ix, -iz], [ix, -iz], [-ix, iz], [ix, iz]]) {
    mesh(new THREE.CylinderGeometry(0.03, 0.035, h - 0.02, 8), wood, x + lx, y + h / 2, z + lz, parent, false);
  }
  shadowDisc(parent, x, z, w * 0.6, d * 0.6, y + 0.012);
}

function chair(parent, x, z, rot, wood, linen) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  mesh(rbox(0.42, 0.04, 0.42, 0.02), linen, 0, 0.46, 0, g);
  mesh(rbox(0.42, 0.42, 0.05, 0.02), wood, 0, 0.68, -0.19, g);
  for (const [lx, lz] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) {
    mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.44, 6), wood, lx, 0.22, lz, g, false);
  }
}

function bed(parent, x, z, rot, linen, linen2, oak, plas) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  mesh(rbox(1.7, 0.28, 2.15, 0.04), oak, 0, 0.22, 0, g);
  mesh(rbox(1.64, 0.22, 2.08, 0.06), plas, 0, 0.46, 0, g); // mattress
  mesh(rbox(1.58, 0.14, 1.55, 0.08), linen, 0, 0.62, 0.12, g); // duvet
  mesh(rbox(0.7, 0.08, 0.45, 0.05), linen2, 0.2, 0.66, 0.55, g); // throw
  mesh(rbox(0.52, 0.16, 0.36, 0.07), linen, -0.38, 0.72, -0.82, g);
  mesh(rbox(0.52, 0.16, 0.36, 0.07), linen, 0.38, 0.72, -0.82, g);
  mesh(rbox(1.7, 0.62, 0.08, 0.02), oak, 0, 0.55, -1.08, g); // headboard
  shadowDisc(parent, x, z, 1.1, 1.3);
}

function floorLamp(parent, x, z, chrome, shade, nightMats) {
  mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.03, 12), chrome, x, 0.03, z, parent, false);
  mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.55, 8), chrome, x, 0.8, z, parent, false);
  const sh = mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.28, 12, 1, true), shade, x, 1.55, z, parent, false);
  nightMats.push(sh.material);
}

function pendant(parent, x, y, z, chrome, shade, nightMats) {
  mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.45, 6), chrome, x, y + 0.15, z, parent, false);
  const sh = mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.16, 12, 1, true), shade, x, y - 0.15, z, parent, false);
  nightMats.push(sh.material);
}

function faucet(parent, x, y, z, chrome) {
  mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 8), chrome, x, y + 0.09, z, parent, false);
  const arm = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.18, 8), chrome, x, y + 0.18, z + 0.07, parent, false);
  arm.rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.04, 8), chrome, x, y + 0.16, z + 0.16, parent, false);
}

/* ---------------- house ---------------- */
function buildHouse(theme) {
  const p = theme.palette;
  const M = mats(p);
  const root = new THREE.Group();
  const exterior = new THREE.Group(); root.add(exterior);
  const interior = new THREE.Group(); root.add(interior);
  const nightMats = [M.shade];

  const H = 3.15, T = 0.22, TI = 0.12, y0 = 0.0;
  const W = 12.20;

  // floors
  const floorOak = pbr(TEX.oak, p.oak, { roughness: 0.5, metalness: 0.04, aoMap: TEX.ao, aoMapIntensity: 0.85, normalScale: new THREE.Vector2(0.35, 0.35) });
  const fSala = boxUV(new THREE.BoxGeometry(11.90, 0.06, 5.40), 11.90, 0.06, 5.40, 0.9);
  mesh(fSala, floorOak, 6.10, 0.03, 7.45, interior).receiveShadow = true;
  const fPriv = boxUV(new THREE.BoxGeometry(11.90, 0.06, 4.40), 11.90, 0.06, 4.40, 0.9);
  mesh(fPriv, floorOak, 6.10, 0.03, 2.35, interior).receiveShadow = true;

  // exterior walls — banded concrete, north almost solid with recessed porch
  wallSegs(exterior, M.conc, 'x', 0, 0, W, H, T, y0, [[1.15, 2.55]]); // norte, porta
  wallSegs(exterior, M.conc, 'z', 0, 0, 10.20, H, T, y0, []); // oeste
  wallSegs(exterior, M.conc, 'z', W, 0, 10.20, H, T, y0, [[6.2, 8.4]]); // este, fresta sala
  // sul: apenas ombreiras de betão, o vão é vidro
  wallSegs(exterior, M.conc, 'x', 10.20, 0, W, H, T, y0, [[0.45, 11.75]]);
  // interior: faixa norte/sul
  wallSegs(interior, M.plas, 'x', 4.65, 0, W, H, TI, y0, [[2.05, 3.25], [6.15, 7.25], [9.15, 10.55]]);
  wallSegs(interior, M.plas, 'z', 5.15, 0, 4.65, H, TI, y0, []);
  wallSegs(interior, M.plas, 'z', 8.20, 0, 4.65, H, TI, y0, []);

  // ombreiras de madeira nos vãos
  for (const [x, z, w, axis] of [
    [2.65, 4.65, 1.2, 'x'], [6.70, 4.65, 1.1, 'x'], [9.85, 4.65, 1.4, 'x'],
    [1.85, 0.02, 1.4, 'x']
  ]) {
    const geo = axis === 'x' ? new THREE.BoxGeometry(w, 0.07, 0.18) : new THREE.BoxGeometry(0.18, 0.07, w);
    mesh(geo, M.oak, x, 0.08, z, interior, false);
  }

  // janelas estreitas a norte (quarto, wc, cozinha) e fresta este
  windowPane(exterior, M.steel, M.glass, 'x', 0.04, 2.6, 1.7, 1.5, 1.15);
  windowPane(exterior, M.steel, M.glass, 'x', 0.04, 6.7, 1.55, 0.9, 0.9);
  windowPane(exterior, M.steel, M.glass, 'x', 0.04, 10.1, 1.85, 1.6, 0.55); // fresta alta cozinha
  windowPane(exterior, M.steel, M.glass, 'z', W - 0.04, 7.3, 1.6, 2.0, 1.5);

  // parede de vidro a sul (sala)
  const glassW = 11.3, glassH = 2.85;
  const gWall = mesh(new THREE.BoxGeometry(glassW, glassH, 0.04), M.glass, 6.10, 1.50, 10.18, exterior, false);
  gWall.userData.glass = true;
  // montantes
  for (const x of [0.55, 3.2, 6.10, 9.0, 11.65]) {
    mesh(new THREE.BoxGeometry(0.04, glassH, 0.06), M.steel, x, 1.50, 10.18, exterior, false);
  }
  mesh(new THREE.BoxGeometry(glassW, 0.04, 0.06), M.steel, 6.10, 1.50 + glassH / 2, 10.18, exterior, false);
  mesh(new THREE.BoxGeometry(glassW, 0.04, 0.06), M.steel, 6.10, 1.50 - glassH / 2, 10.18, exterior, false);
  // porta de correr ligeiramente desencontrada
  mesh(new THREE.BoxGeometry(2.2, glassH - 0.08, 0.04), M.glass, 7.4, 1.50, 10.26, exterior, false).userData.glass = true;

  // porche norte (recesso)
  mesh(new THREE.BoxGeometry(1.6, 0.18, 1.4), M.conc, 1.85, H + 0.05, -0.5, exterior);
  mesh(new THREE.BoxGeometry(0.18, H, 1.2), M.conc, 1.15, H / 2, -0.55, exterior);
  mesh(new THREE.BoxGeometry(0.18, H, 1.2), M.conc, 2.55, H / 2, -0.55, exterior);
  // porta de entrada
  mesh(new THREE.BoxGeometry(1.15, 2.35, 0.08), M.teak, 1.85, 1.22, 0.08, interior, false);
  mesh(new THREE.BoxGeometry(0.02, 0.28, 0.04), M.steel, 2.28, 1.22, 0.14, interior, false);

  // laje / telhado plano + faixa de gravilha (quinta fachada)
  const roof = mesh(boxUV(new THREE.BoxGeometry(12.8, 0.2, 10.7), 12.8, 0.2, 10.7, 1.2), M.conc2, 6.1, H + 0.22, 5.15, exterior);
  roof.userData.fade = 'roof';
  const gravel = mesh(boxUV(new THREE.BoxGeometry(12.4, 0.05, 10.3), 12.4, 0.05, 10.3, 1.0), M.canopy, 6.1, H + 0.34, 5.15, exterior, false);
  gravel.userData.fade = 'roof';
  // cobertura do terraço
  const canopy = mesh(boxUV(new THREE.BoxGeometry(12.6, 0.16, 3.7), 12.6, 0.16, 3.7, 1.2), M.conc, 6.1, 2.95, 12.05, exterior);
  canopy.userData.fade = 'roof';
  for (const [x, z] of [[0.35, 13.55], [11.85, 13.55]]) {
    mesh(new THREE.BoxGeometry(0.22, 2.85, 0.22), M.conc, x, 1.42, z, exterior);
  }

  // terraço: pavimento de madeira
  addDeck(interior, M.teak, 0.25, 11.95, 10.28, 13.80, 0.0);
  // guarda-corpo leve no bordo sul do terraço (abertura central para escadas)
  const rail = M.steel;
  const kick = pbr(TEX.stone, p.stone, { roughness: 0.7 });
  function railRun(axis, a, b0, b1) {
    const postR = 0.014, postH = 0.92;
    const step = 0.38;
    for (let t = b0; t <= b1 + 0.001; t += step) {
      const u = Math.min(t, b1);
      if (axis === 'x') mesh(new THREE.CylinderGeometry(postR, postR, postH, 6), rail, u, 0.16 + postH / 2, a, interior, false);
      else mesh(new THREE.CylinderGeometry(postR, postR, postH, 6), rail, a, 0.16 + postH / 2, u, interior, false);
    }
    const len = b1 - b0, mid = (b0 + b1) / 2;
    const bar = (y, th = 0.03) => {
      const geo = axis === 'x' ? new THREE.BoxGeometry(len, th, th) : new THREE.BoxGeometry(th, th, len);
      mesh(geo, rail, axis === 'x' ? mid : a, y, axis === 'x' ? a : mid, interior, false);
    };
    bar(1.02); bar(0.58, 0.02);
    const kgeo = axis === 'x' ? new THREE.BoxGeometry(len, 0.12, 0.04) : new THREE.BoxGeometry(0.04, 0.12, len);
    mesh(kgeo, kick, axis === 'x' ? mid : a, 0.14, axis === 'x' ? a : mid, interior, false);
  }
  railRun('x', 13.80, 0.25, 5.15);
  railRun('x', 13.80, 7.15, 11.95);
  railRun('z', 0.25, 10.35, 13.80);
  railRun('z', 11.95, 10.35, 13.80);

  // escadas para o socalco da piscina
  for (let i = 0; i < 5; i++) {
    mesh(new THREE.BoxGeometry(1.8, 0.12, 0.42), M.conc, 6.15, -0.06 - i * 0.22, 13.95 + i * 0.38, exterior);
  }

  /* ----- mobiliário ----- */
  // QUARTO  (centro ~ 2.62, 2.35)
  bed(interior, 2.15, 1.52, 0, M.linen, M.linen2, M.oak, M.ceramic);
  mesh(rbox(0.45, 0.48, 0.4, 0.03), M.oak, 0.70, 0.30, 0.70, interior);
  mesh(rbox(0.45, 0.48, 0.4, 0.03), M.oak, 3.60, 0.30, 0.70, interior);
  mesh(rbox(0.16, 0.38, 0.16, 0.02), M.ceramic, 0.70, 0.74, 0.70, interior, false);
  mesh(rbox(0.16, 0.38, 0.16, 0.02), M.ceramic, 3.60, 0.74, 0.70, interior, false);
  nightMats.push(...interior.children.filter(() => false));
  // abajures
  const s1 = mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.14, 10, 1, true), M.shade, 0.70, 1.02, 0.70, interior, false);
  const s2 = mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.14, 10, 1, true), M.shade, 3.60, 1.02, 0.70, interior, false);
  nightMats.push(s1.material, s2.material);
  mesh(rbox(0.55, 2.15, 1.7, 0.02), M.oak, 4.55, 1.12, 2.4, interior); // roupeiro
  mesh(new THREE.BoxGeometry(0.02, 1.5, 0.02), M.steel, 4.28, 1.1, 2.4, interior, false);
  mesh(new THREE.BoxGeometry(1.6, 0.02, 1.1), pbr(TEX.fabric, 0x6a4a32, { roughness: 1 }), 2.15, 0.07, 1.7, interior, false);
  plant(interior, 0.55, 0.06, 4.05, M.leaf, M.ceramic, 0.9);
  if (Q.extras) curtain(interior, M.linen, 2.6, 1.7, 0.22, 1.7, 2.2, 0);

  // WC  (centro ~ 6.70, 2.35)
  mesh(rbox(1.45, 0.52, 0.72, 0.08), M.ceramic, 6.05, 0.32, 0.72, interior);
  mesh(rbox(1.3, 0.06, 0.58, 0.04), new THREE.MeshStandardMaterial({ color: 0xc5d8e0, roughness: 0.12, metalness: 0.12 }), 6.05, 0.58, 0.72, interior, false);
  // lavatório
  mesh(rbox(0.9, 0.12, 0.42, 0.03), M.stone, 7.55, 0.88, 2.35, interior);
  mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.7, 8), M.chrome, 7.55, 0.42, 2.35, interior, false);
  mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.08, 16), M.ceramic, 7.55, 0.96, 2.35, interior, false);
  faucet(interior, 7.55, 0.96, 2.22, M.chrome);
  mesh(new THREE.BoxGeometry(0.7, 0.85, 0.03), new THREE.MeshStandardMaterial({ color: 0xcfe0ea, metalness: 0.55, roughness: 0.08, envMapIntensity: 1.4 }), 7.55, 1.55, 2.12, interior, false);
  // sanita
  mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.4, 12), M.ceramic, 5.65, 0.26, 2.5, interior);
  mesh(rbox(0.36, 0.4, 0.18, 0.04), M.ceramic, 5.65, 0.55, 2.28, interior);
  // duche (canto nordeste, longe da porta)
  mesh(new THREE.BoxGeometry(0.03, 2.05, 1.15), M.glass, 7.05, 1.1, 1.55, interior, false).userData.glass = true;
  mesh(new THREE.BoxGeometry(0.9, 0.02, 1.1), M.stone, 7.55, 0.07, 0.85, interior, false);
  mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 6), M.chrome, 7.85, 1.7, 0.7, interior, false);
  mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 12), M.chrome, 7.85, 2.05, 0.7, interior, false);
  // toalha
  mesh(rbox(0.12, 0.55, 0.32, 0.02), M.linen, 5.55, 1.15, 1.15, interior, false);
  plant(interior, 7.85, 0.06, 0.55, M.leaf, M.ceramic, 0.7);

  // SALA  (0.15-12.05, 4.75-10.15)
  sofa(interior, 3.15, 6.35, 0, M.linen, M.linen2, M.oak); // faces +z (sul / vidro)
  mesh(new THREE.BoxGeometry(3.4, 0.02, 2.4), pbr(TEX.fabric, 0x8a4a32, { roughness: 1 }), 3.15, 0.075, 7.55, interior, false);
  table(interior, 3.15, 0.06, 7.55, 1.15, 0.7, 0.32, M.oak);
  if (Q.extras) {
    books(interior, 2.85, 0.43, 7.55, M.oak, 4);
    mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.07, 12), M.ceramic, 3.45, 0.46, 7.7, interior, false);
  }
  loungeChair(interior, 5.15, 7.85, -0.6, M.linen2, M.oak);
  // lareira a oeste
  mesh(rbox(0.42, 1.55, 1.7, 0.02), M.conc2, 0.55, 0.85, 7.4, interior);
  mesh(new THREE.BoxGeometry(0.2, 0.7, 0.9), new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 0.9 }), 0.68, 0.62, 7.4, interior, false);
  mesh(new THREE.BoxGeometry(0.08, 0.05, 0.35), M.oak, 0.72, 0.3, 7.25, interior, false);
  mesh(new THREE.BoxGeometry(0.08, 0.05, 0.3), M.oak, 0.72, 0.3, 7.55, interior, false);
  // aparador + arte
  mesh(rbox(0.4, 0.62, 1.8, 0.03), M.oak, 0.55, 0.37, 9.15, interior);
  if (Q.extras) books(interior, 0.50, 0.70, 9.0, M.oak, 6);
  mesh(new THREE.BoxGeometry(0.04, 0.7, 1.1), new THREE.MeshStandardMaterial({ color: 0x6a5840, roughness: 0.7 }), 0.32, 1.55, 9.15, interior, false);
  // jantar a nascente
  table(interior, 9.35, 0.06, 7.55, 1.85, 0.95, 0.74, M.oak);
  chair(interior, 9.35, 6.85, 0, M.oak, M.linen);
  chair(interior, 9.35, 8.25, Math.PI, M.oak, M.linen);
  chair(interior, 8.55, 7.55, Math.PI / 2, M.oak, M.linen);
  chair(interior, 10.15, 7.55, -Math.PI / 2, M.oak, M.linen);
  plant(interior, 11.45, 0.06, 5.15, M.leaf, M.ceramic, 1.15);
  plant(interior, 0.70, 0.06, 5.15, M.leaf, M.ceramic, 0.85);
  floorLamp(interior, 5.35, 5.25, M.chrome, M.shade, nightMats);
  pendant(interior, 9.35, 2.45, 7.55, M.chrome, M.shade, nightMats);
  if (Q.extras) {
    curtain(interior, M.linen, 2.2, 1.7, 10.02, 3.2, 2.5, 0);
    curtain(interior, M.linen, 10.2, 1.7, 10.02, 2.6, 2.5, 0);
  }

  // COZINHA
  // bancada leste
  mesh(boxUV(new THREE.BoxGeometry(0.62, 0.88, 3.6), 0.62, 0.88, 3.6, 0.7), M.oak, 11.55, 0.50, 2.35, interior);
  mesh(new THREE.BoxGeometry(0.66, 0.05, 3.64), M.stone, 11.55, 0.96, 2.35, interior);
  // bancada norte
  mesh(boxUV(new THREE.BoxGeometry(2.2, 0.88, 0.62), 2.2, 0.88, 0.62, 0.7), M.oak, 9.85, 0.50, 0.55, interior);
  mesh(new THREE.BoxGeometry(2.24, 0.05, 0.66), M.stone, 9.85, 0.96, 0.55, interior);
  // lava-loiça
  mesh(new THREE.BoxGeometry(0.42, 0.08, 0.32), new THREE.MeshStandardMaterial({ color: 0x9aa0a4, metalness: 0.4, roughness: 0.25 }), 11.55, 0.98, 1.5, interior, false);
  faucet(interior, 11.55, 0.98, 1.38, M.chrome);
  // placa
  mesh(new THREE.BoxGeometry(0.55, 0.03, 0.5), new THREE.MeshStandardMaterial({ color: 0x1a1a1c, metalness: 0.5, roughness: 0.25 }), 11.55, 1.00, 2.6, interior, false);
  for (const z of [2.45, 2.75]) for (const dz of [0]) {
    mesh(new THREE.TorusGeometry(0.09, 0.008, 8, 16), M.steel, 11.45, 1.02, z, interior, false).rotation.x = Math.PI / 2;
    mesh(new THREE.TorusGeometry(0.09, 0.008, 8, 16), M.steel, 11.65, 1.02, z, interior, false).rotation.x = Math.PI / 2;
  }
  // frigorífico
  mesh(rbox(0.62, 1.95, 0.6, 0.02), new THREE.MeshStandardMaterial({ color: 0xe4e4e0, metalness: 0.3, roughness: 0.35 }), 11.55, 1.04, 3.85, interior);
  mesh(new THREE.BoxGeometry(0.02, 0.7, 0.02), M.steel, 11.23, 1.2, 3.85, interior, false);
  // armários aéreos
  mesh(rbox(0.34, 0.7, 2.2, 0.02), M.oak, 11.65, 2.20, 2.2, interior);
  // ilha
  mesh(rbox(1.45, 0.88, 0.78, 0.03), M.oak, 9.55, 0.50, 2.85, interior);
  mesh(rbox(1.50, 0.05, 0.82, 0.015), M.stone, 9.55, 0.96, 2.85, interior);
  if (Q.extras) {
    mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 10), M.ceramic, 9.25, 1.06, 2.85, interior, false);
    mesh(rbox(0.28, 0.04, 0.18, 0.01), M.oak, 9.85, 1.02, 2.7, interior, false);
  }
  // bancos da ilha (lado da sala / vão)
  chair(interior, 9.15, 3.45, Math.PI, M.oak, M.linen);
  chair(interior, 9.95, 3.45, Math.PI, M.oak, M.linen);
  pendant(interior, 9.55, 2.45, 2.85, M.chrome, M.shade, nightMats);
  plant(interior, 8.65, 0.06, 0.55, M.leaf, M.ceramic, 0.7);

  // TERRAÇO
  table(interior, 4.6, 0.06, 11.85, 1.5, 0.85, 0.72, M.teak);
  chair(interior, 4.6, 11.25, 0, M.teak, M.linen);
  chair(interior, 4.6, 12.45, Math.PI, M.teak, M.linen);
  chair(interior, 3.85, 11.85, Math.PI / 2, M.teak, M.linen);
  chair(interior, 5.35, 11.85, -Math.PI / 2, M.teak, M.linen);
  plant(interior, 1.0, 0.06, 13.15, M.leaf, M.ceramic, 1.0);
  plant(interior, 11.2, 0.06, 13.15, M.leaf, M.ceramic, 1.0);
  plant(interior, 1.0, 0.06, 10.7, M.leaf, M.ceramic, 0.8);
  plant(interior, 11.2, 0.06, 10.7, M.leaf, M.ceramic, 0.8);
  pendant(interior, 4.6, 2.55, 11.85, M.chrome, M.shade, nightMats);

  /* ----- socalcos e lote ----- */
  const ground = new THREE.Group(); root.add(ground);
  // jardim alto a norte
  mesh(uv2(boxUV(new THREE.BoxGeometry(36, 0.3, 10), 36, 0.3, 10, 4)), M.grass, 6, 1.25, -6.2, ground).castShadow = false;
  mesh(new THREE.BoxGeometry(36, 1.4, 0.4), M.conc, 6, 0.7, -1.25, ground); // muro de contenção norte
  // piso da casa / caminho
  mesh(new THREE.BoxGeometry(16, 0.2, 3.2), M.conc2, 6.1, -0.08, -1.4, ground);
  // pequeno tanque à entrada
  mesh(new THREE.BoxGeometry(2.6, 0.3, 1.4), M.conc, 5.4, 0.1, -1.5, ground);
  mesh(new THREE.BoxGeometry(2.2, 0.12, 1.05), M.water, 5.4, 0.22, -1.5, ground, false);
  // socalco da piscina (mais baixo)
  mesh(uv2(boxUV(new THREE.BoxGeometry(18, 0.35, 7.2), 18, 0.35, 7.2, 1.2)), M.conc2, 6.1, -1.28, 16.6, ground);
  mesh(new THREE.BoxGeometry(18, 1.5, 0.35), M.conc, 6.1, -0.55, 13.55, ground); // contenção sob o terraço
  // vaso da piscina
  mesh(new THREE.BoxGeometry(8.2, 0.9, 4.0), M.stone, 6.1, -1.15, 16.7, ground);
  const water = mesh(new THREE.BoxGeometry(7.4, 0.12, 3.3), M.water, 6.1, -0.72, 16.7, ground, false);
  water.userData.water = true;
  // jardim baixo / pomar
  mesh(uv2(boxUV(new THREE.BoxGeometry(40, 0.3, 16), 40, 0.3, 16, 4)), M.grass, 6, -2.25, 24.5, ground).castShadow = false;
  mesh(new THREE.BoxGeometry(40, 1.3, 0.4), M.conc, 6, -1.6, 20.1, ground);
  // relvado geral de fundo (grande, para a câmara afastada)
  const farGrass = mesh(uv2(boxUV(new THREE.BoxGeometry(80, 0.2, 80), 80, 0.2, 80, 4)), M.grass, 6, -2.45, 8, ground);
  farGrass.castShadow = false;

  // vegetação
  cypress(ground, 0.2, -2.6, 1.35, M.bark, M.leaf);
  cypress(ground, 1.1, -3.3, 1.55, M.bark, M.leaf);
  cypress(ground, 2.2, -2.9, 1.2, M.bark, M.leaf);
  if (theme.forest) {
    fruitTree(ground, -2.4, -4.5, 1.3, M.bark, M.leaf);
    fruitTree(ground, 11.8, -4.2, 1.1, M.bark, M.leaf);
    fruitTree(ground, 13.6, 3.2, 1.2, M.bark, M.leaf);
    fruitTree(ground, -2.8, 6.5, 1.0, M.bark, M.leaf);
  }
  if (theme.orchard) {
    fruitTree(ground, 2.2, 22.5, 1.15, M.bark, M.leaf);
    fruitTree(ground, 6.4, 23.4, 1.35, M.bark, M.leaf);
    fruitTree(ground, 10.5, 22.2, 1.1, M.bark, M.leaf);
    fruitTree(ground, 8.2, 25.0, 0.95, M.bark, M.leaf);
  }
  plant(ground, 3.4, -1.05, 15.2, M.leaf, M.ceramic, 1.1);
  plant(ground, 8.9, -1.05, 15.2, M.leaf, M.ceramic, 1.0);
  plant(ground, 0.6, -1.05, 18.4, M.leaf, M.ceramic, 0.9);
  plant(ground, 11.6, -1.05, 18.4, M.leaf, M.ceramic, 0.9);

  // hotspots no chão de cada divisão
  const spots = new THREE.Group(); root.add(spots);
  for (const r of ROOMS) {
    const g = new THREE.Group();
    g.position.set(r.x + r.w / 2, 0.09, r.z + r.d / 2);
    g.userData.room = r.id;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 8, 24), new THREE.MeshStandardMaterial({ color: 0xc4a36a, roughness: 0.4, metalness: 0.3, emissive: 0xc4a36a, emissiveIntensity: 0.15 }));
    ring.rotation.x = Math.PI / 2;
    ring.userData.room = r.id;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.26, 20), new THREE.MeshStandardMaterial({ color: 0x1a1916, transparent: true, opacity: 0.45 }));
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.01;
    disc.userData.room = r.id;
    g.add(ring, disc);
    spots.add(g);
  }

  root.traverse((o) => {
    if (o.isMesh && o.userData.fade && o.material) o.material = o.material.clone();
  });
  // clone glass/shade that were shared into nightMats already
  root.userData = { nightMats, spots, glass: M.glass, water: M.water };
  return root;
}

/* ---------------- visualizador ---------------- */
const stage = $('#stage');
const canvas = $('#view');
const panel = $('#panel');
const labelsEl = $('#labels');
let renderer, scene, camera, controls, houseGrp, sun, hemi, fill, lamps = [];
let skyObj, envDay, envNight, sunDir = new THREE.Vector3();
let currentHouse = HOUSES[0];
let mode = 'overview';
let flying = false;
let night = false;
let fadeT = 1, fadeGoal = 1;
let look = null;
let lastTick = performance.now();
let webglOk = true;
let lastAspect = 0;
const tweens = [];

function tweenVal(a, b, dur, fn, done) {
  tweens.push({ a, b, dur: reduce ? Math.min(0.18, dur) : dur, t: 0, fn, done });
}

function stageAspect() {
  return stage.clientWidth / Math.max(1, stage.clientHeight);
}
function overviewFov(aspect) {
  if (aspect < 0.55) return 60;
  if (aspect < 0.85) return 56;
  return 46;
}

function makeEnvFromSky(nightMode) {
  const sky = new Sky();
  sky.scale.setScalar(200);
  const u = sky.material.uniforms;
  const s = new THREE.Vector3();
  if (nightMode) {
    u['turbidity'].value = 2;
    u['rayleigh'].value = 0.25;
    u['mieCoefficient'].value = 0.012;
    u['mieDirectionalG'].value = 0.7;
    s.setFromSphericalCoords(1, THREE.MathUtils.degToRad(98), THREE.MathUtils.degToRad(145));
  } else {
    u['turbidity'].value = 2.4;
    u['rayleigh'].value = 1.8;
    u['mieCoefficient'].value = 0.005;
    u['mieDirectionalG'].value = 0.72;
    s.setFromSphericalCoords(1, THREE.MathUtils.degToRad(62), THREE.MathUtils.degToRad(145));
  }
  u['sunPosition'].value.copy(s);
  const sc = new THREE.Scene();
  sc.add(sky);
  const ground = new THREE.Mesh(
    new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: nightMode ? 0x0b0e0a : 0x3e4f32, side: THREE.BackSide })
  );
  sc.add(ground);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(sc, 0, 0.1, 24).texture;
  pmrem.dispose();
  sky.geometry.dispose();
  sky.material.dispose();
  return { tex, sun: s.clone() };
}

function setupSky() {
  skyObj = new Sky();
  skyObj.scale.setScalar(180);
  scene.add(skyObj);
  if (Q.ibl) {
    const d = makeEnvFromSky(false);
    const n = makeEnvFromSky(true);
    envDay = d.tex; envNight = n.tex;
    sunDir.copy(d.sun);
    scene.environment = envDay;
    scene.environmentIntensity = 0.72;
  } else {
    sunDir.setFromSphericalCoords(1, THREE.MathUtils.degToRad(62), THREE.MathUtils.degToRad(145));
  }
  applySkyUniforms(false);
}

function applySkyUniforms(isNight) {
  if (!skyObj) return;
  const u = skyObj.material.uniforms;
  if (isNight) {
    u['turbidity'].value = 2;
    u['rayleigh'].value = 0.22;
    u['mieCoefficient'].value = 0.012;
    sunDir.setFromSphericalCoords(1, THREE.MathUtils.degToRad(98), THREE.MathUtils.degToRad(145));
  } else {
    u['turbidity'].value = 2.4;
    u['rayleigh'].value = 1.8;
    u['mieCoefficient'].value = 0.005;
    sunDir.setFromSphericalCoords(1, THREE.MathUtils.degToRad(62), THREE.MathUtils.degToRad(145));
  }
  u['sunPosition'].value.copy(sunDir);
}

function makeLights() {
  hemi = new THREE.HemisphereLight(0xd7e4ee, 0x5a5348, 0.45);
  scene.add(hemi);
  fill = new THREE.AmbientLight(0xfff6ea, 0.06);
  scene.add(fill);
  sun = new THREE.DirectionalLight(0xffe4b8, 1.55);
  sun.position.copy(sunDir).multiplyScalar(28).add(new THREE.Vector3(6, 0, 6));
  sun.target.position.set(6, 0, 8);
  scene.add(sun.target, sun);
  if (Q.shadow) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(Q.shadow, Q.shadow);
    const s = 22;
    sun.shadow.camera.left = sun.shadow.camera.bottom = -s;
    sun.shadow.camera.right = sun.shadow.camera.top = s;
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 60;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.04;
  }
  const pts = [
    [3.2, 2.25, 7.2], [9.35, 2.15, 7.55], [9.55, 2.15, 2.85],
    [2.15, 1.7, 2.05], [4.6, 2.2, 11.85]
  ];
  for (const [x, y, z] of pts) {
    const l = new THREE.PointLight(0xffd6a8, 0, 8.5, 1.6);
    l.position.set(x, y, z);
    scene.add(l);
    lamps.push(l);
  }
}

function applyDayNight(n, instant) {
  night = n;
  document.body.classList.toggle('is-night', night);
  $('#btn-day').textContent = night ? 'Dia' : 'Noite';
  $('#btn-day').setAttribute('aria-pressed', night);
  applySkyUniforms(night);
  const to = night
    ? { hemi: 0.12, fill: 0.05, sun: 0.08, bg: 0x070a12, fog: 0x0a1018, lamp: quality === 'lite' ? 0.7 : 2.6, em: 1.7, env: 0.18, exp: 0.65 }
    : { hemi: 0.38, fill: 0.05, sun: 1.55, bg: 0x8fa9bb, fog: 0xa8bbc8, lamp: 0, em: 0, env: 0.72, exp: 0.82 };
  const set = (k) => {
    hemi.intensity = k.hemi; fill.intensity = k.fill; sun.intensity = k.sun;
    if (scene.background && scene.background.isColor) scene.background.setHex(k.bg);
    if (scene.fog) scene.fog.color.setHex(k.fog);
    lamps.forEach((l) => { l.intensity = k.lamp; });
    if (renderer) renderer.toneMappingExposure = k.exp;
    if (scene.environment) scene.environmentIntensity = k.env;
    if (Q.ibl) scene.environment = night ? envNight : envDay;
    if (houseGrp) {
      houseGrp.userData.nightMats.forEach((m) => { m.emissive = new THREE.Color(0xfff0c8); m.emissiveIntensity = k.em; });
      if (houseGrp.userData.glass) { houseGrp.userData.glass.emissive = new THREE.Color(0xffe8b0); houseGrp.userData.glass.emissiveIntensity = k.em * 0.28; }
    }
    sun.position.copy(sunDir).multiplyScalar(28).add(new THREE.Vector3(6, 0, 6));
  };
  if (instant || reduce) set(to);
  else {
    const from = { hemi: hemi.intensity, fill: fill.intensity, sun: sun.intensity, lamp: lamps[0]?.intensity || 0, exp: renderer.toneMappingExposure, env: scene.environmentIntensity || 1 };
    tweenVal(0, 1, 0.85, (k) => {
      const L = (a, b) => a + (b - a) * k;
      hemi.intensity = L(from.hemi, to.hemi);
      fill.intensity = L(from.fill, to.fill);
      sun.intensity = L(from.sun, to.sun);
      lamps.forEach((l) => { l.intensity = L(from.lamp, to.lamp); });
      renderer.toneMappingExposure = L(from.exp, to.exp);
      scene.environmentIntensity = L(from.env, to.env);
      scene.background.lerpColors(new THREE.Color(night ? 0xb9c9d4 : 0x070a12), new THREE.Color(to.bg), k);
      if (scene.fog) scene.fog.color.copy(scene.background);
    }, () => set(to));
  }
}

function setCutaway(on) {
  fadeGoal = on ? 0 : 1;
  if (reduce) fadeT = fadeGoal;
}
function applyFade(t) {
  if (!houseGrp) return;
  houseGrp.traverse((o) => {
    if (!o.isMesh || !o.userData.fade) return;
    const m = o.material;
    m.transparent = true;
    m.opacity = t;
    m.depthWrite = t > 0.6;
    o.visible = t > 0.04;
  });
}

function loadHouse(house, keepView) {
  if (houseGrp) {
    scene.remove(houseGrp);
    houseGrp.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        [].concat(o.material).forEach((m) => { if (m && m.dispose && !m.map) {/* shared maps kept */} });
      }
    });
  }
  currentHouse = house;
  houseGrp = buildHouse(house);
  scene.add(houseGrp);
  applyFade(mode === 'overview' ? 1 : fadeT);
  $$('.hcard').forEach((c) => {
    const on = c.dataset.id === house.id;
    c.classList.toggle('is-on', on);
    c.setAttribute('aria-pressed', on);
  });
  $('#house-kicker').textContent = `${house.name} · ${house.place}`;
  if (!keepView) goOverview(true);
  buildLabels();
  applyDayNight(night, true);
}

function buildLabels() {
  labelsEl.innerHTML = '';
  for (const r of ROOMS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pin';
    b.dataset.room = r.id;
    const narrow = stageAspect() < 0.85;
    const label = (narrow && r.id === 'wc') ? 'W.C.' : r.name;
    b.setAttribute('aria-label', r.name);
    b.innerHTML = `<span>${label}</span>`;
    b.addEventListener('click', (e) => { e.stopPropagation(); enterRoom(r.id); });
    labelsEl.appendChild(b);
  }
}

const _v = new THREE.Vector3();
function updateLabels() {
  const show = mode === 'overview' && !flying;
  labelsEl.style.opacity = show ? '1' : '0';
  labelsEl.style.pointerEvents = show ? 'auto' : 'none';
  if (!show) return;
  const w = stage.clientWidth, h = stage.clientHeight;
  $$('.pin', labelsEl).forEach((el) => {
    const r = ROOMS.find((x) => x.id === el.dataset.room);
    const yPin = r.id === 'terraco' ? 2.85 : 3.28;
    _v.set(r.x + r.w / 2, yPin, r.z + r.d / 2).project(camera);
    const x = (_v.x * 0.5 + 0.5) * w, y = (-_v.y * 0.5 + 0.5) * h;
    const topSafe = Math.min(h * 0.16, 148);
    const botSafe = Math.min(h * 0.11, 96);
    const vis = _v.z < 1 && x > 14 && x < w - 14 && y > topSafe && y < h - botSafe;
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%,-80%)`;
    el.style.visibility = vis ? 'visible' : 'hidden';
  });
}

function overviewView() {
  const w = stage.clientWidth, h = Math.max(1, stage.clientHeight);
  const aspect = w / h;
  const fovDeg = overviewFov(aspect);
  const target = new THREE.Vector3(6.1, 0.6, 8.2);
  const az = 0.78;
  const el = aspect < 0.85 ? 0.50 : 0.34;
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const xLim = aspect < 0.85 ? 0.90 : 0.88;
  const yMax = aspect < 0.85 ? 0.68 : 0.80;
  const yMin = aspect < 0.85 ? -0.82 : -0.84;
  _ovCam.fov = fovDeg; _ovCam.aspect = aspect; _ovCam.near = 0.2; _ovCam.far = 250;
  _ovCam.updateProjectionMatrix();
  let dist = 12, pos = target.clone().addScaledVector(dir, dist);
  for (let i = 0; i < 40; i++) {
    pos = target.clone().addScaledVector(dir, dist);
    _ovCam.position.copy(pos); _ovCam.lookAt(target); _ovCam.updateMatrixWorld(true);
    let fits = true;
    for (const c of HOUSE_CORNERS) {
      _ovPt.set(c[0], c[1], c[2]).project(_ovCam);
      if (_ovPt.z > 1 || _ovPt.x < -xLim || _ovPt.x > xLim || _ovPt.y < yMin || _ovPt.y > yMax) { fits = false; break; }
    }
    if (fits) break;
    dist += 0.7;
  }
  _ovCam.position.copy(pos); _ovCam.lookAt(target); _ovCam.updateMatrixWorld(true);
  const mid = _ovPt.set(6.1, 1.4, 8.5).project(_ovCam);
  const wantY = (yMin + yMax) / 2;
  const worldPerNdc = dist * Math.tan((fovDeg * Math.PI / 180) / 2);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(_ovCam.quaternion).normalize();
  const shift = -(wantY - mid.y) * worldPerNdc;
  pos.addScaledVector(up, shift);
  target.addScaledVector(up, shift);
  return { pos: [pos.x, pos.y, pos.z], target: [target.x, target.y, target.z] };
}

function applyCameraFov() {
  if (!camera) return;
  const aspect = stageAspect();
  camera.fov = overviewFov(aspect);
  camera.aspect = aspect;
  camera.near = 0.12;
  camera.far = 220;
  camera.updateProjectionMatrix();
}
function applyOrbitLimits() {
  if (!controls) return;
  const aspect = stageAspect();
  controls.minDistance = aspect < 0.85 ? 14 : 13;
  controls.maxDistance = 52;
  controls.minPolarAngle = 0.28;
  controls.maxPolarAngle = Math.PI / 2 - 0.16;
}

function flyTo(pos, target, dur, then) {
  for (let i = tweens.length - 1; i >= 0; i--) tweens.splice(i, 1);
  const p0 = camera.position.clone();
  const t0 = controls.target.clone();
  const p1 = new THREE.Vector3(...pos);
  const t1 = new THREE.Vector3(...target);
  flying = true;
  controls.enabled = false;
  const d = reduce ? Math.min(0.2, dur) : dur;
  tweenVal(0, 1, d, (k) => {
    camera.position.lerpVectors(p0, p1, k);
    controls.target.lerpVectors(t0, t1, k);
    camera.lookAt(controls.target);
  }, () => {
    flying = false;
    camera.position.copy(p1);
    controls.target.copy(t1);
    camera.lookAt(t1);
    if (then) then();
  });
}

function enterRoom(id) {
  const r = ROOMS.find((x) => x.id === id);
  if (!r) return;
  mode = id;
  document.body.dataset.room = id;
  setCutaway(true);
  const v = VIEWS[id];
  flyTo(v.pos, v.target, 1.35, () => {
    look = { origin: new THREE.Vector3(...v.pos), target0: new THREE.Vector3(...v.target), yaw: 0, pitch: 0 };
  });
  openPanel(r);
  $$('.pin').forEach((p) => p.classList.toggle('is-on', p.dataset.room === id));
}

function goOverview(instant) {
  mode = 'overview';
  look = null;
  document.body.dataset.room = '';
  setCutaway(false);
  const v = overviewView();
  if (instant && reduce) {
    camera.position.set(...v.pos);
    controls.target.set(...v.target);
    camera.lookAt(controls.target);
    controls.enabled = true;
  } else flyTo(v.pos, v.target, instant ? 0.6 : 1.2, () => { controls.enabled = true; });
  closePanel();
}

function adjacent(dir) {
  const i = ROOMS.findIndex((r) => r.id === mode);
  if (i < 0) { enterRoom(ROOMS[dir > 0 ? 0 : ROOMS.length - 1].id); return; }
  enterRoom(ROOMS[(i + dir + ROOMS.length) % ROOMS.length].id);
}

function openPanel(r) {
  panel.hidden = false;
  requestAnimationFrame(() => panel.classList.add('is-on'));
  $('#p-name').textContent = r.name;
  $('#p-area').textContent = r.area;
  $('#p-desc').textContent = r.desc;
  const href = waHref(currentHouse, r.name);
  $('#p-wa').href = href;
  $('#wa').href = href;
  $('#live').textContent = `${r.name}, ${r.area}. ${currentHouse.name}.`;
  $('#btn-overview').hidden = false;
  $('#room-nav').hidden = false;
}
function closePanel() {
  panel.classList.remove('is-on');
  $('#btn-overview').hidden = true;
  $('#room-nav').hidden = true;
  $('#wa').href = waHref(currentHouse, null);
  setTimeout(() => { if (mode === 'overview') panel.hidden = true; }, 350);
}

function initRenderer() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: quality !== 'lite', alpha: false, powerPreference: 'high-performance' });
  } catch (err) {
    webglOk = false; return false;
  }
  if (!renderer.getContext()) { webglOk = false; return false; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q.pr));
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;
  renderer.shadowMap.enabled = Q.shadow > 0;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  return true;
}

function init() {
  if (!initRenderer()) {
    document.body.classList.add('no-webgl');
    $('#fallback').hidden = false;
    canvas.hidden = true;
    return;
  }
  TEX = makeTextures(quality);
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fa9bb);
  scene.fog = new THREE.Fog(0xa8bbc8, 55, 150);
  setupSky();
  camera = new THREE.PerspectiveCamera(overviewFov(stageAspect()), stageAspect(), 0.12, 220);
  const ov = overviewView();
  camera.position.set(...ov.pos);
  controls = new OrbitControls(camera, canvas);
  controls.target.set(...ov.target);
  controls.enableDamping = !reduce;
  controls.dampingFactor = 0.08;
  applyOrbitLimits();
  controls.autoRotate = !reduce && fine;
  controls.autoRotateSpeed = 0.35;
  controls.enablePan = false;
  controls.update();
  controls.addEventListener('start', () => { controls.autoRotate = false; });
  makeLights();
  loadHouse(currentHouse, true);
  applyDayNight(false, true);
  bindInput();
  bindUI();
  resize();
  document.body.classList.add('is-ready');
  document.body.dataset.quality = quality;
  renderer.setAnimationLoop(tick);
}

function bindInput() {
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let drag = null;
  function ndc(e) {
    const b = canvas.getBoundingClientRect();
    const x = (e.clientX ?? e.touches?.[0]?.clientX) - b.left;
    const y = (e.clientY ?? e.touches?.[0]?.clientY) - b.top;
    ptr.set((x / b.width) * 2 - 1, -(y / b.height) * 2 + 1);
  }
  function hitRoom(e) {
    if (!houseGrp) return null;
    ndc(e);
    ray.setFromCamera(ptr, camera);
    const hits = ray.intersectObject(houseGrp, true);
    for (const h of hits) {
      let o = h.object;
      while (o) {
        if (o.userData.room) return o.userData.room;
        o = o.parent;
      }
    }
    return null;
  }
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, moved: false };
    if (look) controls.enabled = false;
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
    if (look && drag.moved) {
      look.yaw -= dx * 0.005;
      look.pitch = Math.max(-0.6, Math.min(0.5, look.pitch - dy * 0.004));
      drag.x = e.clientX; drag.y = e.clientY;
    }
  });
  window.addEventListener('pointerup', (e) => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    if (look) return;
    if (moved || flying) return;
    const room = hitRoom(e);
    if (room) enterRoom(room);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (mode !== 'overview' || drag) return;
    canvas.style.cursor = hitRoom(e) ? 'pointer' : 'grab';
  });
  window.addEventListener('keydown', (e) => {
    if (e.target.matches('input,textarea,a,button')) return;
    if (e.key === 'Escape') goOverview();
    else if (e.key === 'ArrowRight') adjacent(1);
    else if (e.key === 'ArrowLeft') adjacent(-1);
  });
}

function bindUI() {
  $('#btn-overview').addEventListener('click', () => goOverview());
  $('#btn-prev').addEventListener('click', () => adjacent(-1));
  $('#btn-next').addEventListener('click', () => adjacent(1));
  $('#btn-day').addEventListener('click', () => applyDayNight(!night, false));
  $$('.hcard').forEach((c) => {
    c.addEventListener('click', () => {
      const h = HOUSES.find((x) => x.id === c.dataset.id);
      if (h) {
        goOverview(true);
        loadHouse(h, false);
        $('#wa').href = waHref(h, null);
        document.querySelector('#tour').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });
  $('#wa').href = waHref(currentHouse, null);
}

function resize() {
  if (!renderer || !camera) return;
  const w = stage.clientWidth, h = Math.max(1, stage.clientHeight);
  applyCameraFov();
  applyOrbitLimits();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q.pr));
  renderer.setSize(w, h, false);
  const aspect = w / h;
  if (mode === 'overview' && !flying && Math.abs(aspect - lastAspect) > 0.06) {
    const v = overviewView();
    camera.position.set(...v.pos);
    controls.target.set(...v.target);
    camera.lookAt(controls.target);
    controls.update();
  }
  lastAspect = aspect;
}
window.addEventListener('resize', resize);

function tick() {
  const now = performance.now();
  const raw = (now - lastTick) / 1000; lastTick = now;
  const dt = Math.min(0.05, raw);
  const twDt = Math.min(0.25, raw);
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    tw.t += twDt / tw.dur;
    const k = ease(Math.min(1, tw.t));
    tw.fn(k);
    if (tw.t >= 1) { tweens.splice(i, 1); if (tw.done) tw.done(); }
  }
  if (fadeT !== fadeGoal) {
    const s = reduce ? 1 : Math.min(1, dt / 0.7);
    fadeT += (fadeGoal - fadeT) * (reduce ? 1 : 4 * dt + s * 0.2);
    if (Math.abs(fadeT - fadeGoal) < 0.01) fadeT = fadeGoal;
    applyFade(fadeT);
  }
  if (look) {
    const tgt = look.target0.clone();
    tgt.x += Math.sin(look.yaw) * Math.cos(look.pitch) * 2.2;
    tgt.y += look.pitch * 1.4;
    tgt.z += Math.cos(look.yaw) * Math.cos(look.pitch) * 2.2;
    camera.position.copy(look.origin);
    camera.lookAt(tgt);
  } else if (!flying && mode === 'overview' && controls) {
    controls.update();
  }
  if (houseGrp?.userData.spots) houseGrp.userData.spots.visible = mode === 'overview' && !flying;
  if (houseGrp?.userData.water?.map === undefined && houseGrp?.userData.water) {
    const wt = houseGrp.userData.water;
    if (wt.normalMap) wt.normalMap.offset.x = now * 0.00004;
  }
  updateLabels();
  renderer.render(scene, camera);
}

window.__casaViva = {
  enterRoom, goOverview, loadHouse, HOUSES, setNight: (n) => applyDayNight(n, true),
  quality,
  state: () => ({ mode, flying: flying || tweens.length > 0, quality })
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
