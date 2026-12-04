import * as THREE from 'three';

export interface WatchExplodeParts {
  crystal: THREE.Object3D;
  bezel: THREE.Object3D;
  hands: THREE.Object3D;
  dial: THREE.Object3D;
  caseMiddle: THREE.Object3D;
  movement: THREE.Object3D;
  caseback: THREE.Object3D;
  bracelet: THREE.Object3D;
}

export interface WatchAnimationHandles {
  updateTime: (hours: number, minutes: number, seconds: number, elapsedSec: number) => void;
  setExplode: (factor: number, spacedFactor?: number) => void;
  setPlinthOpacity: (alpha: number) => void;
  dispose: () => void;
  rootGroup: THREE.Group;
  parts: WatchExplodeParts;
}

/**
 * Deterministic PRNG for repeatable micro-textures
 */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Procedural fine linear brushed Grade 5 Titanium bump + roughness maps
 */
function createBrushedMetalMaps(anisotropy: number) {
  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#B4B4B4';
  rCtx.fillRect(0, 0, size, size);

  const rand = mulberry32(4109);
  for (let y = 0; y < size; y++) {
    const lineTone = Math.floor(110 + rand() * 44);
    bCtx.fillStyle = `rgb(${lineTone},${lineTone},${lineTone})`;
    bCtx.fillRect(0, y, size, 1);

    const roughTone = Math.floor(150 + rand() * 58);
    rCtx.fillStyle = `rgb(${roughTone},${roughTone},${roughTone})`;
    rCtx.fillRect(0, y, size, 1);
  }

  for (let i = 0; i < 800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 16 + rand() * 84;
    bCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.13)' : 'rgba(0,0,0,0.15)';
    bCtx.fillRect(x, y, len, 1);
    if (x + len > size) bCtx.fillRect(x - size, y, len, 1);
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 4);
  bumpMap.anisotropy = anisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(4, 4);
  roughnessMap.anisotropy = anisotropy;

  return { bumpMap, roughnessMap };
}

/**
 * Procedural Charcoal Matte Nubuck / Suede Strap Texture with Edge Crease
 */
function createSuedeStrapMaps(anisotropy: number) {
  const w = 512;
  const h = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#1B1D21');
  grad.addColorStop(0.10, '#2B2E34');
  grad.addColorStop(0.5, '#34383F');
  grad.addColorStop(0.90, '#2B2E34');
  grad.addColorStop(1, '#1B1D21');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  const rand = mulberry32(7731);
  for (let i = 0; i < 32000; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.8 + rand() * 1.6;
    ctx.fillStyle = rand() > 0.46 ? 'rgba(255,255,255,0.042)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(x, y, r, r);

    const g = Math.floor(88 + rand() * 78);
    bCtx.fillStyle = `rgb(${g},${g},${g})`;
    bCtx.fillRect(x, y, r, r);
  }

  // Subtle recessed leather edge crease channel along margins
  [44, w - 44].forEach((edgeX) => {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.60)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(edgeX, 0);
    ctx.lineTo(edgeX, h);
    ctx.stroke();

    bCtx.strokeStyle = '#323232';
    bCtx.lineWidth = 5;
    bCtx.beginPath();
    bCtx.moveTo(edgeX, 0);
    bCtx.lineTo(edgeX, h);
    bCtx.stroke();
  });

  // Painted subtle stitch track reinforcement
  const stitchYStep = 30;
  [56, w - 56].forEach((sx, sideIdx) => {
    for (let sy = 14; sy < h; sy += stitchYStep) {
      const slant = sideIdx === 0 ? 2.5 : -2.5;
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
      ctx.beginPath();
      ctx.arc(sx, sy, 3.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#4E535D';
      ctx.lineWidth = 4.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx - slant * 0.5, sy + 2);
      ctx.lineTo(sx + slant * 0.5, sy + stitchYStep - 9);
      ctx.stroke();

      bCtx.strokeStyle = '#E8E8E8';
      bCtx.lineWidth = 5;
      bCtx.lineCap = 'round';
      bCtx.beginPath();
      bCtx.moveTo(sx - slant * 0.5, sy + 2);
      bCtx.lineTo(sx + slant * 0.5, sy + stitchYStep - 9);
      bCtx.stroke();
    }
  });

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 2.2);
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.ClampToEdgeWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 2.2);
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
}

/**
 * Procedural Main Dial Texture (Clean Frosted Obsidian + Crisp 1/5th Railroad Minute Track)
 * Small-seconds sub-dial is constructed as a REAL recessed 3D lower disc!
 */
function createMainDialMaps(anisotropy: number) {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 8;

  // Frosted charcoal-obsidian mineral base (matches chronova_real_flagship luminance)
  const bgGrad = ctx.createRadialGradient(cx, cy - 70, 20, cx, cy, r);
  bgGrad.addColorStop(0, '#24282F');
  bgGrad.addColorStop(0.55, '#1B1E24');
  bgGrad.addColorStop(0.88, '#14161B');
  bgGrad.addColorStop(1, '#0E1014');
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Sparkling volcanic pebbled grain
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);
  const rand = mulberry32(90210);

  for (let i = 0; i < 36000; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const dx = px - cx;
    const dy = py - cy;
    if (dx * dx + dy * dy > r * r) continue;
    ctx.fillStyle = rand() > 0.48 ? 'rgba(255,255,255,0.048)' : 'rgba(0,0,0,0.065)';
    ctx.fillRect(px, py, 1.8, 1.8);

    const g = Math.floor(86 + rand() * 84);
    bCtx.fillStyle = `rgb(${g},${g},${g})`;
    bCtx.fillRect((px / size) * 512, (py / size) * 512, 1.4, 1.4);
  }

  // Outer Precision White Railroad Minute & 1/5th-Second Chapter Track (EXACT hero photo match)
  const trackOuterR = r - 12;
  const trackInnerR = r - 38;

  ctx.strokeStyle = 'rgba(246, 248, 252, 0.88)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, trackOuterR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(246, 248, 252, 0.46)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, trackInnerR, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 300; i++) {
    const angle = (i * Math.PI * 2) / 300;
    const isHour = i % 25 === 0;
    const isSecond = i % 5 === 0;
    const outerR = trackOuterR;
    const innerR = isHour ? trackInnerR - 10 : isSecond ? trackInnerR - 2 : trackInnerR + 9;

    ctx.strokeStyle = isHour
      ? 'rgba(252, 253, 255, 0.98)'
      : isSecond
        ? 'rgba(244, 247, 252, 0.86)'
        : 'rgba(232, 236, 242, 0.56)';
    ctx.lineWidth = isHour ? 2.8 : isSecond ? 1.8 : 1.0;

    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(angle) * innerR, cy - Math.cos(angle) * innerR);
    ctx.lineTo(cx + Math.sin(angle) * outerR, cy - Math.cos(angle) * outerR);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
}

/**
 * Dedicated Concentric Azurage Small-Seconds Sub-Dial Texture (matches hero photo '60' / '30')
 */
function createSubDialMaps(anisotropy: number) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const subR = size / 2 - 6;

  const subGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, subR);
  subGrad.addColorStop(0, '#181B22');
  subGrad.addColorStop(0.85, '#101217');
  subGrad.addColorStop(1, '#090A0D');
  ctx.fillStyle = subGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, subR, 0, Math.PI * 2);
  ctx.fill();

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Fine concentric snailing grooves (azurage)
  for (let s = 14; s < subR - 6; s += 3.2) {
    ctx.strokeStyle = s % 6.4 < 3.2 ? 'rgba(255,255,255,0.065)' : 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, s, 0, Math.PI * 2);
    ctx.stroke();

    bCtx.strokeStyle = s % 6.4 < 3.2 ? '#A8A8A8' : '#585858';
    bCtx.lineWidth = 1.4;
    bCtx.beginPath();
    bCtx.arc(cx, cy, s, 0, Math.PI * 2);
    bCtx.stroke();
  }

  // Crisp outer white border
  ctx.strokeStyle = 'rgba(246, 248, 252, 0.88)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(cx, cy, subR - 2, 0, Math.PI * 2);
  ctx.stroke();

  // 60 sub-dial ticks
  for (let s = 0; s < 60; s++) {
    const sAngle = (s * Math.PI) / 30;
    const isFive = s % 5 === 0;
    const sInner = isFive ? subR - 26 : subR - 14;
    ctx.strokeStyle = isFive ? 'rgba(250, 252, 255, 0.94)' : 'rgba(235, 240, 245, 0.56)';
    ctx.lineWidth = isFive ? 3.2 : 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(sAngle) * sInner, cy - Math.cos(sAngle) * sInner);
    ctx.lineTo(cx + Math.sin(sAngle) * (subR - 3), cy - Math.cos(sAngle) * (subR - 3));
    ctx.stroke();
  }

  // Exact numerals matching hero photo: '60' at top and '30' at bottom
  ctx.fillStyle = 'rgba(248, 250, 253, 0.92)';
  ctx.font = '500 38px "Inter", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('60', cx, cy - subR + 54);
  ctx.fillText('30', cx, cy + subR - 54);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
}

