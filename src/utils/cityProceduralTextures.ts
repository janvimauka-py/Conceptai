import * as THREE from 'three';

/**
 * Generates shared, cached procedural CanvasTextures for physically plausible
 * buildings (windows + architectural mullion frames, night interior lights),
 * roads with lane markings, solar photovoltaic grids, and water ripples.
 */

interface CityTextureSet {
  dayFacadeBlue: THREE.CanvasTexture;
  dayFacadeWarm: THREE.CanvasTexture;
  nightFacadeLit: THREE.CanvasTexture;
  nightFacadeDark: THREE.CanvasTexture;
  solarGrid: THREE.CanvasTexture;
  concreteWall: THREE.CanvasTexture;
  waterNormal: THREE.CanvasTexture;
}

let cachedCityTextures: CityTextureSet | null = null;

function createFacadeTexture(
  bgColor: string,
  glassColor: string,
  litColor: string | null,
  cols: number,
  rows: number,
  seed: number
): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  const padX = 10;
  const padY = 10;
  const cellW = w / cols;
  const cellH = h / rows;

  for (let r = 0; r < rows; r++) {
    // Structural floor slab band
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(0, r * cellH, w, 4);

    for (let c = 0; c < cols; c++) {
      const hash = ((r * 37 + c * 17 + seed * 13) % 100) / 100;
      const isLit = litColor && hash > 0.38;
      ctx.fillStyle = isLit ? litColor : glassColor;
      ctx.fillRect(
        c * cellW + padX * 0.45,
        r * cellH + padY * 0.5,
        cellW - padX * 0.9,
        cellH - padY * 0.85
      );

      // Subtle glass reflection highlight
      if (!isLit) {
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(
          c * cellW + padX * 0.55,
          r * cellH + padY * 0.6,
          (cellW - padX) * 0.35,
          cellH - padY * 1.1
        );
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSolarTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0F2557';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#60A5FA';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    const p = i * 32;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(256, p);
    ctx.stroke();
  }

  // Fine busbars
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 32; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 8, 0);
    ctx.lineTo(i * 8, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createConcreteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 600; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
    ctx.fillRect(x, y, 4, 4);
  }

  ctx.strokeStyle = 'rgba(30,41,59,0.18)';
  ctx.lineWidth = 2;
  for (let y = 32; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createWaterRippleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#8080FF';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 80; i++) {
    const x = (i * 47) % 256;
    const y = (i * 83) % 256;
    const r = 10 + (i % 18);
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, 'rgba(160, 180, 255, 0.5)');
    g.addColorStop(1, 'rgba(128, 128, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function getCityTextures(): CityTextureSet {
  if (cachedCityTextures) return cachedCityTextures;
  cachedCityTextures = {
    dayFacadeBlue: createFacadeTexture('#64748B', '#1E3A5F', null, 6, 12, 1),
    dayFacadeWarm: createFacadeTexture('#CBD5E1', '#334155', null, 5, 10, 2),
    nightFacadeLit: createFacadeTexture('#1E293B', '#0F172A', '#FDE047', 6, 12, 3),
    nightFacadeDark: createFacadeTexture('#1E293B', '#090D16', null, 6, 12, 4),
    solarGrid: createSolarTexture(),
    concreteWall: createConcreteTexture(),
    waterNormal: createWaterRippleTexture(),
  };
  return cachedCityTextures;
}
