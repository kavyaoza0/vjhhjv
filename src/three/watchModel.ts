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
  setExplode: (factor: number) => void;
  dispose: () => void;
  rootGroup: THREE.Group;
  parts: WatchExplodeParts;
}

/**
 * Deterministic fast PRNG for crisp repeatable surface micro-textures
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
 * Procedural fine brushed satin metal bump + roughness maps (Grade 5 Titanium)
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
  rCtx.fillStyle = '#B8B8B8';
  rCtx.fillRect(0, 0, size, size);

  const rand = mulberry32(4109);
  for (let y = 0; y < size; y++) {
    const lineTone = Math.floor(110 + rand() * 45);
    bCtx.fillStyle = `rgb(${lineTone},${lineTone},${lineTone})`;
    bCtx.fillRect(0, y, size, 1);

    const roughTone = Math.floor(160 + rand() * 55);
    rCtx.fillStyle = `rgb(${roughTone},${roughTone},${roughTone})`;
    rCtx.fillRect(0, y, size, 1);
  }

  // Fine broken satin micro-strokes
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 18 + rand() * 72;
    const shade = rand() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.14)';
    bCtx.fillStyle = shade;
    bCtx.fillRect(x, y, len, 1);
    if (x + len > size) bCtx.fillRect(x - size, y, len, 1);
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  bumpMap.anisotropy = anisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 3);
  roughnessMap.anisotropy = anisotropy;

  return { bumpMap, roughnessMap };
}

/**
 * Procedural Frosted Obsidian Dial Texture Set (Color + Pebbled Mineral Bump + Roughness)
 */
