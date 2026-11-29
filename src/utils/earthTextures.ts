import * as THREE from 'three';

/**
 * Generates realistic Equirectangular Earth textures (Albedo, Specular/Roughness, Bump, Clouds)
 * using accurate continent polygon outlines, biome coloring, bathymetry, and mountain ridges.
 * Runs completely client-side with zero external CDN dependencies so textures always load reliably.
 */

// Simplified yet geographically recognizable continent polygons in [lng, lat] degrees
const CONTINENT_POLYGONS: Array<{
  name: string;
  color: string;
  points: Array<[number, number]>;
}> = [
  // North America
  {
    name: 'North America',
    color: '#3B6E4C',
    points: [
      [-168, 65], [-162, 70], [-135, 69], [-125, 72], [-95, 74], [-80, 72], [-65, 62],
      [-55, 52], [-65, 44], [-75, 35], [-81, 25], [-83, 29], [-90, 29], [-97, 26],
      [-96, 19], [-88, 21], [-84, 10], [-78, 8], [-85, 11], [-92, 15], [-105, 20],
      [-110, 24], [-117, 32], [-124, 42], [-125, 49], [-135, 57], [-150, 60], [-162, 55],
    ],
  },
  // Greenland
  {
    name: 'Greenland',
    color: '#DDE8F0',
    points: [
      [-52, 60], [-42, 60], [-30, 68], [-18, 77], [-25, 82], [-50, 82], [-68, 77], [-55, 68],
    ],
  },
  // South America
  {
    name: 'South America',
    color: '#2E6F40',
    points: [
      [-78, 9], [-71, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -14], [-41, -22],
      [-48, -28], [-53, -34], [-62, -41], [-67, -50], [-68, -55], [-74, -52], [-73, -42],
      [-71, -30], [-70, -18], [-77, -12], [-81, -5], [-79, 2],
    ],
  },
  // Europe
  {
    name: 'Europe',
    color: '#46734B',
    points: [
      [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [6, 59], [10, 64],
      [20, 70], [32, 70], [42, 67], [58, 68], [55, 55], [40, 46], [30, 46], [28, 41],
      [23, 37], [16, 38], [12, 43], [7, 44], [3, 42], [-5, 36],
    ],
  },
  // UK & Ireland
  {
    name: 'UK',
    color: '#487A4E',
    points: [[-6, 50], [1, 51], [1, 53], [-2, 58], [-6, 58], [-8, 53]],
  },
  // Africa
  {
    name: 'Africa',
    color: '#6A8347',
    points: [
      [-17, 15], [-13, 28], [-6, 36], [10, 37], [12, 33], [25, 32], [33, 31], [39, 21],
      [43, 12], [51, 12], [48, 3], [41, -3], [40, -11], [35, -20], [33, -26], [27, -33],
      [18, -35], [15, -26], [12, -16], [12, -6], [9, 4], [2, 6], [-8, 4], [-15, 10],
    ],
  },
  // Madagascar
  {
    name: 'Madagascar',
    color: '#3F7648',
    points: [[44, -25], [47, -25], [50, -15], [49, -12], [44, -18]],
  },
  // Asia
  {
    name: 'Asia',
    color: '#4C7449',
    points: [
      [28, 41], [36, 37], [35, 31], [44, 13], [59, 22], [56, 26], [62, 25], [68, 23],
      [72, 20], [77, 8], [80, 14], [88, 22], [92, 20], [98, 15], [104, 2], [104, 10],
      [109, 13], [108, 21], [120, 24], [122, 31], [119, 36], [122, 40], [129, 35],
      [131, 43], [141, 53], [140, 60], [160, 60], [178, 66], [170, 70], [135, 72],
      [105, 77], [75, 73], [58, 68], [55, 55], [40, 46],
    ],
  },
  // Japan
  {
    name: 'Japan',
    color: '#3F7248',
    points: [[130, 31], [134, 33], [140, 36], [145, 44], [141, 45], [137, 37], [131, 34]],
  },
  // Indonesia / SE Asia Islands
  {
    name: 'Sumatra',
    color: '#2F6C3E',
    points: [[95, 5], [100, 1], [106, -6], [102, -5], [97, 1]],
  },
  {
    name: 'Borneo',
    color: '#2D6B3D',
    points: [[109, 1], [117, 6], [118, 1], [115, -3], [110, -3]],
  },
  // Australia
  {
    name: 'Australia',
    color: '#8D7E4B',
    points: [
      [114, -22], [122, -17], [131, -12], [136, -12], [141, -17], [142, -11],
      [146, -18], [153, -26], [151, -34], [147, -38], [140, -38], [135, -35],
      [129, -32], [121, -34], [115, -34], [114, -27],
    ],
  },
  // New Zealand
  {
    name: 'New Zealand',
    color: '#3D784B',
    points: [[167, -46], [172, -43], [178, -37], [174, -36], [171, -41], [166, -45]],
  },
  // Antarctica
  {
    name: 'Antarctica',
    color: '#E6EEF5',
    points: [
      [-180, -72], [-130, -74], [-80, -72], [-60, -64], [-40, -75], [0, -70],
      [45, -68], [90, -67], [140, -68], [175, -72], [180, -74], [180, -90], [-180, -90],
    ],
  },
];

function lonToX(lon: number, w: number): number {
  return ((lon + 180) / 360) * w;
}

function latToY(lat: number, h: number): number {
  return ((90 - lat) / 180) * h;
}

export interface EarthTextureBundle {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  cloudsMap: THREE.CanvasTexture;
}

let cachedBundle: EarthTextureBundle | null = null;

export function getEarthTextures(): EarthTextureBundle {
  if (cachedBundle) return cachedBundle;

  const width = 1024;
  const height = 512;

  // 1. ALBEDO / COLOR MAP
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  // Ocean bathymetric gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#1D446E');
  oceanGrad.addColorStop(0.25, '#0F3868');
  oceanGrad.addColorStop(0.5, '#0A2E5A');
  oceanGrad.addColorStop(0.75, '#0F3868');
  oceanGrad.addColorStop(1, '#1A4068');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle oceanic trenches / bathymetry ripples
  for (let i = 0; i < 160; i++) {
    const x = (i * 73) % width;
    const y = (i * 137) % height;
    const r = 18 + (i % 40);
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(34, 198, 214, 0.08)');
    g.addColorStop(1, 'rgba(10, 46, 90, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw continents with shallow coastal shelf glow
  CONTINENT_POLYGONS.forEach((cont) => {
    // Coastal shelf halo
    ctx.save();
    ctx.beginPath();
    cont.points.forEach(([lon, lat], idx) => {
      const x = lonToX(lon, width);
      const y = latToY(lat, height);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(34, 198, 214, 0.28)';
    ctx.stroke();

    // Landmass fill
    ctx.fillStyle = cont.color;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.stroke();
    ctx.restore();
  });

  // Add realistic desert & arid belts (Sahara, Arabian, Central Asia, Outback, SW USA)
  const deserts: Array<[number, number, number, number]> = [
    [12, 23, 85, 28],   // Sahara
    [46, 23, 34, 20],   // Arabia
    [68, 41, 48, 20],   // Central Asia / Gobi
    [132, -25, 42, 22], // Australian Outback
    [-110, 32, 25, 18], // SW North America
  ];
  deserts.forEach(([lon, lat, rx, ry]) => {
    const cx = lonToX(lon, width);
    const cy = latToY(lat, height);
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    g.addColorStop(0, 'rgba(194, 168, 114, 0.85)');
    g.addColorStop(1, 'rgba(194, 168, 114, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Add lush equatorial rainforest & high snow caps (Amazon, Congo, SE Asia, Himalayas)
  const forests: Array<[number, number, number, number, string]> = [
    [-62, -4, 48, 30, 'rgba(26, 94, 47, 0.85)'],   // Amazon
    [22, 0, 38, 24, 'rgba(28, 92, 46, 0.8)'],      // Congo
    [104, 1, 35, 24, 'rgba(26, 94, 47, 0.75)'],    // Maritime SE Asia
    [85, 32, 34, 14, 'rgba(226, 236, 244, 0.75)'], // Himalayas snow
    [-70, -22, 12, 55, 'rgba(210, 220, 230, 0.5)'], // Andes peaks
  ];
  forests.forEach(([lon, lat, rx, ry, col]) => {
    const cx = lonToX(lon, width);
    const cy = latToY(lat, height);
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // 2. ROUGHNESS / SPECULAR MAP (water smooth=0.25, land rough=0.88)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#383838'; // Ocean is glossy/smooth (low roughness)
  rCtx.fillRect(0, 0, width, height);
  rCtx.fillStyle = '#DCDCDC'; // Continents are matte/rough
  CONTINENT_POLYGONS.forEach((cont) => {
    rCtx.beginPath();
    cont.points.forEach(([lon, lat], idx) => {
      const x = lonToX(lon, width);
      const y = latToY(lat, height);
      if (idx === 0) rCtx.moveTo(x, y);
      else rCtx.lineTo(x, y);
    });
    rCtx.closePath();
    rCtx.fill();
  });

  // 3. BUMP MAP (continents elevated, mountain belts higher)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#181818';
  bCtx.fillRect(0, 0, width, height);
  bCtx.fillStyle = '#888888';
  CONTINENT_POLYGONS.forEach((cont) => {
    bCtx.beginPath();
    cont.points.forEach(([lon, lat], idx) => {
      const x = lonToX(lon, width);
      const y = latToY(lat, height);
      if (idx === 0) bCtx.moveTo(x, y);
      else bCtx.lineTo(x, y);
    });
    bCtx.closePath();
    bCtx.fill();
  });
  // Major mountain ridges in bump map
  [
    [85, 32, 32, 12],   // Himalayas
    [-70, -22, 10, 52], // Andes
    [-112, 45, 16, 36], // Rockies
    [10, 46, 14, 8],    // Alps
  ].forEach(([lon, lat, rx, ry]) => {
    const cx = lonToX(lon, width);
    const cy = latToY(lat, height);
    const g = bCtx.createRadialGradient(cx, cy, 2, cx, cy, Math.max(rx, ry));
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(1, 'rgba(136,136,136,0)');
    bCtx.fillStyle = g;
    bCtx.beginPath();
    bCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    bCtx.fill();
  });

  // 4. CLOUDS LAYER MAP
  const cloudsCanvas = document.createElement('canvas');
  cloudsCanvas.width = 512;
  cloudsCanvas.height = 256;
  const cCtx = cloudsCanvas.getContext('2d')!;
  cCtx.clearRect(0, 0, 512, 256);
  for (let i = 0; i < 95; i++) {
    const x = (i * 97 + (i % 7) * 31) % 512;
    const y = 24 + ((i * 53) % 208);
    const rx = 20 + (i % 38);
    const ry = 6 + (i % 14);
    const g = cCtx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.ellipse(x, y, rx, ry, (i % 5) * 0.15, 0, Math.PI * 2);
    cCtx.fill();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.needsUpdate = true;

  const cloudsMap = new THREE.CanvasTexture(cloudsCanvas);
  cloudsMap.needsUpdate = true;

  cachedBundle = { colorMap, bumpMap, roughnessMap, cloudsMap };
  return cachedBundle;
}