/**
 * Procedural Côtes de Genève (Geneva Stripes) maps
 */
function createGenevaStripesMaps(anisotropy: number) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#C6CBD2';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const stripeWidth = 28;
  for (let x = 0; x < size; x += stripeWidth) {
    const grad = ctx.createLinearGradient(x, 0, x + stripeWidth, 0);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.36)');
    grad.addColorStop(0.25, 'rgba(220, 224, 232, 0.14)');
    grad.addColorStop(0.5, 'rgba(35, 39, 46, 0.24)');
    grad.addColorStop(0.85, 'rgba(220, 224, 232, 0.15)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.32)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, stripeWidth, size);

    const bGrad = bCtx.createLinearGradient(x, 0, x + stripeWidth, 0);
    bGrad.addColorStop(0, '#DCDCDC');
    bGrad.addColorStop(0.5, '#4E4E4E');
    bGrad.addColorStop(1, '#DCDCDC');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(x, 0, stripeWidth, size);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
}

/**
 * Procedural Overlapping Perlage for Mainplate
 */
function createPerlageMaps(anisotropy: number) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#A0A7B2';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const step = 28;
  const spotR = 20;
  for (let y = 0; y <= size + step; y += step * 0.75) {
    const offset = (Math.round(y / (step * 0.75)) % 2) * (step * 0.5);
    for (let x = -step; x <= size + step; x += step) {
      const cx = x + offset;
      const g = ctx.createRadialGradient(cx, y, 2, cx, y, spotR);
      g.addColorStop(0, 'rgba(255,255,255,0.22)');
      g.addColorStop(0.5, 'rgba(180,186,196,0.08)');
      g.addColorStop(1, 'rgba(30,34,40,0.16)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, y, spotR, 0, Math.PI * 2);
      ctx.fill();

      bCtx.strokeStyle = 'rgba(220,220,220,0.45)';
      bCtx.lineWidth = 1;
      bCtx.beginPath();
      bCtx.arc(cx, y, spotR * 0.7, 0, Math.PI * 2);
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
}

/**
 * Procedural Annular Exhibition Caseback Engraving Texture
 */
function createCasebackRingTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  const ringGrad = ctx.createRadialGradient(cx, cy, 340, cx, cy, 505);
  ringGrad.addColorStop(0, '#626872');
  ringGrad.addColorStop(0.45, '#868D98');
  ringGrad.addColorStop(0.85, '#6C737E');
  ringGrad.addColorStop(1, '#4C525C');
  ctx.fillStyle = ringGrad;
  ctx.fillRect(0, 0, size, size);

  for (let r = 345; r < 502; r += 2) {
    ctx.strokeStyle = r % 4 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const text = '• CHRONOVA NO. 01 • TITANIUM G5 • SWISS MADE • CALIBRE C-01 • 50M •';
  ctx.fillStyle = 'rgba(247, 245, 240, 0.85)';
  ctx.font = 'bold 21px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const chars = text.split('');
  const totalAngle = Math.PI * 1.88;
  const startAngle = -Math.PI / 2 - totalAngle / 2;
  const textRadius = 428;

  for (let i = 0; i < chars.length; i++) {
    const charAngle = startAngle + (i / (chars.length - 1)) * totalAngle;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(charAngle + Math.PI / 2);
    ctx.translate(0, -textRadius);
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

/**
 * Procedural Crown Medallion Cap Maps
 */
function createCrownCapMaps(anisotropy: number) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 8;

  const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
  grad.addColorStop(0, '#D2D9E2');
  grad.addColorStop(0.45, '#A2AAB6');
  grad.addColorStop(0.78, '#7A828F');
  grad.addColorStop(1, '#545C67');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 10; i < r - 6; i += 2) {
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(20,24,30,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, i, 0, Math.PI * 2);
    ctx.stroke();

    bCtx.strokeStyle = i % 4 === 0 ? '#9C9C9C' : '#747474';
    bCtx.lineWidth = 0.8;
    bCtx.beginPath();
    bCtx.arc(cx, cy, i, 0, Math.PI * 2);
    bCtx.stroke();
  }

  ctx.strokeStyle = '#E6ECF5';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 18, 0, Math.PI * 2);
  ctx.stroke();

  bCtx.strokeStyle = '#323232';
  bCtx.lineWidth = 5;
  bCtx.beginPath();
  ctx.arc(cx, cy, r - 20, 0, Math.PI * 2);
  bCtx.stroke();

  const drawShield = (targetCtx: CanvasRenderingContext2D, isBump: boolean) => {
    targetCtx.save();
    targetCtx.translate(cx, cy);
    targetCtx.rotate(-Math.PI / 2);

    const w = 96;
    const h = 112;

    targetCtx.beginPath();
    targetCtx.moveTo(-w / 2, -h * 0.42);
    targetCtx.lineTo(w / 2, -h * 0.42);
    targetCtx.lineTo(w / 2, h * 0.04);
    targetCtx.bezierCurveTo(w / 2, h * 0.34, 0, h * 0.48, 0, h * 0.5);
    targetCtx.bezierCurveTo(0, h * 0.48, -w / 2, h * 0.34, -w / 2, h * 0.04);
    targetCtx.closePath();

    targetCtx.fillStyle = isBump ? '#D6D6D6' : '#B8C0CC';
    targetCtx.fill();
    targetCtx.strokeStyle = isBump ? '#222222' : '#404752';
    targetCtx.lineWidth = 8;
    targetCtx.stroke();

    targetCtx.scale(0.68, 0.68);
    targetCtx.strokeStyle = isBump ? '#444444' : '#EBF0F8';
    targetCtx.lineWidth = 5;
    targetCtx.stroke();

    targetCtx.restore();
  };

  drawShield(ctx, false);
  drawShield(bCtx, true);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
}

/**
 * Procedural Fractured Charcoal Slate Stone Base Texture
 */
function createSlateStoneMaps(anisotropy: number) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#181B20';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rand = mulberry32(31942);
  for (let i = 0; i < 480; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rw = 28 + rand() * 150;
    const rh = 6 + rand() * 28;
    const v = Math.floor(17 + rand() * 28);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.38)`;
    ctx.fillRect(x, y, rw, rh);

    const bv = Math.floor(80 + rand() * 96);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.42)`;
    bCtx.fillRect(x, y, rw, rh);
  }

  for (let i = 0; i < 16000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.038)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(x, y, 2, 2);

    const bv = Math.floor(85 + rand() * 82);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
}

/**
 * Helper: Seamless Lofted Sculpted Anatomical Horn Lug (sweeps directly out of round case wall)
 * Produces an organic tapered watch lug with chamfered top-outer edge and crisp straight strap face.
 */
