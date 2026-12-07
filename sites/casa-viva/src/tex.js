/* Procedural PBR textures, generated at runtime (no external images). */
import * as THREE from 'three';

function canvas(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return { c, ctx: c.getContext('2d', { willReadFrequently: true }) };
}

function noise(ctx, size, amp, monochrome = true) {
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * amp;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + (monochrome ? n : (Math.random() - 0.5) * amp)));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + (monochrome ? n : (Math.random() - 0.5) * amp)));
  }
  ctx.putImageData(img, 0, 0);
}

function heightToNormal(height, size, strength = 1.4) {
  const { c, ctx } = canvas(size);
  const src = height.getContext('2d').getImageData(0, 0, size, size).data;
  const img = ctx.createImageData(size, size);
  const d = img.data;
  const at = (x, y) => src[(((y + size) % size) * size + ((x + size) % size)) * 4] / 255;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const i = (y * size + x) * 4;
      d[i] = Math.max(0, Math.min(255, 128 - dx * 128));
      d[i + 1] = Math.max(0, Math.min(255, 128 - dy * 128));
      d[i + 2] = 255;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function toTex(c, repeat, aniso, colorSpace) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = aniso;
  t.colorSpace = colorSpace;
  t.needsUpdate = true;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  return t;
}

function concreteSet(size, tint) {
  const { c, ctx } = canvas(size);
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, size, size);
  const board = size / 8;
  for (let i = 0; i < 8; i++) {
    const y = i * board;
    const shade = (i % 2 === 0) ? 0 : 8;
    ctx.fillStyle = `rgba(20,18,16,${0.07 + (i % 3) * 0.03})`;
    if (shade) ctx.fillRect(0, y, size, board);
    ctx.strokeStyle = 'rgba(28,24,20,0.38)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, y + 0.8);
    ctx.lineTo(size, y + 0.8);
    ctx.stroke();
    ctx.fillStyle = 'rgba(50,48,44,0.25)';
    for (let x = board * 0.15; x < size; x += board) {
      ctx.fillRect(x - 1, y + 3, 2, 2);
    }
  }
  // faint vertical joints
  ctx.strokeStyle = 'rgba(40,38,34,0.08)';
  for (let x = 0; x < size; x += size / 4) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  noise(ctx, size, 22);
  const height = canvas(size);
  height.ctx.fillStyle = '#808080';
  height.ctx.fillRect(0, 0, size, size);
  height.ctx.strokeStyle = '#505050';
  height.ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    height.ctx.beginPath();
    height.ctx.moveTo(0, i * board);
    height.ctx.lineTo(size, i * board);
    height.ctx.stroke();
  }
  noise(height.ctx, size, 28);
  const rough = canvas(size);
  rough.ctx.fillStyle = '#c8c8c8';
  rough.ctx.fillRect(0, 0, size, size);
  noise(rough.ctx, size, 50);
  return { albedo: c, normal: heightToNormal(height.c, size, 1.6), rough: rough.c };
}

function woodSet(size, base, grain, dark) {
  const { c, ctx } = canvas(size);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  for (let x = 0; x < size; x++) {
    const wiggle = Math.sin(x * 0.08) * 4 + Math.sin(x * 0.31) * 2;
    ctx.strokeStyle = grain;
    ctx.globalAlpha = 0.18 + (x % 17) * 0.01;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + wiggle * 0.2, size);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // plank seams
  const plank = size / 6;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.45;
  for (let y = 0; y < size; y += plank) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  noise(ctx, size, 16);
  const height = canvas(size);
  height.ctx.fillStyle = '#888';
  height.ctx.fillRect(0, 0, size, size);
  height.ctx.strokeStyle = '#444';
  height.ctx.lineWidth = 3;
  for (let y = 0; y < size; y += plank) {
    height.ctx.beginPath();
    height.ctx.moveTo(0, y);
    height.ctx.lineTo(size, y);
    height.ctx.stroke();
  }
  noise(height.ctx, size, 20);
  const rough = canvas(size);
  rough.ctx.fillStyle = '#b0b0b0';
  rough.ctx.fillRect(0, 0, size, size);
  noise(rough.ctx, size, 40);
  return { albedo: c, normal: heightToNormal(height.c, size, 1.1), rough: rough.c };
}

function plasterSet(size, tint) {
  const { c, ctx } = canvas(size);
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, size, size);
  noise(ctx, size, 14);
  const height = canvas(size);
  height.ctx.fillStyle = '#808080';
  height.ctx.fillRect(0, 0, size, size);
  noise(height.ctx, size, 18);
  const rough = canvas(size);
  rough.ctx.fillStyle = '#d0d0d0';
  rough.ctx.fillRect(0, 0, size, size);
  noise(rough.ctx, size, 24);
  return { albedo: c, normal: heightToNormal(height.c, size, 0.6), rough: rough.c };
}

