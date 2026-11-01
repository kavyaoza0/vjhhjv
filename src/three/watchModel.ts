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
  rootGroup: THREE.Group;
  parts: WatchExplodeParts;
}

/**
 * Generate procedural canvas texture for the CHRONOVA No. 01 dial
 */
function createDialTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 16;

  // Background - Deep frosted obsidian / matte anthracite
  const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
  bgGrad.addColorStop(0, '#15171B');
  bgGrad.addColorStop(0.7, '#101215');
  bgGrad.addColorStop(1, '#090A0C');
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Concentric micro-texture
  ctx.lineWidth = 1;
  for (let i = 40; i < r - 20; i += 3) {
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.008 + (i % 6 === 0 ? 0.012 : 0)})`;
    ctx.beginPath();
    ctx.arc(cx, cy, i, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Outer railroad minute chapter ring
  ctx.strokeStyle = 'rgba(247, 245, 240, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 36, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r - 48, 0, Math.PI * 2);
  ctx.stroke();

  // Minute / Second ticks
  for (let i = 0; i < 60; i++) {
    const angle = (i * Math.PI) / 30;
    const isHour = i % 5 === 0;
    const innerR = isHour ? r - 58 : r - 48;
    const outerR = r - 36;

    ctx.strokeStyle = isHour ? 'rgba(212, 175, 55, 0.85)' : 'rgba(247, 245, 240, 0.35)';
    ctx.lineWidth = isHour ? 2.5 : 1.0;

    const x1 = cx + Math.sin(angle) * innerR;
    const y1 = cy - Math.cos(angle) * innerR;
    const x2 = cx + Math.sin(angle) * outerR;
    const y2 = cy - Math.cos(angle) * outerR;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Small Seconds Sub-dial at 6 o'clock (cy + 160)
  const subX = cx;
  const subY = cy + 160;
  const subR = 90;

  const subGrad = ctx.createRadialGradient(subX, subY, 5, subX, subY, subR);
  subGrad.addColorStop(0, '#0D0E10');
  subGrad.addColorStop(1, '#08090B');
  ctx.fillStyle = subGrad;
  ctx.beginPath();
  ctx.arc(subX, subY, subR, 0, Math.PI * 2);
  ctx.fill();

  for (let s = 10; s < subR - 5; s += 2) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    ctx.beginPath();
    ctx.arc(subX, subY, s, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(197, 178, 139, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(subX, subY, subR, 0, Math.PI * 2);
  ctx.stroke();

  for (let s = 0; s < 60; s += 5) {
    const sAngle = (s * Math.PI) / 30;
    const sInner = s % 15 === 0 ? subR - 16 : subR - 10;
    const sx1 = subX + Math.sin(sAngle) * sInner;
    const sy1 = subY - Math.cos(sAngle) * sInner;
    const sx2 = subX + Math.sin(sAngle) * subR;
    const sy2 = subY - Math.cos(sAngle) * subR;

    ctx.strokeStyle = s % 15 === 0 ? 'rgba(212, 175, 55, 0.9)' : 'rgba(247, 245, 240, 0.4)';
    ctx.lineWidth = s % 15 === 0 ? 1.8 : 0.8;
    ctx.beginPath();
    ctx.moveTo(sx1, sy1);
    ctx.lineTo(sx2, sy2);
    ctx.stroke();
  }

  // Sub-dial numbers: 15, 30, 45, 60
  ctx.fillStyle = 'rgba(247, 245, 240, 0.7)';
  ctx.font = '12px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('60', subX, subY - subR + 24);
  ctx.fillText('30', subX, subY + subR - 24);
  ctx.fillText('45', subX - subR + 24, subY);
  ctx.fillText('15', subX + subR - 24, subY);

  // House Wordmark: "CHRONOVA"
  ctx.fillStyle = '#F7F5F0';
  ctx.font = '300 32px "Cormorant Garamond", Georgia, serif';
  ctx.letterSpacing = '10px';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CHRONOVA', cx + 5, cy - 150);

  // Calibre designation
  ctx.fillStyle = 'rgba(197, 178, 139, 0.85)';
  ctx.font = '500 13px "Space Mono", monospace';
  ctx.letterSpacing = '3px';
  ctx.fillText('CALIBRE C-01', cx + 1.5, cy - 110);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generate procedural texture for Movement Bridges (Côtes de Genève)
 */
function createGenevaStripesTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#B0B4BA';
  ctx.fillRect(0, 0, w, h);

  const stripeWidth = 24;
  for (let x = 0; x < w; x += stripeWidth) {
    const grad = ctx.createLinearGradient(x, 0, x + stripeWidth, 0);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.18)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.16)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, stripeWidth, h);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Procedural caseback engraving texture
 */
function createCasebackTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  const ringGrad = ctx.createRadialGradient(cx, cy, 320, cx, cy, 480);
  ringGrad.addColorStop(0, '#32363C');
  ringGrad.addColorStop(0.5, '#40454D');
  ringGrad.addColorStop(1, '#282B30');
  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 480, 0, Math.PI * 2);
  ctx.arc(cx, cy, 320, 0, Math.PI * 2, true);
  ctx.fill();

  const text = '• CHRONOVA NO. 01 • GRADE 5 TITANIUM • 21,600 VPH • CALIBRE C-01 • 50M •';
  ctx.fillStyle = 'rgba(247, 245, 240, 0.75)';
  ctx.font = 'bold 22px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const chars = text.split('');
  const totalAngle = Math.PI * 1.9;
  const startAngle = -Math.PI / 2 - totalAngle / 2;
  const textRadius = 400;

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
  return texture;
}

/**
 * Builds the complete procedural 3D CHRONOVA No. 01 timepiece with Sculpted Titanium Link Bracelet
 */
export function buildWatchModel(isSoftwareGl: boolean): WatchAnimationHandles {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'CHRONOVA_WATCH';

  // PBR Materials
  const titaniumBrushed = new THREE.MeshStandardMaterial({
    color: 0x9FA4AC,
    metalness: 0.92,
    roughness: 0.28,
  });

  const titaniumPolishedBevel = new THREE.MeshStandardMaterial({
    color: 0xD0D4DC,
    metalness: 0.98,
    roughness: 0.1,
  });

  const champagneGold = new THREE.MeshStandardMaterial({
    color: 0xD4AF37,
    metalness: 0.92,
    roughness: 0.2,
  });

  const bluedSteel = new THREE.MeshStandardMaterial({
    color: 0x1E3A8A,
    metalness: 0.95,
    roughness: 0.15,
  });

  const rubyJewel = new THREE.MeshPhysicalMaterial({
    color: 0xC8102E,
    metalness: 0.1,
    roughness: 0.1,
    transmission: isSoftwareGl ? 0 : 0.85,
    transparent: true,
    opacity: isSoftwareGl ? 0.85 : 0.95,
    ior: 1.76,
  });

  const sapphireGlass = new THREE.MeshPhysicalMaterial({
    color: 0xFFFFFF,
    metalness: 0.05,
    roughness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.96,
    transparent: true,
    opacity: isSoftwareGl ? 0.35 : 0.98,
    ior: 1.77,
    depthWrite: false,
  });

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
  // 1. CASE MIDDLE & LUGS (39.5mm proportion)
  // ==========================================
  const caseRadius = 2.0;
  const caseHeight = 0.55;
  const caseMiddleGeom = new THREE.CylinderGeometry(caseRadius, caseRadius, caseHeight, 64);
  const caseMiddleMesh = new THREE.Mesh(caseMiddleGeom, titaniumBrushed);
  caseMiddleMesh.castShadow = !isSoftwareGl;
  caseMiddleMesh.receiveShadow = !isSoftwareGl;
  caseGroup.add(caseMiddleMesh);

  // Chamfered polished rim ring
  const chamferGeom = new THREE.TorusGeometry(caseRadius, 0.035, 16, 64);
  const chamferTop = new THREE.Mesh(chamferGeom, titaniumPolishedBevel);
  chamferTop.position.y = caseHeight / 2;
  chamferTop.rotation.x = Math.PI / 2;
  caseGroup.add(chamferTop);

  const chamferBottom = chamferTop.clone();
  chamferBottom.position.y = -caseHeight / 2;
  caseGroup.add(chamferBottom);

  // Ergonomic Lugs
  const lugShape = new THREE.Shape();
  lugShape.moveTo(0, 0);
  lugShape.lineTo(0.38, 0);
  lugShape.lineTo(0.32, -0.9);
  lugShape.lineTo(0.04, -0.85);
  lugShape.lineTo(0, 0);

  const lugExtrudeSettings = {
    steps: 1,
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 4,
  };

  const lugGeom = new THREE.ExtrudeGeometry(lugShape, lugExtrudeSettings);

  const lugConfigs = [
    { x: -1.45, z: 1.25, rotY: 0.22, rotZ: 0.15 },
    { x: 1.45, z: 1.25, rotY: -0.22, rotZ: -0.15 },
    { x: -1.45, z: -1.25, rotY: Math.PI - 0.22, rotZ: 0.15 },
    { x: 1.45, z: -1.25, rotY: Math.PI + 0.22, rotZ: -0.15 },
  ];

  lugConfigs.forEach(cfg => {
    const lugMesh = new THREE.Mesh(lugGeom, titaniumBrushed);
    lugMesh.position.set(cfg.x, -0.05, cfg.z);
    lugMesh.rotation.set(-Math.PI / 2, cfg.rotZ, cfg.rotY);
    lugMesh.castShadow = !isSoftwareGl;
    caseGroup.add(lugMesh);
  });

  // Crown at 3 o'clock
  const crownGroup = new THREE.Group();
  crownGroup.position.set(caseRadius + 0.22, 0, 0);
  crownGroup.rotation.z = -Math.PI / 2;

  const crownStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.2, 24),
    titaniumPolishedBevel
  );
  crownGroup.add(crownStem);

  const crownHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.26, 0.24, 32),
    titaniumBrushed
  );
  crownHead.position.y = 0.16;
  crownGroup.add(crownHead);

  const crownCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 24, 12, 0, Math.PI * 2, 0, Math.PI / 3),
    champagneGold
  );
  crownCap.position.y = 0.25;
  crownGroup.add(crownCap);
  caseGroup.add(crownGroup);

  // ==========================================
  // 2. BEZEL & STEPPED RING
  // ==========================================
  const bezelGeom = new THREE.LatheGeometry(
    [
      new THREE.Vector2(1.72, 0),
      new THREE.Vector2(2.02, 0),
      new THREE.Vector2(1.96, 0.16),
      new THREE.Vector2(1.72, 0.16),
    ],
    64
  );
  const bezelMesh = new THREE.Mesh(bezelGeom, titaniumPolishedBevel);
  bezelMesh.position.y = caseHeight / 2;
  bezelMesh.castShadow = !isSoftwareGl;
  bezelGroup.add(bezelMesh);

  // ==========================================
  // 3. SAPPHIRE BOX CRYSTAL
  // ==========================================
  const crystalGeom = new THREE.SphereGeometry(
    2.4,
    48,
    24,
    0,
    Math.PI * 2,
    0,
    Math.PI / 4.2
  );
  const crystalMesh = new THREE.Mesh(crystalGeom, sapphireGlass);
  crystalMesh.rotation.x = Math.PI;
  crystalMesh.position.y = caseHeight / 2 + 1.84;
  crystalMesh.renderOrder = 10;
  crystalGroup.add(crystalMesh);

  // ==========================================
  // 4. MULTI-LAYER DIAL & APPLIED INDICES
  // ==========================================
  const dialTexture = createDialTexture();
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTexture,
    roughness: 0.65,
    metalness: 0.15,
  });

  const dialGeom = new THREE.CylinderGeometry(1.74, 1.74, 0.05, 64);
  const dialMesh = new THREE.Mesh(dialGeom, dialMat);
  dialMesh.position.y = caseHeight / 2 - 0.05;
  dialMesh.receiveShadow = !isSoftwareGl;
  dialGroup.add(dialMesh);

  // Applied faceted hour markers
  const markerGeom = new THREE.BoxGeometry(0.045, 0.035, 0.22);
  const doubleMarkerGeom = new THREE.BoxGeometry(0.09, 0.035, 0.24);

  for (let i = 0; i < 12; i++) {
    if (i === 6) continue;
    const angle = (i * Math.PI) / 6;
    const markerRadius = 1.48;
    const mx = Math.sin(angle) * markerRadius;
    const mz = -Math.cos(angle) * markerRadius;
    const is12 = i === 0;
    const marker = new THREE.Mesh(is12 ? doubleMarkerGeom : markerGeom, champagneGold);
    marker.position.set(mx, caseHeight / 2 - 0.02, mz);
    marker.rotation.y = -angle;
    marker.castShadow = !isSoftwareGl;
    dialGroup.add(marker);
  }

  // ==========================================
  // 5. HANDS (FEUILLE / DAUPHINE)
  // ==========================================
  const pinionGeom = new THREE.CylinderGeometry(0.08, 0.08, 0.12, 24);
  const pinionMesh = new THREE.Mesh(pinionGeom, champagneGold);
  pinionMesh.position.y = caseHeight / 2 + 0.02;
  handsGroup.add(pinionMesh);

  const hourHandGroup = new THREE.Group();
  hourHandGroup.position.set(0, caseHeight / 2 + 0.03, 0);

  const hourHandShape = new THREE.Shape();
  hourHandShape.moveTo(-0.035, -0.15);
  hourHandShape.lineTo(0.035, -0.15);
  hourHandShape.lineTo(0.045, 0.55);
  hourHandShape.lineTo(0, 0.95);
  hourHandShape.lineTo(-0.045, 0.55);
  hourHandShape.closePath();

  const hourHandGeom = new THREE.ExtrudeGeometry(hourHandShape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  const hourHandMesh = new THREE.Mesh(hourHandGeom, champagneGold);
  hourHandMesh.rotation.x = Math.PI / 2;
  hourHandMesh.castShadow = !isSoftwareGl;
  hourHandGroup.add(hourHandMesh);
  handsGroup.add(hourHandGroup);

  const minuteHandGroup = new THREE.Group();
  minuteHandGroup.position.set(0, caseHeight / 2 + 0.065, 0);

  const minuteHandShape = new THREE.Shape();
  minuteHandShape.moveTo(-0.028, -0.2);
  minuteHandShape.lineTo(0.028, -0.2);
  minuteHandShape.lineTo(0.035, 0.85);
  minuteHandShape.lineTo(0, 1.48);
  minuteHandShape.lineTo(-0.035, 0.85);
  minuteHandShape.closePath();

  const minuteHandGeom = new THREE.ExtrudeGeometry(minuteHandShape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  const minuteHandMesh = new THREE.Mesh(minuteHandGeom, champagneGold);
  minuteHandMesh.rotation.x = Math.PI / 2;
  minuteHandMesh.castShadow = !isSoftwareGl;
  minuteHandGroup.add(minuteHandMesh);
  handsGroup.add(minuteHandGroup);

  const secondsHandGroup = new THREE.Group();
  secondsHandGroup.position.set(0, caseHeight / 2 + 0.02, 0.55);

  const secPinion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.06, 16),
    bluedSteel
  );
  secondsHandGroup.add(secPinion);

  const secondsHandShape = new THREE.Shape();
  secondsHandShape.moveTo(-0.008, -0.1);
  secondsHandShape.lineTo(0.008, -0.1);
  secondsHandShape.lineTo(0.01, 0.32);
  secondsHandShape.lineTo(0, 0.42);
  secondsHandShape.lineTo(-0.01, 0.32);
  secondsHandShape.closePath();

  const secondsHandGeom = new THREE.ExtrudeGeometry(secondsHandShape, {
    depth: 0.01,
    bevelEnabled: false,
  });
  const secondsHandMesh = new THREE.Mesh(secondsHandGeom, bluedSteel);
  secondsHandMesh.rotation.x = Math.PI / 2;
  secondsHandMesh.castShadow = !isSoftwareGl;
  secondsHandGroup.add(secondsHandMesh);
  handsGroup.add(secondsHandGroup);

  // ==========================================
  // 6. CALIBRE C-01 MECHANICAL MOVEMENT (REAR)
  // ==========================================
  const genevaTex = createGenevaStripesTexture();
  const bridgeMat = new THREE.MeshStandardMaterial({
    map: genevaTex,
    metalness: 0.85,
    roughness: 0.28,
  });

  const mainplateGeom = new THREE.CylinderGeometry(1.68, 1.68, 0.15, 48);
  const mainplateMesh = new THREE.Mesh(mainplateGeom, titaniumBrushed);
  mainplateMesh.position.y = -0.1;
  movementGroup.add(mainplateMesh);

  const bridgeGeom = new THREE.CylinderGeometry(1.64, 1.64, 0.08, 48, 1, false, 0, Math.PI * 1.35);
  const bridgeMesh = new THREE.Mesh(bridgeGeom, bridgeMat);
  bridgeMesh.position.y = -0.19;
  bridgeMesh.rotation.y = 0.4;
  bridgeMesh.castShadow = !isSoftwareGl;
  movementGroup.add(bridgeMesh);

  // Twin Mainspring Barrels
  const barrelGeom = new THREE.CylinderGeometry(0.48, 0.48, 0.1, 32);
  const barrelMat = new THREE.MeshStandardMaterial({
    color: 0xDCD5C6,
    metalness: 0.88,
    roughness: 0.22,
  });

  const barrel1 = new THREE.Mesh(barrelGeom, barrelMat);
  barrel1.position.set(-0.55, -0.16, -0.45);
  movementGroup.add(barrel1);

  const barrel2 = new THREE.Mesh(barrelGeom, barrelMat);
  barrel2.position.set(0.45, -0.16, -0.55);
  movementGroup.add(barrel2);

  // Screwed Variable-Inertia Balance Wheel
  const balanceGroup = new THREE.Group();
  balanceGroup.position.set(-0.45, -0.18, 0.48);

  const balanceRimGeom = new THREE.TorusGeometry(0.42, 0.024, 16, 48);
  const balanceRim = new THREE.Mesh(balanceRimGeom, champagneGold);
  balanceRim.rotation.x = Math.PI / 2;
  balanceGroup.add(balanceRim);

  const spokeGeom = new THREE.BoxGeometry(0.82, 0.015, 0.035);
  const spoke1 = new THREE.Mesh(spokeGeom, champagneGold);
  balanceGroup.add(spoke1);
  const spoke2 = new THREE.Mesh(spokeGeom, champagneGold);
  spoke2.rotation.y = Math.PI / 2;
  balanceGroup.add(spoke2);

  for (let r = 0.08; r <= 0.28; r += 0.04) {
    const coil = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.006, 8, 32),
      bluedSteel
    );
    coil.rotation.x = Math.PI / 2;
    coil.position.y = 0.015;
    balanceGroup.add(coil);
  }

  for (let w = 0; w < 4; w++) {
    const wAngle = (w * Math.PI) / 2 + 0.3;
    const screw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.035, 12),
      champagneGold
    );
    screw.position.set(Math.sin(wAngle) * 0.42, 0, Math.cos(wAngle) * 0.42);
    balanceGroup.add(screw);
  }
  movementGroup.add(balanceGroup);

  // Synthetic Rubies
  const jewelPositions = [
    { x: -0.45, z: 0.48 },
    { x: -0.55, z: -0.45 },
    { x: 0.45, z: -0.55 },
    { x: 0, z: 0 },
    { x: 0.35, z: 0.25 },
    { x: -0.15, z: 0.38 },
  ];

  jewelPositions.forEach(pos => {
    const chaton = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.03, 16),
      champagneGold
    );
    chaton.position.set(pos.x, -0.22, pos.z);
    movementGroup.add(chaton);

    const ruby = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 16, 12),
      rubyJewel
    );
    ruby.position.set(pos.x, -0.22, pos.z);
    movementGroup.add(ruby);
  });

  // Blued Steel Screws
  const bluedScrewGeom = new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16);
  const screwPositions = [
    { x: 0.85, z: 0.4 },
    { x: -0.9, z: -0.1 },
    { x: 0.2, z: -0.9 },
    { x: -0.25, z: -0.95 },
    { x: 0.95, z: -0.35 },
  ];
  screwPositions.forEach(sp => {
    const sc = new THREE.Mesh(bluedScrewGeom, bluedSteel);
    sc.position.set(sp.x, -0.23, sp.z);
    movementGroup.add(sc);
  });

  // ==========================================
  // 7. EXHIBITION CASEBACK & REAR SAPPHIRE
  // ==========================================
  const casebackTexture = createCasebackTexture();
  const casebackMat = new THREE.MeshStandardMaterial({
    map: casebackTexture,
    metalness: 0.88,
    roughness: 0.25,
  });

  const casebackRingGeom = new THREE.CylinderGeometry(1.95, 1.95, 0.08, 64);
  const casebackRingMesh = new THREE.Mesh(casebackRingGeom, casebackMat);
  casebackRingMesh.position.y = -caseHeight / 2 - 0.04;
  casebackRingMesh.castShadow = !isSoftwareGl;
  casebackGroup.add(casebackRingMesh);

  const rearSapphireGeom = new THREE.CylinderGeometry(1.3, 1.3, 0.04, 48);
  const rearSapphire = new THREE.Mesh(rearSapphireGeom, sapphireGlass);
  rearSapphire.position.y = -caseHeight / 2 - 0.045;
  casebackGroup.add(rearSapphire);

  // ==============================================================
  // 8. SCULPTED GRADE 5 TITANIUM LINK BRACELET (NO CALFSKIN LEATHER)
  // ==============================================================
  const createTitaniumBraceletHalf = (direction: 1 | -1) => {
    const halfGroup = new THREE.Group();
    const linkCount = 8;
    const linkWidthBase = 1.35;

    for (let k = 0; k < linkCount; k++) {
      const linkGroup = new THREE.Group();
      const progress = k / linkCount;
      const t = progress;

      // Ergonomic curved path around wrist
      const zPos = direction * (1.65 + k * 0.42);
      const yPos = -0.08 - Math.pow(t, 1.6) * 1.5;
      const angleX = -direction * (0.05 + t * 0.22);

      linkGroup.position.set(0, yPos, zPos);
      linkGroup.rotation.x = angleX;

      const currentWidth = linkWidthBase * (1.0 - progress * 0.15);

      // Outer H-link (satin brushed titanium)
      const outerLinkGeom = new THREE.BoxGeometry(currentWidth, 0.09, 0.38);
      const outerLink = new THREE.Mesh(outerLinkGeom, titaniumBrushed);
      outerLink.castShadow = !isSoftwareGl;
      linkGroup.add(outerLink);

      // Center beveled link (mirror-polished titanium chamfer)
      const centerLinkGeom = new THREE.BoxGeometry(currentWidth * 0.4, 0.105, 0.39);
      const centerLink = new THREE.Mesh(centerLinkGeom, titaniumPolishedBevel);
      centerLink.castShadow = !isSoftwareGl;
      linkGroup.add(centerLink);

      // Articulation joint pins
      const pinGeom = new THREE.CylinderGeometry(0.015, 0.015, currentWidth + 0.02, 12);
      const pin = new THREE.Mesh(pinGeom, titaniumPolishedBevel);
      pin.rotation.z = Math.PI / 2;
      linkGroup.add(pin);

      halfGroup.add(linkGroup);
    }

    return halfGroup;
  };

  const topBracelet = createTitaniumBraceletHalf(1);
  const bottomBracelet = createTitaniumBraceletHalf(-1);
  braceletGroup.add(topBracelet);
  braceletGroup.add(bottomBracelet);

  // Deployant Titanium Clasp at bottom
  const claspGeom = new THREE.BoxGeometry(1.2, 0.14, 0.65);
  const claspMesh = new THREE.Mesh(claspGeom, titaniumBrushed);
  claspMesh.position.set(0, -1.6, -3.8);
  claspMesh.rotation.x = 0.32;
  braceletGroup.add(claspMesh);

  // Base positions for exploded animations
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

  /**
   * Exploded View separation
   */
  const setExplode = (factor: number) => {
    const f = Math.max(0, Math.min(1, factor));
    crystalGroup.position.y = basePositions.crystal.y + f * 2.2;
    bezelGroup.position.y = basePositions.bezel.y + f * 1.5;
    handsGroup.position.y = basePositions.hands.y + f * 0.9;
    dialGroup.position.y = basePositions.dial.y + f * 0.45;
    movementGroup.position.y = basePositions.movement.y - f * 0.8;
    casebackGroup.position.y = basePositions.caseback.y - f * 1.8;
    braceletGroup.position.y = basePositions.bracelet.y - f * 0.6;
  };

  /**
   * Real-time hands and escapement oscillation
   */
  const updateTime = (hours: number, minutes: number, seconds: number, elapsedSec: number) => {
    const hourAngle = ((hours % 12) + minutes / 60 + seconds / 3600) * ((Math.PI * 2) / 12);
    hourHandGroup.rotation.y = -hourAngle;

    const minuteAngle = (minutes + seconds / 60) * ((Math.PI * 2) / 60);
    minuteHandGroup.rotation.y = -minuteAngle;

    const subSec = Math.floor((seconds % 1) * 6) / 6;
    const steppedSeconds = Math.floor(seconds) + subSec;
    const secondsAngle = (steppedSeconds / 60) * (Math.PI * 2);
    secondsHandGroup.rotation.y = -secondsAngle;

    const balanceOscillation = Math.sin(elapsedSec * Math.PI * 2 * 3.0) * 1.45;
    balanceGroup.rotation.y = balanceOscillation;
  };

  return {
    rootGroup,
    parts,
    setExplode,
    updateTime,
  };
}