function createSeamlessSculptedLugGeometry(
  xSide: 1 | -1,
  zDir: 1 | -1
): { bodyGeom: THREE.BufferGeometry; chamferGeom: THREE.BufferGeometry } {
  const steps = 18;
  const innerX = xSide * 0.80; // Straight parallel inner strap-lug clearance (1.60mm lug width)

  // Cross-section profile vertices in (x, y) around each lug station:
  // 0: top-inner, 1: top-outer chamfer inner shoulder, 2: top-outer chamfer lower edge,
  // 3: bottom-outer, 4: bottom-inner
  const buildLoft = (onlyChamferStrip: boolean) => {
    const positions: number[] = [];
    const indices: number[] = [];
    const ringCount = onlyChamferStrip ? 4 : 6;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Smooth axial sweep from inside case band (z ~ 1.48) out to rounded lug tip (z ~ 2.66)
      const zCenter = zDir * (1.46 + t * 1.18);

      // Outer width flares out gently from case wall (x ~ 1.38) tapering to sleek tip (x ~ 1.06)
      const outerX =
        xSide *
        (1.38 * Math.pow(1 - t, 1.2) +
          1.22 * (1 - t) * t * 2.1 +
          1.01 * Math.pow(t, 1.35));

      // Top face curves gently downward toward lug tip
      const topY = 0.215 - Math.pow(t, 1.65) * 0.36;
      const bottomY = -0.23 - Math.pow(t, 1.4) * 0.24;
      const thickness = topY - bottomY;
      const chamferH = Math.min(thickness * 0.26, 0.055 + t * 0.02);
      const chamferW = (outerX - innerX) * (0.28 + t * 0.14);

      // Rounded tip closing taper on final 2 stations
      const tipRound = t > 0.92 ? (t - 0.92) / 0.08 : 0;
      const zAdj = zCenter - zDir * tipRound * 0.02;

      if (onlyChamferStrip) {
        const cPts = [
          [outerX - chamferW * 1.1, topY + 0.002],
          [outerX - chamferW * 0.2, topY - chamferH * 0.18],
          [outerX + xSide * 0.004, topY - chamferH],
          [outerX - chamferW * 0.9, topY - chamferH * 0.72],
        ];
        cPts.forEach(([px, py]) => positions.push(px, py, zAdj));
      } else {
        const pts = [
          [innerX, topY],
          [outerX - chamferW, topY],
          [outerX, topY - chamferH],
          [outerX - xSide * 0.025, bottomY + 0.04],
          [outerX - chamferW * 0.55, bottomY],
          [innerX, bottomY + 0.015],
        ];
        pts.forEach(([px, py]) => positions.push(px, py, zAdj));
      }
    }

    const needFlip = xSide * zDir < 0;
    for (let i = 0; i < steps; i++) {
      for (let j = 0; j < ringCount; j++) {
        const jNext = (j + 1) % ringCount;
        const a = i * ringCount + j;
        const b = (i + 1) * ringCount + j;
        const c = (i + 1) * ringCount + jNext;
        const d = i * ringCount + jNext;
        if (needFlip) {
          indices.push(a, d, b);
          indices.push(b, d, c);
        } else {
          indices.push(a, b, d);
          indices.push(b, c, d);
        }
      }
    }

    // Cap front tip face
    const tipBase = steps * ringCount;
    for (let j = 1; j < ringCount - 1; j++) {
      if (needFlip) indices.push(tipBase, tipBase + j + 1, tipBase + j);
      else indices.push(tipBase, tipBase + j, tipBase + j + 1);
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  };

  return { bodyGeom: buildLoft(false), chamferGeom: buildLoft(true) };
}

/**
 * Helper: Build TRUE 3D Faceted Spine-Ridge Leaf (Feuille) Hand Geometry
 * Has an actual pitched ridge down its centerline so left and right facets catch light distinctly!
 */