function stoneSet(size) {
  const { c, ctx } = canvas(size);
  ctx.fillStyle = '#c2b8a8';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * size, y = Math.random() * size;
    const r = 8 + Math.random() * 28;
    ctx.fillStyle = `rgba(${160 + Math.random() * 40},${150 + Math.random() * 30},${130 + Math.random() * 20},0.35)`;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.7, Math.random(), 0, Math.PI * 2);
    ctx.fill();
  }
  noise(ctx, size, 20);
  const height = canvas(size);
  height.ctx.fillStyle = '#777';
  height.ctx.fillRect(0, 0, size, size);
  noise(height.ctx, size, 40);
  const rough = canvas(size);
  rough.ctx.fillStyle = '#999';
  rough.ctx.fillRect(0, 0, size, size);
  noise(rough.ctx, size, 55);
  return { albedo: c, normal: heightToNormal(height.c, size, 1.8), rough: rough.c };
}

function fabricSet(size, tint) {
  const { c, ctx } = canvas(size);
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  for (let i = 0; i < size; i += 3) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
  }
  noise(ctx, size, 12);
  const height = canvas(size);
  height.ctx.fillStyle = '#808080';
  height.ctx.fillRect(0, 0, size, size);
  height.ctx.strokeStyle = '#6a6a6a';
  for (let i = 0; i < size; i += 3) {
    height.ctx.beginPath(); height.ctx.moveTo(i, 0); height.ctx.lineTo(i, size); height.ctx.stroke();
  }
  const rough = canvas(size);
  rough.ctx.fillStyle = '#c4c4c4';
  rough.ctx.fillRect(0, 0, size, size);
  noise(rough.ctx, size, 30);
  return { albedo: c, normal: heightToNormal(height.c, size, 0.7), rough: rough.c };
}

function grassSet(size) {
  const { c, ctx } = canvas(size);
  ctx.fillStyle = '#4a6238';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 800; i++) {
    const x = Math.random() * size, y = Math.random() * size;
    ctx.strokeStyle = `rgba(${60 + Math.random() * 50},${90 + Math.random() * 70},${40 + Math.random() * 30},0.7)`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 3, y - 4 - Math.random() * 6);
    ctx.stroke();
  }
  noise(ctx, size, 18);
  const rough = canvas(size);
  rough.ctx.fillStyle = '#aaaaaa';
  rough.ctx.fillRect(0, 0, size, size);
  noise(rough.ctx, size, 40);
  return { albedo: c, rough: rough.c };
}

function gravelSet(size) {
  const { c, ctx } = canvas(size);
  ctx.fillStyle = '#9a948a';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = `rgb(${130 + Math.random() * 60},${125 + Math.random() * 50},${110 + Math.random() * 40})`;
    ctx.beginPath();
    ctx.arc(Math.random() * size, Math.random() * size, 1 + Math.random() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  noise(ctx, size, 16);
  return { albedo: c };
}

function aoVignette(size) {
  const { c, ctx } = canvas(size);
  const g = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.15, size * 0.5, size * 0.5, size * 0.72);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.55, '#e8e8e8');
  g.addColorStop(1, '#9a9a9a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

export function makeTextures(quality) {
  const size = quality === 'lite' ? 256 : quality === 'medium' ? 384 : 512;
  const aniso = quality === 'high' ? 8 : quality === 'medium' ? 4 : 1;
  const lin = THREE.NoColorSpace;
  const srgb = THREE.SRGBColorSpace;

  const conc = concreteSet(size, '#c8c3b8');
  const oak = woodSet(size, '#b0895a', 'rgba(90,50,20,0.55)', 'rgba(50,28,12,0.7)');
  const teak = woodSet(size, '#8a5a32', 'rgba(50,28,12,0.5)', 'rgba(30,16,8,0.75)');
  const plas = plasterSet(size, '#efe8dc');
  const sto = stoneSet(size);
  const fab = fabricSet(size, '#c9c3b6');
  const gr = grassSet(size);
  const gv = gravelSet(size);
  const ao = aoVignette(size);

  const pack = (set, rep = 1, color = true) => ({
    map: toTex(set.albedo, rep, aniso, color ? srgb : lin),
    normalMap: set.normal ? toTex(set.normal, rep, aniso, lin) : null,
    roughnessMap: set.rough ? toTex(set.rough, rep, aniso, lin) : null
  });

  return {
    size,
    concrete: pack(conc, 2),
    oak: pack(oak, 3),
    teak: pack(teak, 4),
    plaster: pack(plas, 2),
    stone: pack(sto, 2),
    fabric: pack(fab, 3),
    grass: { map: toTex(gr.albedo, 8, aniso, srgb), roughnessMap: toTex(gr.rough, 8, aniso, lin) },
    gravel: { map: toTex(gv.albedo, 6, aniso, srgb) },
    ao: toTex(ao, 1, 1, lin)
  };
}

export function pbr(maps, color, extra = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.8,
    metalness: 0.04,
    ...extra
  });
  if (maps?.map) mat.map = maps.map;
  if (maps?.normalMap) {
    mat.normalMap = maps.normalMap;
    mat.normalScale = extra.normalScale || new THREE.Vector2(0.5, 0.5);
  }
  if (maps?.roughnessMap) mat.roughnessMap = maps.roughnessMap;
  if (maps?.ao) { mat.aoMap = maps.ao; mat.aoMapIntensity = extra.aoMapIntensity ?? 0.7; }
  return mat;
}
