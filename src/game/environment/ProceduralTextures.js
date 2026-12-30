import * as THREE from 'three';

let cachedRoadTexture = null;
let cachedBuildingTexture = null;

export function getRoadTexture() {
  if (cachedRoadTexture) return cachedRoadTexture;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Base dark asphalt
  ctx.fillStyle = '#1b1d21';
  ctx.fillRect(0, 0, 1024, 1024);

  // Asphalt micro-grain noise
  for (let i = 0; i < 35000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const shade = 20 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${shade},${shade},${shade + 2})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle tire wear tracks in the 4 lanes
  const laneCenters = [140, 384, 640, 884];
  laneCenters.forEach((cx) => {
    const grad = ctx.createLinearGradient(cx - 55, 0, cx + 55, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.5, 'rgba(10,10,12,0.35)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - 55, 0, 110, 1024);
  });

  // Solid orange/amber outer edge lines
  ctx.fillStyle = '#f97316';
  ctx.fillRect(28, 0, 12, 1024);
  ctx.fillRect(984, 0, 12, 1024);

  // Center double yellow-orange divider
  ctx.fillStyle = '#eab308';
  ctx.fillRect(504, 0, 6, 1024);
  ctx.fillRect(514, 0, 6, 1024);

  // Dashed white lane dividers
  ctx.fillStyle = '#e4e4e7';
  for (let y = 0; y < 1024; y += 128) {
    ctx.fillRect(262, y + 16, 8, 68);
    ctx.fillRect(754, y + 16, 8, 68);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedRoadTexture = tex;
  return tex;
}

export function getBuildingTexture() {
  if (cachedBuildingTexture) return cachedBuildingTexture;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f1117';
  ctx.fillRect(0, 0, 512, 512);

  const cols = 16;
  const rows = 24;
  const cellW = 512 / cols;
  const cellH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = Math.random();
      if (lit > 0.62) {
        ctx.fillStyle = lit > 0.9 ? '#fb923c' : lit > 0.78 ? '#bae6fd' : '#fde68a';
        ctx.fillRect(c * cellW + 4, r * cellH + 4, cellW - 8, cellH - 8);
      } else {
        ctx.fillStyle = '#181c26';
        ctx.fillRect(c * cellW + 4, r * cellH + 4, cellW - 8, cellH - 8);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedBuildingTexture = tex;
  return tex;
}