function createFacetedLeafHandGeometry(
  tipLength: number,
  tailLength: number,
  maxHalfWidth: number,
  ridgeHeight: number
): THREE.BufferGeometry {
  const segs = 20;
  const positions: number[] = [];
  const indices: number[] = [];

  // Spine from -tailLength (rear) to +tipLength (needle point) along +Z in local hand space
  // Wait: watch hand points toward -Z for 12 o'clock, so build pointing toward -Z!
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = rear tail, 1 = needle tip
    const zPos = tailLength - t * (tailLength + tipLength);

    // Classic leaf / feuille width envelope
    let wFactor = 0;
    if (t < 0.25) {
      wFactor = 0.35 + (t / 0.25) * 0.65;
    } else {
      const rem = (t - 0.25) / 0.75;
      wFactor = Math.cos(rem * Math.PI * 0.5);
      wFactor = Math.pow(Math.max(0, wFactor), 0.78);
    }
    const hw = maxHalfWidth * wFactor;
    const rh = ridgeHeight * (0.45 + 0.55 * wFactor);
    const edgeY = 0.002;
    const bottomY = -0.006;

    // 4 vertices per cross-section diamond: left-edge, top-ridge, right-edge, bottom-spine
    positions.push(-hw, edgeY, zPos);
    positions.push(0, rh, zPos);
    positions.push(hw, edgeY, zPos);
    positions.push(0, bottomY, zPos);
  }

  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < 4; j++) {
      const jNext = (j + 1) % 4;
      const a = i * 4 + j;
      const b = (i + 1) * 4 + j;
      const c = (i + 1) * 4 + jNext;
      const d = i * 4 + jNext;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Helper: Build a real spoked toothed mechanical watch gear wheel
 */
function createSpokedGearGeometry(
  outerRadius: number,
  toothCount: number,
  spokeCount: number,
  thickness: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const rootR = outerRadius * 0.87;
  const step = (Math.PI * 2) / toothCount;

  for (let i = 0; i < toothCount; i++) {
    const a = i * step;
    const a0 = a;
    const a1 = a + step * 0.22;
    const a2 = a + step * 0.36;
    const a3 = a + step * 0.64;
    const a4 = a + step * 0.78;

    if (i === 0) shape.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    else shape.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  const hubR = outerRadius * 0.26;
  const rimInnerR = outerRadius * 0.72;
  const spokeAngle = (Math.PI * 2) / spokeCount;
  const pad = 0.17;

  for (let s = 0; s < spokeCount; s++) {
    const startA = s * spokeAngle + pad;
    const endA = (s + 1) * spokeAngle - pad;
    const hole = new THREE.Path();
    hole.moveTo(Math.cos(startA) * hubR, Math.sin(startA) * hubR);
    hole.absarc(0, 0, hubR, startA, endA, false);
    hole.lineTo(Math.cos(endA) * rimInnerR, Math.sin(endA) * rimInnerR);
    hole.absarc(0, 0, rimInnerR, endA, startA, true);
    hole.closePath();
    shape.holes.push(hole);
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geom.center();
  geom.rotateX(Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Helper: Build sculpted curved charcoal nubuck strap loop + return strap coordinates for 3D stitches
 */
function createCurvedStrapSectionGeometry(
  curvePoints: THREE.Vector3[],
  width: number,
  thickness: number
): { geometry: THREE.BufferGeometry; curve: THREE.CatmullRomCurve3 } {
  const curve = new THREE.CatmullRomCurve3(curvePoints);
  const segs = 40;
  const profSegs = 14;
  const frames = curve.computeFrenetFrames(segs, false);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const crossSection: Array<[number, number]> = [];
  for (let j = 0; j <= profSegs; j++) {
    const theta = (j / profSegs) * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const u = Math.sign(cosT) * Math.pow(Math.abs(cosT), 0.36) * (width / 2);
    const v = Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.72) * (thickness / 2);
    crossSection.push([u, v]);
  }

  const xAxis = new THREE.Vector3(1, 0, 0);
  const normal = new THREE.Vector3();

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const pt = curve.getPointAt(t);
    const tangent = frames.tangents[i];
    normal.crossVectors(tangent, xAxis).normalize();

    const taper = 1.0 - t * 0.14;

    for (let j = 0; j <= profSegs; j++) {
      const [u, v] = crossSection[j];
      positions.push(pt.x + u * taper, pt.y + normal.y * v, pt.z + normal.z * v);
      uvs.push(0.5 + (u * taper) / width, t);
    }
  }

  const rowStride = profSegs + 1;
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < profSegs; j++) {
      const a = i * rowStride + j;
      const b = (i + 1) * rowStride + j;
      const c = (i + 1) * rowStride + (j + 1);
      const d = i * rowStride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return { geometry: geom, curve };
}

/**
 * Builds the photorealistic 3D CHRONOVA No. 01 matching the Hero Section flagship watch
 */
export function buildWatchModel(isSoftwareGl: boolean, maxAnisotropy = 8): WatchAnimationHandles {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'CHRONOVA_WATCH';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeom = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // Micro-Textures
  const brushedMaps = createBrushedMetalMaps(maxAnisotropy);
  trackTex(brushedMaps.bumpMap);
  trackTex(brushedMaps.roughnessMap);

  const strapMaps = createSuedeStrapMaps(maxAnisotropy);
  trackTex(strapMaps.map);
  trackTex(strapMaps.bumpMap);

  const mainDialMaps = createMainDialMaps(maxAnisotropy);
  trackTex(mainDialMaps.map);
  trackTex(mainDialMaps.bumpMap);

  const subDialMaps = createSubDialMaps(maxAnisotropy);
  trackTex(subDialMaps.map);
  trackTex(subDialMaps.bumpMap);

  const genevaMaps = createGenevaStripesMaps(maxAnisotropy);
  trackTex(genevaMaps.map);
  trackTex(genevaMaps.bumpMap);

  const perlageMaps = createPerlageMaps(maxAnisotropy);
  trackTex(perlageMaps.map);
  trackTex(perlageMaps.bumpMap);

  const crownMaps = createCrownCapMaps(maxAnisotropy);
  trackTex(crownMaps.map);
  trackTex(crownMaps.bumpMap);

  const casebackRingTex = createCasebackRingTexture(maxAnisotropy);
  trackTex(casebackRingTex);

  const slateMaps = createSlateStoneMaps(maxAnisotropy);
  trackTex(slateMaps.map);
  trackTex(slateMaps.bumpMap);

  // Calibrated Haute Horlogerie PBR Materials
  const titaniumBrushed = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xB8BEC8,
      metalness: 0.96,
      roughness: 0.27,
      roughnessMap: brushedMaps.roughnessMap,
      bumpMap: brushedMaps.bumpMap,
      bumpScale: 0.004,
      anisotropy: 0.85,
      envMapIntensity: 1.4,
    })
  );

  const titaniumPolishedBevel = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xF0F3F9,
      metalness: 0.99,
      roughness: 0.035,
      clearcoat: 0.55,
      clearcoatRoughness: 0.025,
      envMapIntensity: 1.6,
    })
  );

  const titaniumRehaut = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x263244, // Deep cool slate-blue internal crystal edge reflection tone
      metalness: 0.85,
      roughness: 0.22,
      bumpMap: brushedMaps.bumpMap,
      bumpScale: 0.002,
      envMapIntensity: 1.15,
    })
  );

  const rhodiumHourMarker = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xFAFCFF,
      metalness: 0.99,
      roughness: 0.045,
      clearcoat: 0.4,
      clearcoatRoughness: 0.025,
      envMapIntensity: 1.65,
    })
  );

  const champagneGold = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xE8CCA0,
      metalness: 0.95,
      roughness: 0.13,
      clearcoat: 0.3,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.45,
    })
  );

  const gearBrass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xD8B467,
      metalness: 0.94,
      roughness: 0.20,
      anisotropy: 0.5,
      envMapIntensity: 1.25,
    })
  );

  const bluedSteel = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1659B5,
      metalness: 0.92,
      roughness: 0.11,
      clearcoat: 0.6,
      clearcoatRoughness: 0.035,
      envMapIntensity: 1.5,
    })
  );

  const rubyJewel = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xB50B2E,
      metalness: 0.08,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      ior: 1.77,
      transparent: true,
      opacity: 0.94,
    })
  );

  const sapphireGlass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xF4F8FF,
      metalness: 0.02,
      roughness: 0.008,
      transparent: true,
      opacity: 0.09,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.008,
      ior: 1.77,
      depthWrite: false,
      envMapIntensity: 1.8,
    })
  );

  const sapphireEdgeTint = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xDFECFC,
      metalness: 0.10,
      roughness: 0.015,
      transparent: true,
      opacity: 0.48,
      clearcoat: 1.0,
      ior: 1.77,
      depthWrite: false,
      envMapIntensity: 1.7,
    })
  );

  const suedeStrapMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: strapMaps.map,
      bumpMap: strapMaps.bumpMap,
      bumpScale: 0.016,
      metalness: 0.02,
      roughness: 0.92,
      sheen: 0.62,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color(0x5A616E),
      envMapIntensity: 0.65,
    })
  );

  const threadStitchMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x565C68,
      roughness: 0.72,
      metalness: 0.05,
    })
  );

  const slatePlinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: slateMaps.map,
      bumpMap: slateMaps.bumpMap,
      bumpScale: 0.036,
      roughness: 0.85,
      metalness: 0.08,
      transparent: true,
      opacity: 1.0,
      envMapIntensity: 0.7,
    })
  );

  // Tilted showcase parent (stands watch upright naturally on the slate rock like Hero Photo!)
  const watchAssembly = new THREE.Group();
  watchAssembly.rotation.x = 0.44; // ~25° heroic forward poise toward camera
  watchAssembly.position.y = 0.18;

  const caseGroup = new THREE.Group();
  const bezelGroup = new THREE.Group();
  const crystalGroup = new THREE.Group();
  const dialGroup = new THREE.Group();
  const handsGroup = new THREE.Group();
  const movementGroup = new THREE.Group();
  const casebackGroup = new THREE.Group();
  const strapGroup = new THREE.Group();
  const plinthGroup = new THREE.Group();

  rootGroup.add(plinthGroup);
  rootGroup.add(watchAssembly);

  watchAssembly.add(strapGroup);
  watchAssembly.add(casebackGroup);
  watchAssembly.add(movementGroup);
  watchAssembly.add(caseGroup);
  watchAssembly.add(dialGroup);
  watchAssembly.add(handsGroup);
  watchAssembly.add(bezelGroup);
  watchAssembly.add(crystalGroup);

  // ==========================================
  // 0. NATURAL DARK VOLCANIC SLATE PLINTH
  // ==========================================
  const slateShape = new THREE.Shape();
  const slateRadius = 5.6;
  const slatePts = 36;
  const slateRand = mulberry32(8842);
  for (let i = 0; i < slatePts; i++) {
    const a = (i / slatePts) * Math.PI * 2;
    const jag = 0.91 + slateRand() * 0.16;
    const x = Math.cos(a) * slateRadius * jag;
    const y = Math.sin(a) * slateRadius * 0.86 * jag;
    if (i === 0) slateShape.moveTo(x, y);
    else slateShape.lineTo(x, y);
  }
  slateShape.closePath();

  const slateGeom = trackGeom(
    new THREE.ExtrudeGeometry(slateShape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.12,
      bevelSegments: 2,
    })
  );
  slateGeom.rotateX(Math.PI / 2);
  slateGeom.computeVertexNormals();
  const slateMesh = new THREE.Mesh(slateGeom, slatePlinthMat);
  slateMesh.position.set(0, -1.62, -0.35);
  plinthGroup.add(slateMesh);

  // ==========================================
  // 1. MONOBLOC GRADE 5 TITANIUM CASE MIDDLE & SEAMLESS LOFTED LUGS
  // ==========================================
  const caseRadius = 2.0;
  const caseHeight = 0.46;

  const caseProfile = [
    new THREE.Vector2(1.42, -caseHeight / 2),
    new THREE.Vector2(caseRadius - 0.08, -caseHeight / 2),
    new THREE.Vector2(caseRadius - 0.015, -caseHeight / 2 + 0.05),
    new THREE.Vector2(caseRadius, -0.03),
    new THREE.Vector2(caseRadius + 0.008, 0.03),
    new THREE.Vector2(caseRadius - 0.025, caseHeight / 2 - 0.045),
    new THREE.Vector2(caseRadius - 0.06, caseHeight / 2),
    new THREE.Vector2(1.78, caseHeight / 2),
  ];
  const caseMiddleGeom = trackGeom(new THREE.LatheGeometry(caseProfile, 96));
  caseMiddleGeom.computeVertexNormals();
  const caseMiddleMesh = new THREE.Mesh(caseMiddleGeom, titaniumBrushed);
  caseGroup.add(caseMiddleMesh);

  const topChamferMesh = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(caseRadius - 0.06, caseRadius - 0.02, 0.045, 96, 1, true)),
    titaniumPolishedBevel
  );
  topChamferMesh.position.y = caseHeight / 2 - 0.022;
  caseGroup.add(topChamferMesh);

  const bottomChamferMesh = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(caseRadius - 0.015, caseRadius - 0.08, 0.048, 96, 1, true)),
    titaniumPolishedBevel
  );
  bottomChamferMesh.position.y = -caseHeight / 2 + 0.024;
  caseGroup.add(bottomChamferMesh);

  // Dark cool slate-blue vertical rehaut around dial perimeter
  const rehautMesh = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(1.80, 1.785, 0.14, 96, 1, true)),
    titaniumRehaut
  );
  rehautMesh.material.side = THREE.DoubleSide;
  rehautMesh.position.y = caseHeight / 2 + 0.035;
  caseGroup.add(rehautMesh);

  // Seamless Lofted Sculpted Lugs + Mirror Chamfer Wings
  (
    [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ] as Array<[1 | -1, 1 | -1]>
  ).forEach(([xSide, zDir]) => {
    const { bodyGeom, chamferGeom } = createSeamlessSculptedLugGeometry(xSide, zDir);
    trackGeom(bodyGeom);
    trackGeom(chamferGeom);
    caseGroup.add(new THREE.Mesh(bodyGeom, titaniumBrushed));
    caseGroup.add(new THREE.Mesh(chamferGeom, titaniumPolishedBevel));
  });

  // Visible stainless steel spring bars between lug tips
  const springBarGeom = trackGeom(new THREE.CylinderGeometry(0.030, 0.030, 1.62, 16));
  [-1, 1].forEach((dir) => {
    const bar = new THREE.Mesh(springBarGeom, titaniumPolishedBevel);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, -0.15, dir * 2.16);
    caseGroup.add(bar);
  });

  // ==============================================================
  // 1.5 22-FLUTE GRADE 5 TITANIUM CROWN (3 O'CLOCK)
  // ==============================================================
  const crownGroup = new THREE.Group();
  crownGroup.name = 'CrownGroup';
  const baseCrownX = caseRadius - 0.025;
  crownGroup.position.set(baseCrownX, -0.01, 0);
  crownGroup.rotation.z = -Math.PI / 2;

  const collarMesh = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(0.165, 0.205, 0.055, 40)),
    titaniumPolishedBevel
  );
  collarMesh.position.y = 0.025;
  crownGroup.add(collarMesh);

  const gasketMesh = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(0.148, 0.148, 0.022, 28)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0E1014, roughness: 0.85, metalness: 0.06 }))
  );
  gasketMesh.position.y = 0.058;
  crownGroup.add(gasketMesh);

  const crownNeck = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(0.215, 0.16, 0.038, 40)),
    titaniumPolishedBevel
  );
  crownNeck.position.y = 0.085;
  crownGroup.add(crownNeck);

  const fluteCount = 22;
  const crownSamples = fluteCount * 6;
  const rMid = 0.242;
  const rAmp = 0.019;
  const crownShape = new THREE.Shape();

  for (let i = 0; i <= crownSamples; i++) {
    const theta = (i / crownSamples) * Math.PI * 2;
    const wave = Math.cos(theta * fluteCount);
    const shaped = Math.sign(wave) * Math.pow(Math.abs(wave), 0.6);
    const rad = rMid + rAmp * shaped;
    const x = Math.cos(theta) * rad;
    const y = Math.sin(theta) * rad;
    if (i === 0) crownShape.moveTo(x, y);
    else crownShape.lineTo(x, y);
  }
  crownShape.closePath();

  const crownFlutedGeom = trackGeom(
    new THREE.ExtrudeGeometry(crownShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.026,
      bevelSize: 0.016,
      bevelSegments: 4,
    })
  );
  crownFlutedGeom.center();
  crownFlutedGeom.computeVertexNormals();
  const crownFlutedMesh = new THREE.Mesh(crownFlutedGeom, titaniumPolishedBevel);
  crownFlutedMesh.rotation.x = Math.PI / 2;
  crownFlutedMesh.position.y = 0.19;
  crownGroup.add(crownFlutedMesh);

  const crownRetainingRing = new THREE.Mesh(
    trackGeom(new THREE.TorusGeometry(0.192, 0.014, 18, 56)),
    titaniumPolishedBevel
  );
  crownRetainingRing.rotation.x = Math.PI / 2;
  crownRetainingRing.position.y = 0.286;
  crownGroup.add(crownRetainingRing);

  const crownCapMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: crownMaps.map,
      bumpMap: crownMaps.bumpMap,
      bumpScale: 0.008,
      metalness: 0.95,
      roughness: 0.24,
      anisotropy: 0.6,
      envMapIntensity: 1.35,
    })
  );
  const crownCapMesh = new THREE.Mesh(
    trackGeom(new THREE.CircleGeometry(0.190, 48)),
    crownCapMat
  );
  crownCapMesh.rotation.x = -Math.PI / 2;
  crownCapMesh.position.y = 0.288;
  crownGroup.add(crownCapMesh);

  caseGroup.add(crownGroup);

  // ==========================================
  // 2. SLEEK EXPANSIVE STEPPED MIRROR-POLISHED BEZEL
  // ==========================================
  const bezelGeom = trackGeom(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(1.795, 0.0),
        new THREE.Vector2(1.94, 0.0),
        new THREE.Vector2(2.005, 0.022),
        new THREE.Vector2(1.995, 0.055),
        new THREE.Vector2(1.945, 0.092),
        new THREE.Vector2(1.90, 0.125),
        new THREE.Vector2(1.855, 0.155),
        new THREE.Vector2(1.815, 0.168),
        new THREE.Vector2(1.798, 0.145),
        new THREE.Vector2(1.79, 0.075),
      ],
      96
    )
  );
  bezelGeom.computeVertexNormals();
  const bezelMesh = new THREE.Mesh(bezelGeom, titaniumPolishedBevel);
  bezelMesh.position.y = caseHeight / 2;
  bezelGroup.add(bezelMesh);

  // ==========================================
  // 3. BOX-DOMED SAPPHIRE CRYSTAL & DOUBLE OPTICAL EDGE RINGS
  // ==========================================
  const crystalProfile = [
    new THREE.Vector2(0.0, 0.31),
    new THREE.Vector2(0.85, 0.305),
    new THREE.Vector2(1.45, 0.292),
    new THREE.Vector2(1.71, 0.268),
    new THREE.Vector2(1.79, 0.222),
    new THREE.Vector2(1.802, 0.145),
  ];
  const crystalGeom = trackGeom(new THREE.LatheGeometry(crystalProfile, 96));
  crystalGeom.computeVertexNormals();
  const crystalMesh = new THREE.Mesh(crystalGeom, sapphireGlass);
  crystalMesh.position.y = caseHeight / 2;
  crystalMesh.renderOrder = 12;
  crystalGroup.add(crystalMesh);

  const crystalOuterRim = new THREE.Mesh(
    trackGeom(new THREE.TorusGeometry(1.782, 0.014, 16, 88)),
    sapphireEdgeTint
  );
  crystalOuterRim.rotation.x = Math.PI / 2;
  crystalOuterRim.position.y = caseHeight / 2 + 0.218;
  crystalOuterRim.renderOrder = 13;
  crystalGroup.add(crystalOuterRim);

  const crystalInnerMeniscus = new THREE.Mesh(
    trackGeom(new THREE.TorusGeometry(1.755, 0.010, 14, 88)),
    sapphireEdgeTint
  );
  crystalInnerMeniscus.rotation.x = Math.PI / 2;
  crystalInnerMeniscus.position.y = caseHeight / 2 + 0.188;
  crystalInnerMeniscus.renderOrder = 13;
  crystalGroup.add(crystalInnerMeniscus);

  // ==========================================
  // 4. FROSTED OBSIDIAN DIAL WITH PHYSICAL 3D RECESSED SUB-DIAL & FACETED BATONS
  // ==========================================
  const dialRadius = 1.792;
  const subDialRadius = 0.50;
  const subDialZ = 0.68;

  // Main upper dial shape with physical circular cutout for the 6 o'clock small-seconds sub-dial!
  const mainDialShape = new THREE.Shape();
  mainDialShape.absarc(0, 0, dialRadius, 0, Math.PI * 2, false);
  const subDialHole = new THREE.Path();
  // Note: Extrude/Shape lies in XY before rotating -Math.PI/2 around X (Y becomes -Z)
  subDialHole.absarc(0, -subDialZ, subDialRadius, 0, Math.PI * 2, true);
  mainDialShape.holes.push(subDialHole);

  const mainDialGeom = trackGeom(
    new THREE.ShapeGeometry(mainDialShape, 72)
  );
  // Map planar circular UVs to [0, 1] across [-dialRadius, +dialRadius]
  const mdPos = mainDialGeom.attributes.position;
  const mdUvs = new Float32Array(mdPos.count * 2);
  for (let i = 0; i < mdPos.count; i++) {
    mdUvs[i * 2] = 0.5 + mdPos.getX(i) / (dialRadius * 2);
    mdUvs[i * 2 + 1] = 0.5 + mdPos.getY(i) / (dialRadius * 2);
  }
  mainDialGeom.setAttribute('uv', new THREE.BufferAttribute(mdUvs, 2));

  const mainDialMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: mainDialMaps.map,
      bumpMap: mainDialMaps.bumpMap,
      bumpScale: 0.0055,
      roughness: 0.62,
      metalness: 0.14,
      clearcoat: 0.05,
      clearcoatRoughness: 0.45,
      envMapIntensity: 0.95,
    })
  );
  const mainDialMesh = new THREE.Mesh(mainDialGeom, mainDialMat);
  mainDialMesh.rotation.x = -Math.PI / 2;
  mainDialMesh.position.y = caseHeight / 2 - 0.016;
  dialGroup.add(mainDialMesh);

  // Backing dark obsidian plate behind main dial (forms recessed sub-dial well wall)
  const dialWellWall = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(subDialRadius + 0.006, subDialRadius, 0.032, 64, 1, true)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0A0B0E, roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide }))
  );
  dialWellWall.position.set(0, caseHeight / 2 - 0.032, subDialZ);
  dialGroup.add(dialWellWall);

  // Recessed Azurage Small-Seconds Sub-Dial Disc (seated 0.028 units LOWER than main dial!)
  const subDialMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: subDialMaps.map,
      bumpMap: subDialMaps.bumpMap,
      bumpScale: 0.005,
      roughness: 0.52,
      metalness: 0.22,
      anisotropy: 0.4,
      envMapIntensity: 1.05,
    })
  );
  const subDialDisc = new THREE.Mesh(
    trackGeom(new THREE.CircleGeometry(subDialRadius + 0.005, 64)),
    subDialMat
  );
  subDialDisc.rotation.x = -Math.PI / 2;
  subDialDisc.position.set(0, caseHeight / 2 - 0.044, subDialZ);
  dialGroup.add(subDialDisc);

  // Subtle metallic bevel ring around small-seconds sub-dial opening
  const subDialRim = new THREE.Mesh(
    trackGeom(new THREE.TorusGeometry(subDialRadius, 0.006, 12, 64)),
    titaniumPolishedBevel
  );
  subDialRim.rotation.x = Math.PI / 2;
  subDialRim.position.set(0, caseHeight / 2 - 0.017, subDialZ);
  dialGroup.add(subDialRim);

  // Five-sided faceted diamond-cut white-gold hour batons
  const batonProfile = new THREE.Shape();
  batonProfile.moveTo(-0.026, 0);
  batonProfile.lineTo(-0.022, 0.018);
  batonProfile.lineTo(0, 0.040);
  batonProfile.lineTo(0.022, 0.018);
  batonProfile.lineTo(0.026, 0);
  batonProfile.closePath();

  const regularBatonGeom = trackGeom(
    new THREE.ExtrudeGeometry(batonProfile, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.010,
      bevelSize: 0.007,
      bevelSegments: 2,
    })
  );
  regularBatonGeom.center();

  const sixBatonGeom = trackGeom(
    new THREE.ExtrudeGeometry(batonProfile, {
      depth: 0.095,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2,
    })
  );
  sixBatonGeom.center();

  // Twin parallel batons at 12 o'clock (exact hero match)
  const doubleBatonShape = new THREE.Shape();
  doubleBatonShape.moveTo(-0.058, 0);
  doubleBatonShape.lineTo(-0.050, 0.018);
  doubleBatonShape.lineTo(-0.031, 0.040);
  doubleBatonShape.lineTo(-0.012, 0.018);
  doubleBatonShape.lineTo(-0.010, 0);
  doubleBatonShape.lineTo(0.010, 0);
  doubleBatonShape.lineTo(0.012, 0.018);
  doubleBatonShape.lineTo(0.031, 0.040);
  doubleBatonShape.lineTo(0.050, 0.018);
  doubleBatonShape.lineTo(0.058, 0);
  doubleBatonShape.closePath();

  const twelveBatonGeom = trackGeom(
    new THREE.ExtrudeGeometry(doubleBatonShape, {
      depth: 0.27,
      bevelEnabled: true,
      bevelThickness: 0.010,
      bevelSize: 0.007,
      bevelSegments: 2,
    })
  );
  twelveBatonGeom.center();

  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6;
    const is12 = i === 0;
    const is6 = i === 6;
    const markerRadius = is6 ? 1.54 : 1.42;
    const geom = is12 ? twelveBatonGeom : is6 ? sixBatonGeom : regularBatonGeom;

    const marker = new THREE.Mesh(geom, rhodiumHourMarker);
    marker.position.set(
      Math.sin(angle) * markerRadius,
      caseHeight / 2 + 0.002,
      -Math.cos(angle) * markerRadius
    );
    marker.rotation.y = -angle;
    dialGroup.add(marker);
  }

  // ==========================================
  // 5. 3D FACETED SPINE CHAMPAGNE GOLD FEUILLE HANDS & BLUED SECONDS NEEDLE
  // ==========================================
  const pinionRing = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(0.088, 0.095, 0.030, 32)),
    champagneGold
  );
  pinionRing.position.y = caseHeight / 2 + 0.046;
  handsGroup.add(pinionRing);

  const centerAxlePin = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(0.030, 0.030, 0.040, 24)),
    titaniumPolishedBevel
  );
  centerAxlePin.position.y = caseHeight / 2 + 0.050;
  handsGroup.add(centerAxlePin);

  // Faceted Hour Hand
  const hourHandGroup = new THREE.Group();
  hourHandGroup.position.set(0, caseHeight / 2 + 0.028, 0);
  const hourHandGeom = trackGeom(createFacetedLeafHandGeometry(1.04, 0.14, 0.072, 0.024));
  hourHandGroup.add(new THREE.Mesh(hourHandGeom, champagneGold));
  handsGroup.add(hourHandGroup);

  // Faceted Minute Hand
  const minuteHandGroup = new THREE.Group();
  minuteHandGroup.position.set(0, caseHeight / 2 + 0.050, 0);
  const minuteHandGeom = trackGeom(createFacetedLeafHandGeometry(1.56, 0.18, 0.058, 0.021));
  minuteHandGroup.add(new THREE.Mesh(minuteHandGeom, champagneGold));
  handsGroup.add(minuteHandGroup);

  // Flame-Blued Steel Small Seconds Hand centered cleanly in the recessed sub-dial
  const secondsHandGroup = new THREE.Group();
  secondsHandGroup.position.set(0, caseHeight / 2 - 0.030, subDialZ);

  secondsHandGroup.add(
    new THREE.Mesh(trackGeom(new THREE.CylinderGeometry(0.038, 0.038, 0.024, 24)), bluedSteel)
  );
  secondsHandGroup.add(
    new THREE.Mesh(
      trackGeom(new THREE.CylinderGeometry(0.015, 0.015, 0.030, 16)),
      titaniumPolishedBevel
    )
  );

  const secHandGeom = trackGeom(createFacetedLeafHandGeometry(0.39, 0.13, 0.018, 0.010));
  const secHandMesh = new THREE.Mesh(secHandGeom, bluedSteel);
  secHandMesh.position.y = 0.006;
  secondsHandGroup.add(secHandMesh);
  handsGroup.add(secondsHandGroup);

  // ==========================================
  // 6. CALIBRE C-01 MECHANICAL MOVEMENT (EXHIBITION CASEBACK)
  // ==========================================
  const mainplateMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: perlageMaps.map,
      bumpMap: perlageMaps.bumpMap,
      bumpScale: 0.004,
      metalness: 0.90,
      roughness: 0.26,
      envMapIntensity: 1.25,
    })
  );
  const mainplateMesh = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(1.66, 1.66, 0.085, 64)),
    mainplateMat
  );
  mainplateMesh.position.y = -0.05;
  movementGroup.add(mainplateMesh);

  const bridgeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: genevaMaps.map,
      bumpMap: genevaMaps.bumpMap,
      bumpScale: 0.006,
      metalness: 0.88,
      roughness: 0.22,
      anisotropy: 0.5,
      envMapIntensity: 1.35,
    })
  );

  const bridgeShape = new THREE.Shape();
  bridgeShape.absarc(0, 0, 1.54, -Math.PI * 0.65, Math.PI * 0.72, false);
  bridgeShape.bezierCurveTo(-0.55, 0.45, -0.35, -0.25, -0.82, -1.28);
  bridgeShape.closePath();

  const bridgeGeom = trackGeom(
    new THREE.ExtrudeGeometry(bridgeShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 3,
      curveSegments: 32,
    })
  );
  bridgeGeom.rotateX(Math.PI / 2);
  bridgeGeom.computeVertexNormals();
  const bridgeMesh = new THREE.Mesh(bridgeGeom, bridgeMat);
  bridgeMesh.position.y = -0.105;
  movementGroup.add(bridgeMesh);

  const barrelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xDCD5C6,
      metalness: 0.92,
      roughness: 0.22,
      bumpMap: brushedMaps.bumpMap,
      bumpScale: 0.003,
      anisotropy: 0.7,
    })
  );
  const ratchetGeom = trackGeom(createSpokedGearGeometry(0.45, 36, 6, 0.025));

  [
    { x: -0.56, z: -0.44 },
    { x: 0.46, z: -0.54 },
  ].forEach((bPos) => {
    const barrel = new THREE.Mesh(
      trackGeom(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 40)),
      barrelMat
    );
    barrel.position.set(bPos.x, -0.095, bPos.z);
    movementGroup.add(barrel);

    const ratchet = new THREE.Mesh(ratchetGeom, titaniumPolishedBevel);
    ratchet.position.set(bPos.x, -0.145, bPos.z);
    movementGroup.add(ratchet);
  });

  const centerWheel = new THREE.Mesh(
    trackGeom(createSpokedGearGeometry(0.42, 32, 5, 0.02)),
    gearBrass
  );
  centerWheel.position.set(0.05, -0.115, 0.04);
  movementGroup.add(centerWheel);

  const thirdWheel = new THREE.Mesh(
    trackGeom(createSpokedGearGeometry(0.32, 26, 5, 0.018)),
    gearBrass
  );
  thirdWheel.position.set(0.56, -0.120, 0.26);
  movementGroup.add(thirdWheel);

  const fourthWheel = new THREE.Mesh(
    trackGeom(createSpokedGearGeometry(0.26, 22, 4, 0.016)),
    gearBrass
  );
  fourthWheel.position.set(0.18, -0.124, 0.56);
  movementGroup.add(fourthWheel);

  const balanceGroup = new THREE.Group();
  balanceGroup.position.set(-0.56, -0.135, 0.52);

  const balanceRim = new THREE.Mesh(
    trackGeom(new THREE.TorusGeometry(0.41, 0.026, 16, 48)),
    champagneGold
  );
  balanceRim.rotation.x = Math.PI / 2;
  balanceGroup.add(balanceRim);

  const spokeGeom = trackGeom(new THREE.BoxGeometry(0.80, 0.014, 0.032));
  const spoke1 = new THREE.Mesh(spokeGeom, champagneGold);
  const spoke2 = new THREE.Mesh(spokeGeom, champagneGold);
  spoke2.rotation.y = Math.PI / 2;
  balanceGroup.add(spoke1, spoke2);

  const springPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 140; i++) {
    const t = i / 140;
    const angle = t * 5.5 * Math.PI * 2;
    const radius = 0.05 + t * 0.23;
    springPts.push(new THREE.Vector3(Math.cos(angle) * radius, 0.014, Math.sin(angle) * radius));
  }
  const hairspringMesh = new THREE.Mesh(
    trackGeom(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(springPts), 120, 0.005, 6, false)),
    bluedSteel
  );
  balanceGroup.add(hairspringMesh);

  for (let w = 0; w < 4; w++) {
    const wAngle = (w * Math.PI) / 2 + 0.35;
    const weightScrew = new THREE.Mesh(
      trackGeom(new THREE.CylinderGeometry(0.022, 0.022, 0.036, 12)),
      champagneGold
    );
    weightScrew.position.set(Math.sin(wAngle) * 0.41, 0, Math.cos(wAngle) * 0.41);
    balanceGroup.add(weightScrew);
  }
  movementGroup.add(balanceGroup);

  const chatonGeom = trackGeom(new THREE.CylinderGeometry(0.082, 0.09, 0.022, 24));
  const rubyGeom = trackGeom(new THREE.SphereGeometry(0.05, 16, 12));
  [
    { x: -0.56, z: 0.52 },
    { x: -0.56, z: -0.44 },
    { x: 0.46, z: -0.54 },
    { x: 0.05, z: 0.04 },
    { x: 0.56, z: 0.26 },
    { x: 0.18, z: 0.56 },
    { x: -0.14, z: 0.32 },
  ].forEach((pos) => {
    const chaton = new THREE.Mesh(chatonGeom, champagneGold);
    chaton.position.set(pos.x, -0.180, pos.z);
    movementGroup.add(chaton);

    const ruby = new THREE.Mesh(rubyGeom, rubyJewel);
    ruby.position.set(pos.x, -0.183, pos.z);
    movementGroup.add(ruby);
  });

  const screwHeadGeom = trackGeom(new THREE.CylinderGeometry(0.044, 0.044, 0.022, 18));
  const screwSlotGeom = trackGeom(new THREE.BoxGeometry(0.078, 0.008, 0.012));
  const screwSlotMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x0A1024 }));
  [
    { x: 0.88, z: 0.36, rot: 0.4 },
    { x: -0.98, z: 0.24, rot: 1.1 },
    { x: 0.15, z: -0.96, rot: 0.7 },
    { x: -0.28, z: -0.96, rot: 2.1 },
    { x: 0.96, z: -0.34, rot: 1.5 },
  ].forEach((sp) => {
    const scGroup = new THREE.Group();
    scGroup.position.set(sp.x, -0.183, sp.z);
    scGroup.rotation.y = sp.rot;
    scGroup.add(new THREE.Mesh(screwHeadGeom, bluedSteel));
    const slot = new THREE.Mesh(screwSlotGeom, screwSlotMat);
    slot.position.y = -0.01;
    scGroup.add(slot);
    movementGroup.add(scGroup);
  });

  // ==========================================
  // 7. OPEN ANNULAR EXHIBITION CASEBACK
  // ==========================================
  const casebackFrameProfile = [
    new THREE.Vector2(1.36, 0.025),
    new THREE.Vector2(1.40, 0.0),
    new THREE.Vector2(1.88, 0.0),
    new THREE.Vector2(1.94, 0.04),
    new THREE.Vector2(1.94, 0.075),
    new THREE.Vector2(1.36, 0.075),
  ];
  const casebackFrameMesh = new THREE.Mesh(
    trackGeom(new THREE.LatheGeometry(casebackFrameProfile, 80)),
    titaniumBrushed
  );
  casebackFrameMesh.position.y = -caseHeight / 2 - 0.068;
  casebackGroup.add(casebackFrameMesh);

  const casebackEngravedMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: casebackRingTex,
      metalness: 0.92,
      roughness: 0.26,
      envMapIntensity: 1.25,
    })
  );
  const casebackEngravedRing = new THREE.Mesh(
    trackGeom(new THREE.RingGeometry(1.38, 1.88, 72)),
    casebackEngravedMat
  );
  casebackEngravedRing.rotation.x = Math.PI / 2;
  casebackEngravedRing.position.y = -caseHeight / 2 - 0.070;
  casebackGroup.add(casebackEngravedRing);

  const rearSapphire = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(1.37, 1.37, 0.024, 64)),
    sapphireGlass
  );
  rearSapphire.position.y = -caseHeight / 2 - 0.048;
  rearSapphire.renderOrder = 11;
  casebackGroup.add(rearSapphire);

  // ==============================================================
  // 8. CHARCOAL MATTE NUBUCK STRAP WITH 3D RAISED SADDLE STITCHES
  // ==============================================================
  const topStrapGroup = new THREE.Group();
  const bottomStrapGroup = new THREE.Group();
  strapGroup.add(topStrapGroup);
  strapGroup.add(bottomStrapGroup);

  // Upper 12 o'clock arched cushion strap (curves gracefully behind upright watch)
  const topStrapCurve = [
    new THREE.Vector3(0, -0.14, -2.08),
    new THREE.Vector3(0, -0.02, -2.58),
    new THREE.Vector3(0, -0.14, -3.22),
    new THREE.Vector3(0, -0.64, -3.72),
    new THREE.Vector3(0, -1.32, -3.55),
    new THREE.Vector3(0, -1.78, -2.65),
  ];
  const topStrapBuilt = createCurvedStrapSectionGeometry(topStrapCurve, 1.56, 0.26);
  trackGeom(topStrapBuilt.geometry);
  topStrapGroup.add(new THREE.Mesh(topStrapBuilt.geometry, suedeStrapMat));

  // Lower 6 o'clock curved strap tucking snugly between bottom lugs onto slate
  const bottomStrapCurve = [
    new THREE.Vector3(0, -0.14, 2.08),
    new THREE.Vector3(0, -0.46, 2.52),
    new THREE.Vector3(0, -0.96, 2.66),
    new THREE.Vector3(0, -1.36, 2.34),
    new THREE.Vector3(0, -1.52, 1.62),
  ];
  const bottomStrapBuilt = createCurvedStrapSectionGeometry(bottomStrapCurve, 1.56, 0.26);
  trackGeom(bottomStrapBuilt.geometry);
  bottomStrapGroup.add(new THREE.Mesh(bottomStrapBuilt.geometry, suedeStrapMat));

  // 3D Instanced Saddle Stitches along both strap edges near lugs
  const stitchCapsGeom = trackGeom(new THREE.CapsuleGeometry(0.016, 0.082, 4, 8));
  const _stitchUp = new THREE.Vector3(0, 1, 0);
  const _xDir = new THREE.Vector3(1, 0, 0);
  const _normVec = new THREE.Vector3();
  const _mat4 = new THREE.Matrix4();

  const buildHalfStitches = (curve: THREE.CatmullRomCurve3, stitchCount: number, maxT: number) => {
    const specs: Array<{ pos: THREE.Vector3; quat: THREE.Quaternion }> = [];
    for (let i = 0; i < stitchCount; i++) {
      const t = 0.04 + (i / stitchCount) * maxT;
      const pt = curve.getPointAt(t);
      const tang = curve.getTangentAt(t).normalize();
      _normVec.crossVectors(tang, _xDir).normalize();
      const taper = 1.0 - t * 0.14;
      const offsetX = 0.62 * taper;
      const offsetY = 0.126;

      [-1, 1].forEach((side) => {
        const sPos = pt
          .clone()
          .addScaledVector(_xDir, side * offsetX)
          .addScaledVector(_normVec, offsetY);
        const sDir = tang.clone().addScaledVector(_xDir, side * 0.06).normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(_stitchUp, sDir);
        specs.push({ pos: sPos, quat });
      });
    }
    const inst = new THREE.InstancedMesh(stitchCapsGeom, threadStitchMat, specs.length);
    specs.forEach((s, idx) => {
      _mat4.compose(s.pos, s.quat, new THREE.Vector3(1, 1, 1));
      inst.setMatrixAt(idx, _mat4);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    return inst;
  };

  topStrapGroup.add(buildHalfStitches(topStrapBuilt.curve, 12, 0.52));
  bottomStrapGroup.add(buildHalfStitches(bottomStrapBuilt.curve, 8, 0.45));

  // Subtle brushed titanium pin buckle tucked at rear of strap loop
  const buckleGroup = new THREE.Group();
  buckleGroup.position.set(0, -1.48, -3.28);
  buckleGroup.rotation.x = 0.78;
  const buckleFrame = new THREE.Mesh(
    trackGeom(new THREE.TorusGeometry(0.68, 0.062, 12, 24)),
    titaniumBrushed
  );
  buckleFrame.scale.set(1.05, 0.52, 1.0);
  buckleGroup.add(buckleFrame);
  topStrapGroup.add(buckleGroup);

  // Exploded View Base Positions
  const basePositions = {
    crystal: crystalGroup.position.clone(),
    bezel: bezelGroup.position.clone(),
    hands: handsGroup.position.clone(),
    dial: dialGroup.position.clone(),
    caseMiddle: caseGroup.position.clone(),
    movement: movementGroup.position.clone(),
    caseback: casebackGroup.position.clone(),
    strap: strapGroup.position.clone(),
  };

  const parts: WatchExplodeParts = {
    crystal: crystalGroup,
    bezel: bezelGroup,
    hands: handsGroup,
    dial: dialGroup,
    caseMiddle: caseGroup,
    movement: movementGroup,
    caseback: casebackGroup,
    bracelet: strapGroup,
  };

  const smoothPhase = (f: number, start: number, end: number) => {
    const t = Math.max(0, Math.min(1, (f - start) / (end - start)));
    return t * t * (3 - 2 * t);
  };

  const setExplode = (factor: number, spacedFactor = 0) => {
    const f = Math.max(0, Math.min(1, factor));
    const s = Math.max(0, Math.min(1, spacedFactor));

    crystalGroup.position.y =
      basePositions.crystal.y + smoothPhase(f, 0.0, 0.85) * (2.10 + s * 1.05);
    bezelGroup.position.y =
      basePositions.bezel.y + smoothPhase(f, 0.05, 0.90) * (1.42 + s * 0.83);
    handsGroup.position.y =
      basePositions.hands.y + smoothPhase(f, 0.10, 0.95) * (0.88 + s * 0.60);
    dialGroup.position.y =
      basePositions.dial.y + smoothPhase(f, 0.12, 0.98) * (0.42 + s * 0.36);
    movementGroup.position.y =
      basePositions.movement.y - smoothPhase(f, 0.06, 0.94) * (0.82 + s * 0.36);
    casebackGroup.position.y =
      basePositions.caseback.y - smoothPhase(f, 0.0, 0.90) * (1.55 + s * 0.65);
    crownGroup.position.x =
      baseCrownX + smoothPhase(f, 0.10, 0.90) * (0.52 + s * 0.38);

    const strapSep = smoothPhase(f, 0.04, 0.92);
    strapGroup.position.y = basePositions.strap.y - strapSep * (0.58 + s * 0.37);
    topStrapGroup.position.z = -strapSep * (0.50 + s * 0.58);
    bottomStrapGroup.position.z = strapSep * (0.50 + s * 0.58);
  };

  const setPlinthOpacity = (alpha: number) => {
    const clamped = Math.max(0, Math.min(1, alpha));
    slatePlinthMat.opacity = clamped;
    plinthGroup.visible = clamped > 0.02;
  };

  const updateTime = (hours: number, minutes: number, seconds: number, elapsedSec: number) => {
    const hourAngle = ((hours % 12) + minutes / 60 + seconds / 3600) * ((Math.PI * 2) / 12);
    hourHandGroup.rotation.y = -hourAngle;

    const minuteAngle = (minutes + seconds / 60) * ((Math.PI * 2) / 60);
    minuteHandGroup.rotation.y = -minuteAngle;

    const subSec = Math.floor((seconds % 1) * 6) / 6;
    const steppedSeconds = Math.floor(seconds) + subSec;
    const secondsAngle = (steppedSeconds / 60) * (Math.PI * 2);
    secondsHandGroup.rotation.y = -secondsAngle;

    balanceGroup.rotation.y = Math.sin(elapsedSec * Math.PI * 2 * 3.0) * 1.48;
    fourthWheel.rotation.y = secondsAngle;
    thirdWheel.rotation.y = -secondsAngle * 0.42;
    centerWheel.rotation.y = secondsAngle * 0.12;
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    rootGroup,
    parts,
    setExplode,
    setPlinthOpacity,
    updateTime,
    dispose,
  };
}