function createDialMaps(anisotropy: number) {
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
  const r = size / 2 - 12;

  // Deep volcanic anthracite / obsidian dial gradient
  const bgGrad = ctx.createRadialGradient(cx, cy - 80, 20, cx, cy, r);
  bgGrad.addColorStop(0, '#1B1E24');
  bgGrad.addColorStop(0.55, '#121418');
  bgGrad.addColorStop(0.88, '#0D0F13');
  bgGrad.addColorStop(1, '#08090C');
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Micro-pebbled frosted obsidian grain on both color and bump map
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);
  const rand = mulberry32(90210);

  for (let i = 0; i < 18000; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const dx = px - cx;
    const dy = py - cy;
    if (dx * dx + dy * dy > r * r) continue;
    const bright = rand() > 0.5;
    ctx.fillStyle = bright ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(px, py, 2, 2);

    const bx = (px / size) * 512;
    const by = (py / size) * 512;
    const g = Math.floor(105 + rand() * 50);
    bCtx.fillStyle = `rgb(${g},${g},${g})`;
    bCtx.fillRect(bx, by, 1.5, 1.5);
  }

  // Subtle concentric brushing sheen outside central zone
  ctx.lineWidth = 1;
  for (let i = 60; i < r - 30; i += 4) {
    ctx.strokeStyle = `rgba(255, 255, 255, ${i % 8 === 0 ? 0.015 : 0.006})`;
    ctx.beginPath();
    ctx.arc(cx, cy, i, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Outer railroad minute chapter track
  ctx.strokeStyle = 'rgba(247, 245, 240, 0.52)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 34, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(247, 245, 240, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 50, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp minute / 1/5th second graduations
  for (let i = 0; i < 60; i++) {
    const angle = (i * Math.PI) / 30;
    const isHour = i % 5 === 0;
    const innerR = isHour ? r - 64 : r - 50;
    const outerR = r - 34;

    ctx.strokeStyle = isHour ? 'rgba(218, 187, 114, 0.95)' : 'rgba(247, 245, 240, 0.45)';
    ctx.lineWidth = isHour ? 2.6 : 1.1;

    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(angle) * innerR, cy - Math.cos(angle) * innerR);
    ctx.lineTo(cx + Math.sin(angle) * outerR, cy - Math.cos(angle) * outerR);
    ctx.stroke();
  }

  // Recessed Small-Seconds Sub-dial at 6 o'clock
  const subX = cx;
  const subY = cy + 164;
  const subR = 96;

  // Beveled step rim shadow
  const rimGrad = ctx.createRadialGradient(subX, subY, subR - 6, subX, subY, subR + 5);
  rimGrad.addColorStop(0, 'rgba(0,0,0,0.8)');
  rimGrad.addColorStop(0.6, 'rgba(197,178,139,0.28)');
  rimGrad.addColorStop(1, 'rgba(255,255,255,0.08)');
  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.arc(subX, subY, subR + 4, 0, Math.PI * 2);
  ctx.fill();

  const subGrad = ctx.createRadialGradient(subX, subY, 4, subX, subY, subR);
  subGrad.addColorStop(0, '#0E1014');
  subGrad.addColorStop(1, '#060709');
  ctx.fillStyle = subGrad;
  ctx.beginPath();
  ctx.arc(subX, subY, subR, 0, Math.PI * 2);
  ctx.fill();

  // Concentric azurage snailing inside sub-dial (color + bump)
  for (let s = 8; s < subR - 4; s += 2.2) {
    ctx.strokeStyle = s % 4.4 < 2.2 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(subX, subY, s, 0, Math.PI * 2);
    ctx.stroke();

    bCtx.strokeStyle = s % 4.4 < 2.2 ? '#989898' : '#646464';
    bCtx.lineWidth = 0.8;
    bCtx.beginPath();
    bCtx.arc(subX * 0.5, subY * 0.5, s * 0.5, 0, Math.PI * 2);
    bCtx.stroke();
  }

  for (let s = 0; s < 60; s += 1) {
    if (s % 5 !== 0 && s % 2 !== 0) continue;
    const sAngle = (s * Math.PI) / 30;
    const isMajor = s % 15 === 0;
    const isFive = s % 5 === 0;
    const sInner = isMajor ? subR - 18 : isFive ? subR - 12 : subR - 7;
    ctx.strokeStyle = isMajor
      ? 'rgba(218, 187, 114, 0.95)'
      : isFive
        ? 'rgba(247, 245, 240, 0.6)'
        : 'rgba(247, 245, 240, 0.25)';
    ctx.lineWidth = isMajor ? 2.0 : isFive ? 1.1 : 0.7;
    ctx.beginPath();
    ctx.moveTo(subX + Math.sin(sAngle) * sInner, subY - Math.cos(sAngle) * sInner);
    ctx.lineTo(subX + Math.sin(sAngle) * (subR - 2), subY - Math.cos(sAngle) * (subR - 2));
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(247, 245, 240, 0.78)';
  ctx.font = '600 13px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('60', subX, subY - subR + 27);
  ctx.fillText('30', subX, subY + subR - 27);
  ctx.fillText('45', subX - subR + 27, subY);
  ctx.fillText('15', subX + subR - 27, subY);

  // Wordmark & Calibre signature
  ctx.fillStyle = '#F7F5F0';
  ctx.font = '400 34px "Cormorant Garamond", Georgia, serif';
  ctx.letterSpacing = '11px';
  ctx.fillText('CHRONOVA', cx + 5, cy - 156);

  ctx.fillStyle = 'rgba(208, 182, 124, 0.92)';
  ctx.font = '500 13px "Space Mono", monospace';
  ctx.letterSpacing = '4px';
  ctx.fillText('CALIBRE C-01', cx + 2, cy - 114);

  ctx.fillStyle = 'rgba(247, 245, 240, 0.45)';
  ctx.font = '600 11px "Space Mono", monospace';
  ctx.letterSpacing = '3px';
  ctx.fillText('SWISS  •  MADE', cx, cy + r - 30);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
}

/**
 * Procedural Côtes de Genève (Geneva Stripes) color + physical bump maps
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

  ctx.fillStyle = '#C4C8CE';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const stripeWidth = 28;
  for (let x = 0; x < size; x += stripeWidth) {
    const grad = ctx.createLinearGradient(x, 0, x + stripeWidth, 0);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
    grad.addColorStop(0.2, 'rgba(220, 224, 232, 0.12)');
    grad.addColorStop(0.5, 'rgba(40, 44, 52, 0.22)');
    grad.addColorStop(0.85, 'rgba(220, 224, 232, 0.14)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.30)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, stripeWidth, size);

    const bGrad = bCtx.createLinearGradient(x, 0, x + stripeWidth, 0);
    bGrad.addColorStop(0, '#DCDCDC');
    bGrad.addColorStop(0.5, '#525252');
    bGrad.addColorStop(1, '#DCDCDC');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(x, 0, stripeWidth, size);
  }

  // Subtle curved milling grain inside each stripe
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let y = -size; y < size * 2; y += 6) {
    ctx.beginPath();
    ctx.arc(size / 2, y, size * 0.75, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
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
 * Procedural Overlapping Perlage (Circular Engine-Turning) for German Silver Mainplate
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

  ctx.fillStyle = '#9EA4AE';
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

      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(cx, y, spotR * 0.65, 0, Math.PI * 2);
      ctx.stroke();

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
 * Procedural Annular Exhibition Caseback Engraving Texture (Aligned cleanly to planar RingGeometry UVs)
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

  // Concentric brushed caseback lines
  for (let r = 345; r < 502; r += 2) {
    ctx.strokeStyle = r % 4 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const text = '• CHRONOVA NO. 01 • GRADE 5 TITANIUM • CALIBRE C-01 • 21,600 VPH • 50M •';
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
 * Procedural Crown Medallion Cap Maps (Color + Relief Bump Map)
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

  // Circular satin titanium base
  const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
  grad.addColorStop(0, '#D4DBE4');
  grad.addColorStop(0.45, '#A6AEBA');
  grad.addColorStop(0.78, '#7E8693');
  grad.addColorStop(1, '#58606B');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  // Circular lathe lines (traits tirés circulaires)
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

  // Polished chamfer outer border
  ctx.strokeStyle = '#E5EBF4';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 14, 0, Math.PI * 2);
  ctx.stroke();

  bCtx.strokeStyle = '#383838';
  bCtx.lineWidth = 4;
  bCtx.beginPath();
  bCtx.arc(cx, cy, r - 18, 0, Math.PI * 2);
  bCtx.stroke();

  // Upright markings & engraved geometric shield emblem
  const drawEmblem = (targetCtx: CanvasRenderingContext2D, isBump: boolean) => {
    targetCtx.save();
    targetCtx.translate(cx, cy);
    targetCtx.rotate(-Math.PI / 2);

    targetCtx.fillStyle = isBump ? '#4A4A4A' : 'rgba(240, 244, 250, 0.88)';
    targetCtx.font = '600 16px "Space Mono", monospace';
    targetCtx.letterSpacing = '5px';
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';
    targetCtx.fillText('CHRONOVA', 0, -r + 36);

    targetCtx.fillStyle = isBump ? '#565656' : 'rgba(210, 218, 228, 0.72)';
    targetCtx.font = '500 13px "Space Mono", monospace';
    targetCtx.letterSpacing = '4px';
    targetCtx.fillText('GRADE 5', 0, r - 36);

    const shieldW = 70;
    const shieldH = 94;

    if (isBump) {
      targetCtx.fillStyle = '#D4D4D4';
      targetCtx.beginPath();
      targetCtx.moveTo(0, -shieldH / 2);
      targetCtx.lineTo(shieldW / 2, -10);
      targetCtx.lineTo(0, shieldH / 2);
      targetCtx.lineTo(-shieldW / 2, -10);
      targetCtx.closePath();
      targetCtx.fill();

      targetCtx.strokeStyle = '#242424';
      targetCtx.lineWidth = 4;
      targetCtx.stroke();
    } else {
      const facets = [
        { pts: [0, -shieldH / 2, -shieldW / 2, -10, 0, 0], fill: '#D8DFE8' },
        { pts: [0, -shieldH / 2, shieldW / 2, -10, 0, 0], fill: '#ADB5C2' },
        { pts: [0, 0, -shieldW / 2, -10, 0, shieldH / 2], fill: '#BAC2CE' },
        { pts: [0, 0, shieldW / 2, -10, 0, shieldH / 2], fill: '#707884' },
      ];
      facets.forEach((f) => {
        targetCtx.fillStyle = f.fill;
        targetCtx.beginPath();
        targetCtx.moveTo(f.pts[0], f.pts[1]);
        targetCtx.lineTo(f.pts[2], f.pts[3]);
        targetCtx.lineTo(f.pts[4], f.pts[5]);
        targetCtx.closePath();
        targetCtx.fill();
      });

      targetCtx.strokeStyle = '#FFFFFF';
      targetCtx.lineWidth = 2;
      targetCtx.beginPath();
      targetCtx.moveTo(0, -shieldH / 2);
      targetCtx.lineTo(-shieldW / 2, -10);
      targetCtx.lineTo(0, shieldH / 2);
      targetCtx.stroke();

      targetCtx.strokeStyle = '#383E48';
      targetCtx.lineWidth = 2;
      targetCtx.beginPath();
      targetCtx.moveTo(0, -shieldH / 2);
      targetCtx.lineTo(shieldW / 2, -10);
      targetCtx.lineTo(0, shieldH / 2);
      targetCtx.stroke();
    }

    // Center diamond inlay
    targetCtx.fillStyle = isBump ? '#323232' : '#262B33';
    targetCtx.beginPath();
    targetCtx.moveTo(0, -18);
    targetCtx.lineTo(15, 0);
    targetCtx.lineTo(0, 18);
    targetCtx.lineTo(-15, 0);
    targetCtx.closePath();
    targetCtx.fill();

    targetCtx.fillStyle = isBump ? '#EBEBEB' : '#E3E9F2';
    targetCtx.beginPath();
    targetCtx.moveTo(0, -11);
    targetCtx.lineTo(9, 0);
    targetCtx.lineTo(0, 11);
    targetCtx.lineTo(-9, 0);
    targetCtx.closePath();
    targetCtx.fill();

    targetCtx.restore();
  };

  drawEmblem(ctx, false);
  drawEmblem(bCtx, true);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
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

  // Spoked cutouts between hub and rim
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
 * Builds the complete photorealistic procedural 3D CHRONOVA No. 01 timepiece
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

  // Procedural Surface Micro-Textures
  const brushedMaps = createBrushedMetalMaps(maxAnisotropy);
  trackTex(brushedMaps.bumpMap);
  trackTex(brushedMaps.roughnessMap);

  const dialMaps = createDialMaps(maxAnisotropy);
  trackTex(dialMaps.map);
  trackTex(dialMaps.bumpMap);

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

  // Calibrated Haute Horlogerie Physical PBR Materials
  const titaniumBrushed = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xA4ABB6,
      metalness: 0.96,
      roughness: 0.30,
      roughnessMap: brushedMaps.roughnessMap,
      bumpMap: brushedMaps.bumpMap,
      bumpScale: 0.004,
      anisotropy: 0.85,
      anisotropyRotation: 0,
      envMapIntensity: 1.25,
    })
  );

  const titaniumPolishedBevel = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xE6EAF2,
      metalness: 0.99,
      roughness: 0.045,
      clearcoat: 0.45,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.4,
    })
  );

  const titaniumRehaut = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x3B4049,
      metalness: 0.9,
      roughness: 0.28,
      bumpMap: brushedMaps.bumpMap,
      bumpScale: 0.002,
      envMapIntensity: 1.0,
    })
  );

  const rhodiumHourMarker = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xF5F7FC,
      metalness: 0.99,
      roughness: 0.055,
      clearcoat: 0.3,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.45,
    })
  );

  const champagneGold = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xE6CE96,
      metalness: 0.96,
      roughness: 0.11,
      clearcoat: 0.35,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.35,
    })
  );

  const gearBrass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xD8B467,
      metalness: 0.94,
      roughness: 0.20,
      anisotropy: 0.5,
      envMapIntensity: 1.2,
    })
  );

  const bluedSteel = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1E3F96,
      metalness: 0.96,
      roughness: 0.09,
      clearcoat: 0.5,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.35,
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
      color: 0xEEF4FC,
      metalness: 0.02,
      roughness: 0.012,
      transparent: true,
      opacity: 0.17,
      reflectivity: 0.96,
      clearcoat: 1.0,
      clearcoatRoughness: 0.012,
      ior: 1.77,
      depthWrite: false,
      envMapIntensity: 1.5,
    })
  );

  const sapphireEdgeTint = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xBBD4F2,
      metalness: 0.05,
      roughness: 0.03,
      transparent: true,
      opacity: 0.34,
      clearcoat: 1.0,
      ior: 1.77,
      depthWrite: false,
    })
  );

  // Groups for exploded separation
  const caseGroup = new THREE.Group();
  const bezelGroup = new THREE.Group();
  const crystalGroup = new THREE.Group();
  const dialGroup = new THREE.Group();
  const handsGroup = new THREE.Group();
  const movementGroup = new THREE.Group();
  const casebackGroup = new THREE.Group();
  const braceletGroup = new THREE.Group();

  rootGroup.add(braceletGroup);
  rootGroup.add(casebackGroup);
  rootGroup.add(movementGroup);
  rootGroup.add(caseGroup);
  rootGroup.add(dialGroup);
  rootGroup.add(handsGroup);
  rootGroup.add(bezelGroup);
  rootGroup.add(crystalGroup);

  // ==========================================
  // 1. SCULPTED GRADE 5 TITANIUM CASE MIDDLE & ANATOMICAL LUGS
  // ==========================================
  const caseRadius = 2.0;
  const caseHeight = 0.56;
  const chamferW = 0.06;
  const chamferH = 0.06;

  // Sculpted Monobloc Lathe Profile (with subtle curved waist + chamfer shoulders)
  const caseProfile = [
    new THREE.Vector2(1.42, -caseHeight / 2),
    new THREE.Vector2(caseRadius - chamferW * 1.4, -caseHeight / 2),
    new THREE.Vector2(caseRadius - 0.02, -caseHeight / 2 + chamferH * 0.8),
    new THREE.Vector2(caseRadius, -0.08),
    new THREE.Vector2(caseRadius + 0.012, 0.0),
    new THREE.Vector2(caseRadius, 0.12),
    new THREE.Vector2(caseRadius - chamferW, caseHeight / 2 - chamferH * 0.7),
    new THREE.Vector2(caseRadius - chamferW * 1.1, caseHeight / 2),
    new THREE.Vector2(1.70, caseHeight / 2),
  ];
  const caseMiddleGeom = trackGeom(new THREE.LatheGeometry(caseProfile, 80));
  caseMiddleGeom.computeVertexNormals();
  const caseMiddleMesh = new THREE.Mesh(caseMiddleGeom, titaniumBrushed);
  caseMiddleMesh.castShadow = !isSoftwareGl;
  caseMiddleMesh.receiveShadow = !isSoftwareGl;
  caseGroup.add(caseMiddleMesh);

  // Precision 45-degree hand-lapped mirror chamfers
  const topChamferGeom = trackGeom(
    new THREE.CylinderGeometry(caseRadius - chamferW * 1.1, caseRadius, chamferH, 80, 1, true)
  );
  const topChamferMesh = new THREE.Mesh(topChamferGeom, titaniumPolishedBevel);
  topChamferMesh.position.y = caseHeight / 2 - chamferH / 2 + 0.002;
  caseGroup.add(topChamferMesh);

  const bottomChamferGeom = trackGeom(
    new THREE.CylinderGeometry(caseRadius - 0.015, caseRadius - chamferW * 1.4, chamferH, 80, 1, true)
  );
  const bottomChamferMesh = new THREE.Mesh(bottomChamferGeom, titaniumPolishedBevel);
  bottomChamferMesh.position.y = -caseHeight / 2 + chamferH / 2 - 0.002;
  caseGroup.add(bottomChamferMesh);

  // Inner brushed dark titanium rehaut ring (seals dial perimeter cleanly)
  const rehautGeom = trackGeom(
    new THREE.CylinderGeometry(1.74, 1.71, 0.18, 80, 1, true)
  );
  const rehautMesh = new THREE.Mesh(rehautGeom, titaniumRehaut);
  rehautMesh.material.side = THREE.DoubleSide;
  rehautMesh.position.y = caseHeight / 2 + 0.03;
  caseGroup.add(rehautMesh);

  // Anatomical Downward-Sweeping Curved Horn Lugs (4 lugs)
  const lugSideProfile = new THREE.Shape();
  lugSideProfile.moveTo(0.0, 0.26);
  lugSideProfile.bezierCurveTo(0.32, 0.25, 0.65, 0.14, 0.92, -0.09);
  lugSideProfile.bezierCurveTo(1.01, -0.17, 1.02, -0.25, 0.94, -0.32);
  lugSideProfile.lineTo(0.70, -0.32);
  lugSideProfile.bezierCurveTo(0.48, -0.18, 0.22, -0.15, 0.0, -0.22);
  lugSideProfile.closePath();

  const lugGeom = trackGeom(
    new THREE.ExtrudeGeometry(lugSideProfile, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.03,
      bevelSegments: 4,
      curveSegments: 16,
    })
  );
  lugGeom.center();

  const lugPlacements = [
    // 6 o'clock (+Z)
    { x: -0.96, z: 2.08, rotY: Math.PI / 2 + 0.20 },
    { x: 0.96, z: 2.08, rotY: Math.PI / 2 - 0.20 },
    // 12 o'clock (-Z)
    { x: -0.96, z: -2.08, rotY: -Math.PI / 2 - 0.20 },
    { x: 0.96, z: -2.08, rotY: -Math.PI / 2 + 0.20 },
  ];

  lugPlacements.forEach((cfg) => {
    const lugMesh = new THREE.Mesh(lugGeom, titaniumBrushed);
    lugMesh.position.set(cfg.x, -0.02, cfg.z);
    lugMesh.rotation.y = cfg.rotY;
    lugMesh.castShadow = !isSoftwareGl;
    caseGroup.add(lugMesh);
  });

  // Sculpted Solid Curved Titanium End-Links seated flush between lugs
  const endLinkShape = new THREE.Shape();
  endLinkShape.moveTo(-0.74, -0.14);
  endLinkShape.bezierCurveTo(-0.4, -0.19, 0.4, -0.19, 0.74, -0.14);
  endLinkShape.lineTo(0.72, 0.12);
  endLinkShape.bezierCurveTo(0.35, 0.02, -0.35, 0.02, -0.72, 0.12);
  endLinkShape.closePath();

  const endLinkGeom = trackGeom(
    new THREE.ExtrudeGeometry(endLinkShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.024,
      bevelSegments: 3,
      curveSegments: 12,
    })
  );
  endLinkGeom.center();

  [-1, 1].forEach((dir) => {
    const endLinkGroup = new THREE.Group();
    endLinkGroup.position.set(0, -0.07, dir * 1.98);
    endLinkGroup.rotation.x = dir * 0.14;

    const endBase = new THREE.Mesh(endLinkGeom, titaniumBrushed);
    endLinkGroup.add(endBase);

    const endCenterPolished = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(0.54, 0.22, 0.38)),
      titaniumPolishedBevel
    );
    endCenterPolished.position.y = 0.01;
    endLinkGroup.add(endCenterPolished);

    caseGroup.add(endLinkGroup);
  });

  // ==============================================================
  // 1.5 REFINED 24-FLUTE GRADE 5 TITANIUM CROWN (3 O'CLOCK)
  // ==============================================================
  const crownGroup = new THREE.Group();
  crownGroup.name = 'CrownGroup';
  const baseCrownX = caseRadius - 0.03;
  crownGroup.position.set(baseCrownX, 0.0, 0);
  crownGroup.rotation.z = -Math.PI / 2;

  // Integrated sculpted case tube collar & shoulder chamfer
  const collarMesh = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(0.185, 0.24, 0.07, 48)),
    titaniumPolishedBevel
  );
  collarMesh.position.y = 0.032;
  crownGroup.add(collarMesh);

  // Dark nitrile hermetic compression gasket recess
  const gasketMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0E1014,
      roughness: 0.85,
      metalness: 0.06,
    })
  );
  const gasketMesh = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 32)),
    gasketMat
  );
  gasketMesh.position.y = 0.072;
  crownGroup.add(gasketMesh);

  // Chamfered inner crown neck
  const crownNeck = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(0.24, 0.175, 0.045, 48)),
    titaniumPolishedBevel
  );
  crownNeck.position.y = 0.10;
  crownGroup.add(crownNeck);

  // Smooth Rounded 24-Flute CNC Crown Body (sinusoidal rounded splines)
  const fluteCount = 24;
  const crownSamples = fluteCount * 6;
  const rMid = 0.258;
  const rAmp = 0.022;
  const crownShape = new THREE.Shape();

  for (let i = 0; i <= crownSamples; i++) {
    const theta = (i / crownSamples) * Math.PI * 2;
    // Smooth flat-crested fluted wave
    const wave = Math.cos(theta * fluteCount);
    const shaped = Math.sign(wave) * Math.pow(Math.abs(wave), 0.65);
    const rad = rMid + rAmp * shaped;
    const x = Math.cos(theta) * rad;
    const y = Math.sin(theta) * rad;
    if (i === 0) crownShape.moveTo(x, y);
    else crownShape.lineTo(x, y);
  }
  crownShape.closePath();

  const crownFlutedGeom = trackGeom(
    new THREE.ExtrudeGeometry(crownShape, {
      depth: 0.185,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.018,
      bevelSegments: 4,
    })
  );
  crownFlutedGeom.center();
  crownFlutedGeom.computeVertexNormals();
  const crownFlutedMesh = new THREE.Mesh(crownFlutedGeom, titaniumPolishedBevel);
  crownFlutedMesh.rotation.x = Math.PI / 2;
  crownFlutedMesh.position.y = 0.212;
  crownFlutedMesh.castShadow = !isSoftwareGl;
  crownGroup.add(crownFlutedMesh);

  // Outer polished torus retaining lip around the medallion
  const crownRetainingRing = new THREE.Mesh(
    trackGeom(new THREE.TorusGeometry(0.205, 0.014, 18, 56)),
    titaniumPolishedBevel
  );
  crownRetainingRing.rotation.x = Math.PI / 2;
  crownRetainingRing.position.y = 0.312;
  crownGroup.add(crownRetainingRing);

  // Circular satin titanium engraved shield medallion with real bump relief
  const crownCapMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: crownMaps.map,
      bumpMap: crownMaps.bumpMap,
      bumpScale: 0.008,
      metalness: 0.95,
      roughness: 0.24,
      anisotropy: 0.6,
      envMapIntensity: 1.3,
    })
  );
  const crownCapMesh = new THREE.Mesh(
    trackGeom(new THREE.CircleGeometry(0.202, 48)),
    crownCapMat
  );
  crownCapMesh.rotation.x = -Math.PI / 2;
  crownCapMesh.position.y = 0.314;
  crownGroup.add(crownCapMesh);

  caseGroup.add(crownGroup);

  // ==========================================
  // 2. STEPPED MIRROR-LAPPED BEZEL
  // ==========================================
  const bezelGeom = trackGeom(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(1.73, 0.0),
        new THREE.Vector2(1.98, 0.0),
        new THREE.Vector2(2.01, 0.04),
        new THREE.Vector2(1.97, 0.14),
        new THREE.Vector2(1.86, 0.175),
        new THREE.Vector2(1.735, 0.175),
        new THREE.Vector2(1.72, 0.12),
      ],
      80
    )
  );
  bezelGeom.computeVertexNormals();
  const bezelMesh = new THREE.Mesh(bezelGeom, titaniumPolishedBevel);
  bezelMesh.position.y = caseHeight / 2;
  bezelMesh.castShadow = !isSoftwareGl;
  bezelGroup.add(bezelMesh);

  // ==========================================
  // 3. BOX-DOMED SAPPHIRE CRYSTAL & REFRACTIVE LIP
  // ==========================================
  const crystalProfile = [
    new THREE.Vector2(0.0, 0.435),
    new THREE.Vector2(0.55, 0.43),
    new THREE.Vector2(1.15, 0.415),
    new THREE.Vector2(1.58, 0.382),
    new THREE.Vector2(1.71, 0.33),
    new THREE.Vector2(1.732, 0.26),
    new THREE.Vector2(1.732, 0.16),
  ];
  const crystalGeom = trackGeom(new THREE.LatheGeometry(crystalProfile, 80));
  crystalGeom.computeVertexNormals();
  const crystalMesh = new THREE.Mesh(crystalGeom, sapphireGlass);
  crystalMesh.position.y = caseHeight / 2;
  crystalMesh.renderOrder = 12;
  crystalGroup.add(crystalMesh);

  // Subtle refractive sapphire rim bevel glint
  const crystalRim = new THREE.Mesh(
    trackGeom(new THREE.TorusGeometry(1.712, 0.015, 16, 72)),
    sapphireEdgeTint
  );
  crystalRim.rotation.x = Math.PI / 2;
  crystalRim.position.y = caseHeight / 2 + 0.31;
  crystalRim.renderOrder = 13;
  crystalGroup.add(crystalRim);

  // ==========================================
  // 4. FROSTED OBSIDIAN DIAL & FACETED WHITE GOLD INDICES
  // ==========================================
  const dialBaseMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0A0B0E,
      roughness: 0.7,
      metalness: 0.2,
    })
  );
  const dialBaseDisk = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(1.735, 1.735, 0.05, 72)),
    dialBaseMat
  );
  dialBaseDisk.position.y = caseHeight / 2 - 0.055;
  dialGroup.add(dialBaseDisk);

  // Planar-UV frosted obsidian dial surface (zero UV distortion)
  const dialFaceMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: dialMaps.map,
      bumpMap: dialMaps.bumpMap,
      bumpScale: 0.0045,
      roughness: 0.58,
      metalness: 0.18,
      clearcoat: 0.08,
      clearcoatRoughness: 0.4,
      envMapIntensity: 0.9,
    })
  );
  const dialFaceMesh = new THREE.Mesh(
    trackGeom(new THREE.CircleGeometry(1.734, 72)),
    dialFaceMat
  );
  dialFaceMesh.rotation.x = -Math.PI / 2;
  dialFaceMesh.position.y = caseHeight / 2 - 0.029;
  dialFaceMesh.receiveShadow = !isSoftwareGl;
  dialGroup.add(dialFaceMesh);

  // Faceted five-sided diamond-cut white gold indices
  const markerShape = new THREE.Shape();
  markerShape.moveTo(-0.024, 0);
  markerShape.lineTo(-0.021, 0.016);
  markerShape.lineTo(0, 0.036);
  markerShape.lineTo(0.021, 0.016);
  markerShape.lineTo(0.024, 0);
  markerShape.closePath();

  const markerGeom = trackGeom(
    new THREE.ExtrudeGeometry(markerShape, {
      depth: 0.23,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.007,
      bevelSegments: 2,
    })
  );
  markerGeom.center();

  const doubleMarkerShape = new THREE.Shape();
  doubleMarkerShape.moveTo(-0.054, 0);
  doubleMarkerShape.lineTo(-0.046, 0.016);
  doubleMarkerShape.lineTo(-0.017, 0.036);
  doubleMarkerShape.lineTo(0, 0.011);
  doubleMarkerShape.lineTo(0.017, 0.036);
  doubleMarkerShape.lineTo(0.046, 0.016);
  doubleMarkerShape.lineTo(0.054, 0);
  doubleMarkerShape.closePath();

  const doubleMarkerGeom = trackGeom(
    new THREE.ExtrudeGeometry(doubleMarkerShape, {
      depth: 0.25,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.007,
      bevelSegments: 2,
    })
  );
  doubleMarkerGeom.center();

  for (let i = 0; i < 12; i++) {
    if (i === 6) continue;
    const angle = (i * Math.PI) / 6;
    const markerRadius = 1.46;
    const marker = new THREE.Mesh(
      i === 0 ? doubleMarkerGeom : markerGeom,
      rhodiumHourMarker
    );
    marker.position.set(
      Math.sin(angle) * markerRadius,
      caseHeight / 2 - 0.012,
      -Math.cos(angle) * markerRadius
    );
    marker.rotation.y = -angle;
    marker.castShadow = !isSoftwareGl;
    dialGroup.add(marker);
  }

  // ==========================================
  // 5. CURVED FEUILLE (LEAF) HANDS & SMALL SECONDS
  // ==========================================
  const pinionBase = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(0.078, 0.086, 0.035, 32)),
    titaniumPolishedBevel
  );
  pinionBase.position.y = caseHeight / 2 + 0.01;
  handsGroup.add(pinionBase);

  const pinionCap = new THREE.Mesh(
    trackGeom(new THREE.SphereGeometry(0.062, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2)),
    champagneGold
  );
  pinionCap.position.y = caseHeight / 2 + 0.08;
  handsGroup.add(pinionCap);

  // Curved Feuille Hour Hand (Champagne Gold)
  const hourHandGroup = new THREE.Group();
  hourHandGroup.position.set(0, caseHeight / 2 + 0.032, 0);

  const hourShape = new THREE.Shape();
  hourShape.moveTo(0, -0.18);
  hourShape.bezierCurveTo(0.028, -0.14, 0.048, 0.08, 0.056, 0.36);
  hourShape.bezierCurveTo(0.052, 0.62, 0.024, 0.84, 0, 0.96);
  hourShape.bezierCurveTo(-0.024, 0.84, -0.052, 0.62, -0.056, 0.36);
  hourShape.bezierCurveTo(-0.048, 0.08, -0.028, -0.14, 0, -0.18);
  hourShape.closePath();

  const hourHandGeom = trackGeom(
    new THREE.ExtrudeGeometry(hourShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.010,
      bevelSegments: 3,
      curveSegments: 18,
    })
  );
  const hourHandMesh = new THREE.Mesh(hourHandGeom, champagneGold);
  hourHandMesh.rotation.x = Math.PI / 2;
  hourHandMesh.castShadow = !isSoftwareGl;
  hourHandGroup.add(hourHandMesh);
  handsGroup.add(hourHandGroup);

  // Curved Feuille Minute Hand (Champagne Gold)
  const minuteHandGroup = new THREE.Group();
  minuteHandGroup.position.set(0, caseHeight / 2 + 0.068, 0);

  const minuteShape = new THREE.Shape();
  minuteShape.moveTo(0, -0.24);
  minuteShape.bezierCurveTo(0.022, -0.18, 0.040, 0.16, 0.042, 0.54);
  minuteShape.bezierCurveTo(0.036, 0.96, 0.018, 1.28, 0, 1.48);
  minuteShape.bezierCurveTo(-0.018, 1.28, -0.036, 0.96, -0.042, 0.54);
  minuteShape.bezierCurveTo(-0.040, 0.16, -0.022, -0.18, 0, -0.24);
  minuteShape.closePath();

  const minuteHandGeom = trackGeom(
    new THREE.ExtrudeGeometry(minuteShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.010,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 18,
    })
  );
  const minuteHandMesh = new THREE.Mesh(minuteHandGeom, champagneGold);
  minuteHandMesh.rotation.x = Math.PI / 2;
  minuteHandMesh.castShadow = !isSoftwareGl;
  minuteHandGroup.add(minuteHandMesh);
  handsGroup.add(minuteHandGroup);

  // Flame-Blued Steel Small Seconds Hand at 6 o'clock (z = +0.55)
  const secondsHandGroup = new THREE.Group();
  secondsHandGroup.position.set(0, caseHeight / 2 + 0.005, 0.55);

  const secPinion = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(0.028, 0.028, 0.045, 20)),
    bluedSteel
  );
  secondsHandGroup.add(secPinion);

  const secCounterweight = new THREE.Mesh(
    trackGeom(new THREE.TorusGeometry(0.034, 0.007, 10, 24)),
    bluedSteel
  );
  secCounterweight.rotation.x = Math.PI / 2;
  secCounterweight.position.set(0, 0.006, 0.105);
  secondsHandGroup.add(secCounterweight);

  const secShape = new THREE.Shape();
  secShape.moveTo(-0.008, -0.075);
  secShape.lineTo(0.008, -0.075);
  secShape.lineTo(0.011, 0.25);
  secShape.lineTo(0, 0.31);
  secShape.lineTo(-0.011, 0.25);
  secShape.closePath();

  const secHandGeom = trackGeom(
    new THREE.ExtrudeGeometry(secShape, {
      depth: 0.008,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
    })
  );
  const secHandMesh = new THREE.Mesh(secHandGeom, bluedSteel);
  secHandMesh.rotation.x = Math.PI / 2;
  secHandMesh.position.y = 0.01;
  secondsHandGroup.add(secHandMesh);
  handsGroup.add(secondsHandGroup);

  // ==========================================
  // 6. CALIBRE C-01 MECHANICAL MOVEMENT (OPEN CASEBACK VISIBLE!)
  // ==========================================
  const mainplateMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: perlageMaps.map,
      bumpMap: perlageMaps.bumpMap,
      bumpScale: 0.004,
      metalness: 0.90,
      roughness: 0.28,
      envMapIntensity: 1.2,
    })
  );
  const mainplateMesh = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(1.66, 1.66, 0.11, 64)),
    mainplateMat
  );
  mainplateMesh.position.y = -0.06;
  movementGroup.add(mainplateMesh);

  // Sculpted 3/4 German Silver Bridge with Côtes de Genève
  const bridgeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: genevaMaps.map,
      bumpMap: genevaMaps.bumpMap,
      bumpScale: 0.006,
      metalness: 0.88,
      roughness: 0.24,
      anisotropy: 0.45,
      envMapIntensity: 1.3,
    })
  );

  const bridgeShape = new THREE.Shape();
  bridgeShape.absarc(0, 0, 1.54, -Math.PI * 0.65, Math.PI * 0.72, false);
  bridgeShape.bezierCurveTo(-0.55, 0.45, -0.35, -0.25, -0.82, -1.28);
  bridgeShape.closePath();

  const bridgeGeom = trackGeom(
    new THREE.ExtrudeGeometry(bridgeShape, {
      depth: 0.065,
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
  bridgeMesh.position.y = -0.14;
  movementGroup.add(bridgeMesh);

  // Twin Mainspring Barrels with Brushed Ratchet Wheels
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

  const ratchetGeom = createSpokedGearGeometry(0.45, 36, 6, 0.026);
  trackGeom(ratchetGeom);

  const barrelCoords = [
    { x: -0.56, z: -0.44 },
    { x: 0.46, z: -0.54 },
  ];
  barrelCoords.forEach((bPos) => {
    const barrel = new THREE.Mesh(
      trackGeom(new THREE.CylinderGeometry(0.46, 0.46, 0.09, 40)),
      barrelMat
    );
    barrel.position.set(bPos.x, -0.13, bPos.z);
    movementGroup.add(barrel);

    const ratchet = new THREE.Mesh(ratchetGeom, titaniumPolishedBevel);
    ratchet.position.set(bPos.x, -0.185, bPos.z);
    movementGroup.add(ratchet);
  });

  // Animated Spoked Brass Gear Train Wheels
  const centerWheelGeom = createSpokedGearGeometry(0.42, 32, 5, 0.022);
  trackGeom(centerWheelGeom);
  const centerWheel = new THREE.Mesh(centerWheelGeom, gearBrass);
  centerWheel.position.set(0.05, -0.145, 0.04);
  movementGroup.add(centerWheel);

  const thirdWheelGeom = createSpokedGearGeometry(0.32, 26, 5, 0.020);
  trackGeom(thirdWheelGeom);
  const thirdWheel = new THREE.Mesh(thirdWheelGeom, gearBrass);
  thirdWheel.position.set(0.56, -0.148, 0.26);
  movementGroup.add(thirdWheel);

  const fourthWheelGeom = createSpokedGearGeometry(0.26, 22, 4, 0.018);
  trackGeom(fourthWheelGeom);
  const fourthWheel = new THREE.Mesh(fourthWheelGeom, gearBrass);
  fourthWheel.position.set(0.18, -0.152, 0.56);
  movementGroup.add(fourthWheel);

  // Free-Sprung Variable-Inertia Balance Wheel & Spiral Hairspring
  const balanceGroup = new THREE.Group();
  balanceGroup.position.set(-0.56, -0.165, 0.52);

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

  // Continuous Archimedean Spiral Hairspring (TubeGeometry)
  const springPts: THREE.Vector3[] = [];
  const springTurns = 5.5;
  const springSamples = 140;
  for (let i = 0; i <= springSamples; i++) {
    const t = i / springSamples;
    const angle = t * springTurns * Math.PI * 2;
    const radius = 0.05 + t * 0.23;
    springPts.push(new THREE.Vector3(Math.cos(angle) * radius, 0.014, Math.sin(angle) * radius));
  }
  const springCurve = new THREE.CatmullRomCurve3(springPts);
  const hairspringMesh = new THREE.Mesh(
    trackGeom(new THREE.TubeGeometry(springCurve, 120, 0.005, 6, false)),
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

  // Sculpted Balance Bridge Cock over the Balance Wheel
  const cockShape = new THREE.Shape();
  cockShape.moveTo(-0.34, -0.06);
  cockShape.bezierCurveTo(-0.18, -0.09, 0.08, -0.06, 0.24, -0.04);
  cockShape.bezierCurveTo(0.32, 0.0, 0.32, 0.06, 0.22, 0.08);
  cockShape.bezierCurveTo(0.04, 0.05, -0.18, 0.12, -0.34, 0.08);
  cockShape.closePath();

  const cockGeom = trackGeom(
    new THREE.ExtrudeGeometry(cockShape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    })
  );
  cockGeom.rotateX(Math.PI / 2);
  const balanceCock = new THREE.Mesh(cockGeom, bridgeMat);
  balanceCock.position.set(-0.74, -0.205, 0.52);
  balanceCock.rotation.y = 0.25;
  movementGroup.add(balanceCock);

  // Synthetic Crimson Rubies in Gold Chatons
  const jewelPositions = [
    { x: -0.56, z: 0.52 },
    { x: -0.56, z: -0.44 },
    { x: 0.46, z: -0.54 },
    { x: 0.05, z: 0.04 },
    { x: 0.56, z: 0.26 },
    { x: 0.18, z: 0.56 },
    { x: -0.14, z: 0.32 },
  ];
  const chatonGeom = trackGeom(new THREE.CylinderGeometry(0.082, 0.09, 0.024, 24));
  const rubyGeom = trackGeom(new THREE.SphereGeometry(0.052, 16, 12));

  jewelPositions.forEach((pos) => {
    const chaton = new THREE.Mesh(chatonGeom, champagneGold);
    chaton.position.set(pos.x, -0.215, pos.z);
    movementGroup.add(chaton);

    const ruby = new THREE.Mesh(rubyGeom, rubyJewel);
    ruby.position.set(pos.x, -0.218, pos.z);
    movementGroup.add(ruby);
  });

  // Slotted Flame-Blued Screws
  const screwHeadGeom = trackGeom(new THREE.CylinderGeometry(0.044, 0.044, 0.024, 18));
  const screwSlotGeom = trackGeom(new THREE.BoxGeometry(0.078, 0.008, 0.012));
  const screwSlotMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x0A1024 })
  );

  const screwPositions = [
    { x: 0.88, z: 0.36, rot: 0.4 },
    { x: -0.98, z: 0.24, rot: 1.1 },
    { x: 0.15, z: -0.96, rot: 0.7 },
    { x: -0.28, z: -0.96, rot: 2.1 },
    { x: 0.96, z: -0.34, rot: 1.5 },
    { x: -0.92, z: -0.08, rot: 0.2 },
  ];
  screwPositions.forEach((sp) => {
    const scGroup = new THREE.Group();
    scGroup.position.set(sp.x, -0.218, sp.z);
    scGroup.rotation.y = sp.rot;

    scGroup.add(new THREE.Mesh(screwHeadGeom, bluedSteel));
    const slot = new THREE.Mesh(screwSlotGeom, screwSlotMat);
    slot.position.y = -0.011;
    scGroup.add(slot);
    movementGroup.add(scGroup);
  });

  // ==========================================
  // 7. OPEN ANNULAR EXHIBITION CASEBACK & REAR SAPPHIRE
  // ==========================================
  // Open Titanium Outer Caseback Frame (truly hollow center!)
  const casebackFrameProfile = [
    new THREE.Vector2(1.36, 0.03),
    new THREE.Vector2(1.40, 0.0),
    new THREE.Vector2(1.88, 0.0),
    new THREE.Vector2(1.94, 0.045),
    new THREE.Vector2(1.94, 0.085),
    new THREE.Vector2(1.36, 0.085),
  ];
  const casebackFrameGeom = trackGeom(new THREE.LatheGeometry(casebackFrameProfile, 80));
  casebackFrameGeom.computeVertexNormals();
  const casebackFrameMesh = new THREE.Mesh(casebackFrameGeom, titaniumBrushed);
  casebackFrameMesh.position.y = -caseHeight / 2 - 0.075;
  casebackGroup.add(casebackFrameMesh);

  // Planar-UV engraved caseback ring facing outward (-Y)
  const casebackEngravedMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: casebackRingTex,
      metalness: 0.92,
      roughness: 0.26,
      envMapIntensity: 1.2,
    })
  );
  const casebackEngravedRing = new THREE.Mesh(
    trackGeom(new THREE.RingGeometry(1.38, 1.88, 72)),
    casebackEngravedMat
  );
  casebackEngravedRing.rotation.x = Math.PI / 2;
  casebackEngravedRing.position.y = -caseHeight / 2 - 0.077;
  casebackGroup.add(casebackEngravedRing);

  // 6 Recessed Caseback Fastener Screws
  const cbScrewGeom = trackGeom(new THREE.CylinderGeometry(0.042, 0.042, 0.018, 16));
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    const cbScrew = new THREE.Mesh(cbScrewGeom, titaniumPolishedBevel);
    cbScrew.position.set(
      Math.cos(a) * 1.63,
      -caseHeight / 2 - 0.076,
      Math.sin(a) * 1.63
    );
    casebackGroup.add(cbScrew);
  }

  // Clear Rear Sapphire Window
  const rearSapphire = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(1.37, 1.37, 0.025, 64)),
    sapphireGlass
  );
  rearSapphire.position.y = -caseHeight / 2 - 0.052;
  rearSapphire.renderOrder = 11;
  casebackGroup.add(rearSapphire);

  // ==============================================================
  // 8. SCULPTED BEVELED GRADE 5 TITANIUM H-LINK BRACELET & CLASP
  // ==============================================================
  const createBraceletLinkShape = (width: number, height: number) => {
    const hw = width / 2;
    const hh = height / 2;
    const r = 0.03;
    const s = new THREE.Shape();
    s.moveTo(-hw + r, -hh);
    s.lineTo(hw - r, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r);
    s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r);
    s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return s;
  };

  const createTitaniumBraceletHalf = (direction: 1 | -1) => {
    const halfGroup = new THREE.Group();
    const linkCount = 7;
    const linkWidthBase = 1.42;

    for (let k = 0; k < linkCount; k++) {
      const linkGroup = new THREE.Group();
      const progress = k / linkCount;

      const zPos = direction * (2.32 + k * 0.42);
      const yPos = -0.22 - Math.pow(progress, 1.55) * 1.45;
      const angleX = -direction * (0.28 + progress * 0.34);

      linkGroup.position.set(0, yPos, zPos);
      linkGroup.rotation.x = angleX;

      const currentWidth = linkWidthBase * (1.0 - progress * 0.17);
      const outerShoulderW = currentWidth * 0.28;
      const centerW = currentWidth * 0.40;

      // Left & Right Brushed H-Link Shoulders (beveled ExtrudeGeometry)
      const shoulderGeom = trackGeom(
        new THREE.ExtrudeGeometry(createBraceletLinkShape(outerShoulderW, 0.34), {
          depth: 0.09,
          bevelEnabled: true,
          bevelThickness: 0.018,
          bevelSize: 0.015,
          bevelSegments: 3,
        })
      );
      shoulderGeom.center();
      shoulderGeom.rotateX(Math.PI / 2);

      const leftShoulder = new THREE.Mesh(shoulderGeom, titaniumBrushed);
      leftShoulder.position.x = -(centerW / 2 + outerShoulderW / 2 + 0.01);
      leftShoulder.castShadow = !isSoftwareGl;
      linkGroup.add(leftShoulder);

      const rightShoulder = new THREE.Mesh(shoulderGeom, titaniumBrushed);
      rightShoulder.position.x = centerW / 2 + outerShoulderW / 2 + 0.01;
      rightShoulder.castShadow = !isSoftwareGl;
      linkGroup.add(rightShoulder);

      // Center Mirror-Polished Beveled Link
      const centerGeom = trackGeom(
        new THREE.ExtrudeGeometry(createBraceletLinkShape(centerW, 0.36), {
          depth: 0.105,
          bevelEnabled: true,
          bevelThickness: 0.02,
          bevelSize: 0.016,
          bevelSegments: 3,
        })
      );
      centerGeom.center();
      centerGeom.rotateX(Math.PI / 2);

      const centerLink = new THREE.Mesh(centerGeom, titaniumPolishedBevel);
      centerLink.castShadow = !isSoftwareGl;
      linkGroup.add(centerLink);

      // Articulation screw pin
      const pinMesh = new THREE.Mesh(
        trackGeom(new THREE.CylinderGeometry(0.016, 0.016, currentWidth + 0.02, 12)),
        titaniumPolishedBevel
      );
      pinMesh.rotation.z = Math.PI / 2;
      linkGroup.add(pinMesh);

      halfGroup.add(linkGroup);
    }

    return halfGroup;
  };

  braceletGroup.add(createTitaniumBraceletHalf(1));
  braceletGroup.add(createTitaniumBraceletHalf(-1));

  // Sculpted Beveled Deployant Clasp
  const claspGeom = trackGeom(
    new THREE.ExtrudeGeometry(createBraceletLinkShape(1.22, 0.72), {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.02,
      bevelSegments: 3,
    })
  );
  claspGeom.center();
  claspGeom.rotateX(Math.PI / 2);
  const claspMesh = new THREE.Mesh(claspGeom, titaniumBrushed);
  claspMesh.position.set(0, -1.72, -4.65);
  claspMesh.rotation.x = 0.58;
  braceletGroup.add(claspMesh);

  // Exploded View Base Positions
  const basePositions = {
    crystal: crystalGroup.position.clone(),
    bezel: bezelGroup.position.clone(),
    hands: handsGroup.position.clone(),
    dial: dialGroup.position.clone(),
    caseMiddle: caseGroup.position.clone(),
    movement: movementGroup.position.clone(),
    caseback: casebackGroup.position.clone(),
    bracelet: braceletGroup.position.clone(),
  };

  const parts: WatchExplodeParts = {
    crystal: crystalGroup,
    bezel: bezelGroup,
    hands: handsGroup,
    dial: dialGroup,
    caseMiddle: caseGroup,
    movement: movementGroup,
    caseback: casebackGroup,
    bracelet: braceletGroup,
  };

  const setExplode = (factor: number) => {
    const f = Math.max(0, Math.min(1, factor));
    crystalGroup.position.y = basePositions.crystal.y + f * 2.1;
    bezelGroup.position.y = basePositions.bezel.y + f * 1.45;
    handsGroup.position.y = basePositions.hands.y + f * 0.85;
    dialGroup.position.y = basePositions.dial.y + f * 0.42;
    movementGroup.position.y = basePositions.movement.y - f * 0.75;
    casebackGroup.position.y = basePositions.caseback.y - f * 1.65;
    braceletGroup.position.y = basePositions.bracelet.y - f * 0.55;
    crownGroup.position.x = baseCrownX + f * 0.48;
  };

  const updateTime = (hours: number, minutes: number, seconds: number, elapsedSec: number) => {
    const hourAngle = ((hours % 12) + minutes / 60 + seconds / 3600) * ((Math.PI * 2) / 12);
    hourHandGroup.rotation.y = -hourAngle;

    const minuteAngle = (minutes + seconds / 60) * ((Math.PI * 2) / 60);
    minuteHandGroup.rotation.y = -minuteAngle;

    // 21,600 VPH (6 beats/sec) sweeping small-seconds hand
    const subSec = Math.floor((seconds % 1) * 6) / 6;
    const steppedSeconds = Math.floor(seconds) + subSec;
    const secondsAngle = (steppedSeconds / 60) * (Math.PI * 2);
    secondsHandGroup.rotation.y = -secondsAngle;

    // 3 Hz Balance Wheel oscillation & mechanical gear train motion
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
    updateTime,
    dispose,
  };
}
