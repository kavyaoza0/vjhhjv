import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { motion, useScroll, useSpring, AnimatePresence } from 'motion/react';
import {
  Compass,
  RotateCcw,
  Volume2,
  VolumeX,
  Eye,
  X,
  CheckCircle2,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Layers,
  ZoomIn,
  ZoomOut,
  Sun,
} from 'lucide-react';
import { buildWatchModel, WatchAnimationHandles } from '../three/watchModel';
import { watchImages } from '../assets/images';
import { horologyAudio } from '../utils/audio';

type LightingMode = 'studio' | 'warm' | 'nocturne';

interface TraverseChapter {
  id: string;
  progress: number;
  title: string;
  subtitle: string;
  specLine: string;
  badge: string;
  camPos: [number, number, number];
  lookAt: [number, number, number];
  explode: number;
  referenceImage: string;
  loupeSpec: string;
  features: string[];
}

const CHAPTERS: TraverseChapter[] = [
  {
    id: 'overview',
    progress: 0.0,
    title: '01. Architectural Presence',
    subtitle: '39.5mm Grade 5 Titanium Monobloc',
    specLine: 'Anisotropic Satin Flanks · Frosted Obsidian Dial · Champagne Feuille Hands',
    badge: 'Architecture',
    camPos: [2.85, 3.15, 3.55],
    lookAt: [0, 0.05, 0],
    explode: 0,
    referenceImage: watchImages.heroDial,
    loupeSpec: 'Grade 5 Titanium Monobloc · 9.8mm Profile',
    features: [
      'Curved anatomical horn lugs with fitted solid titanium end-links and H-link bracelet',
      'Micro-pebbled frosted volcanic obsidian dial with crisp outer railway minute track',
      'Hand-sculpted 18k champagne gold feuille (leaf) hands and diamond-cut white gold batons',
      'Box-domed corundum sapphire crystal (IOR 1.77) with chamfered optical perimeter lip',
    ],
  },
  {
    id: 'dial',
    progress: 0.25,
    title: '02. Dial Micro-Horology',
    subtitle: 'Volcanic Obsidian & White Gold Indices',
    specLine: 'Sub-Micron Mineral Grain · Azurage Sub-Dial · Flame-Blued Seconds',
    badge: 'Dial',
    camPos: [0.35, 3.35, 1.35],
    lookAt: [0, 0.28, 0.12],
    explode: 0,
    referenceImage: watchImages.macroDial,
    loupeSpec: 'Frosted Obsidian Face · 6 o’clock Small Seconds',
    features: [
      'Physical mineral bump grain diffusing direct studio glare across the dial plane',
      'Five-sided faceted white gold hour batons with mirror-lapped 45° bevels',
      'Recessed 6 o’clock sub-dial with concentric snailing grooves and flame-blued needle',
      'Stepped three-tier central pinion cap securing swept champagne gold leaf hands',
    ],
  },
  {
    id: 'crown',
    progress: 0.5,
    title: '03. 24-Flute Titanium Crown',
    subtitle: 'Engraved Shield Medallion & Box Sapphire',
    specLine: '24 CNC-Milled Splines · Circular Satin Seal · Hermetic Nitrile Gasket',
    badge: 'Crown',
    camPos: [3.65, 0.42, 1.35],
    lookAt: [1.65, 0.02, 0],
    explode: 0,
    referenceImage: watchImages.crownProfile,
    loupeSpec: '24-Flute Grade 5 Titanium · Circular Satin Shield Cap',
    features: [
      '24 sinusoidal CNC-milled grip flutes with chamfered front and rear shoulders',
      'Circular satin-brushed titanium medallion with relief-engraved geometric shield',
      'Integrated countersunk case collar and dark nitrile compression water-seal gasket',
      'Stepped mirror-polished bezel framing the raised box-domed sapphire silhouette',
    ],
  },
  {
    id: 'calibre',
    progress: 0.75,
    title: '04. Calibre C-01 Exhibition Rear',
    subtitle: 'Open Sapphire Caseback & Live Gear Train',
    specLine: '21,600 VPH (3 Hz) · Côtes de Genève Bridge · 27 Rubies in Gold Chatons',
    badge: 'Calibre C-01',
    camPos: [0.45, -3.55, -1.45],
    lookAt: [0, -0.1, 0],
    explode: 0,
    referenceImage: watchImages.casebackCalibre,
    loupeSpec: 'Calibre C-01 Manual Wind · 72-Hour Twin Barrel',
    features: [
      'Open annular brushed titanium caseback with engraved perimeter specifications',
      'Sculpted three-quarter bridge with physical Côtes de Genève striping over perlage plate',
      'Live spoked brass gear train meshing with twin brushed mainspring ratchet barrels',
      'Free-sprung 3 Hz gold balance wheel with continuous blued Archimedean hairspring',
    ],
  },
  {
    id: 'exploded',
    progress: 1.0,
    title: '05. Mechanical Deconstruction',
    subtitle: '8-Layer Axial Assembly Separation',
    specLine: 'Sapphire Dome · Stepped Bezel · Hands · Dial · Case · Movement · Bracelet',
    badge: 'Exploded',
    camPos: [4.25, 2.35, 4.45],
    lookAt: [0, 0.05, 0],
    explode: 0.92,
    referenceImage: watchImages.explodedParts,
    loupeSpec: 'Full 3D Exploded Horology · ±0.002mm Fitment',
    features: [
      'Axial inspection across all eight mechanical sub-assemblies in real time',
      'Interactive 360° orbit inspection and custom explosion slider from 0% to 100%',
      'Separate observation of the titanium monobloc housing, stepped bezel, and rehaut',
      'Clear view of the winding crown stem decoupling cleanly from the movement mainplate',
    ],
  },
];

// Module-scope reusable scratch math objects (zero GC in render loop)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _zoomVec = new THREE.Vector3();

export const ScrollToTraverse3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState<number>(0);
  const activeIdxRef = useRef<number>(0);
  activeIdxRef.current = activeIdx;

  const [isFreeOrbit, setIsFreeOrbit] = useState<boolean>(false);
  const isFreeOrbitRef = useRef<boolean>(false);

  const [manualExplode, setManualExplode] = useState<number | null>(null);
  const manualExplodeRef = useRef<number | null>(null);
  manualExplodeRef.current = manualExplode;

  const [lightingMode, setLightingMode] = useState<LightingMode>('studio');
  const lightingModeRef = useRef<LightingMode>('studio');
  lightingModeRef.current = lightingMode;

  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [isReferenceOpen, setIsReferenceOpen] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [webglFallback, setWebglFallback] = useState<boolean>(false);

  // Live imperative Three.js handles kept in refs so React UI updates never re-create WebGL
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const applyLightingRef = useRef<((mode: LightingMode) => void) | null>(null);
  const lastTickSecRef = useRef<number>(-1);

  // Scroll tracking bound to pinned outer container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 210,
    damping: 30,
    mass: 0.22,
  });

  // Update active chapter index smoothly from scroll progress
  useEffect(() => {
    return smoothProgress.on('change', (latest) => {
      let idx = 0;
      if (latest < 0.16) idx = 0;
      else if (latest < 0.41) idx = 1;
      else if (latest < 0.66) idx = 2;
      else if (latest < 0.88) idx = 3;
      else idx = 4;

      if (idx !== activeIdxRef.current) {
        activeIdxRef.current = idx;
        setActiveIdx(idx);
        // Re-engage scripted camera glide smoothly if user scrolls cleanly into a new chapter
        if (!isFreeOrbitRef.current) {
          horologyAudio.playCrownClick();
        }
      }
    });
  }, [smoothProgress]);

  // Apply lighting updates without rebuilding WebGL scene
  useEffect(() => {
    applyLightingRef.current?.(lightingMode);
  }, [lightingMode]);

  // Keyboard shortcut 'H' to toggle HUD Zen mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        setHudCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Initialize Real-Time Three.js Watch Scene ONCE
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    // Detect software WebGL (SwiftShader, llvmpipe, etc.) from GPU renderer string
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 600;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    // Keep shadowMap disabled on software GL and rely on crisp contact shadow + softboxes for lag-free 60fps
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();

    // Procedural Studio Environment Reflections (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(...CHAPTERS[0].camPos);
    cameraRef.current = camera;

    // OrbitControls for direct 360° user inspection
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false; // Preserve smooth page scroll over viewport; zoom via dock +/- controls
    controls.minDistance = 2.45;
    controls.maxDistance = 9.5;
    controls.minPolarAngle = 0.05;
    controls.maxPolarAngle = Math.PI - 0.05;
    controls.target.set(...CHAPTERS[0].lookAt);
    controls.update();
    controlsRef.current = controls;

    controls.addEventListener('start', () => {
      isFreeOrbitRef.current = true;
      setIsFreeOrbit(true);
    });

    // Studio Warm/Cool Lighting Rig + Softbox RectAreaLights
    const hemiLight = new THREE.HemisphereLight(0xF5F7FA, 0x161920, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xFFFBF2, 2.35);
    keyLight.position.set(4.5, 7.5, 4.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xD8E4F8, 1.9);
    rimLight.position.set(-5.5, 2.5, -5.2);
    scene.add(rimLight);

    const crownAccentLight = new THREE.DirectionalLight(0xFFFFFF, 1.45);
    crownAccentLight.position.set(6.0, 1.6, 2.2);
    scene.add(crownAccentLight);

    const casebackFillLight = new THREE.DirectionalLight(0xF5EAD6, 1.6);
    casebackFillLight.position.set(1.5, -6.5, -2.5);
    scene.add(casebackFillLight);

    let softboxTop: THREE.RectAreaLight | null = null;
    let softboxCrown: THREE.RectAreaLight | null = null;
    let softboxRim: THREE.RectAreaLight | null = null;

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      softboxTop = new THREE.RectAreaLight(0xFFFFFF, 3.8, 6.5, 2.4);
      softboxTop.position.set(0, 5.8, 1.2);
      softboxTop.lookAt(0, 0, 0);
      scene.add(softboxTop);

      softboxCrown = new THREE.RectAreaLight(0xFFF6E8, 3.2, 2.5, 4.5);
      softboxCrown.position.set(5.2, 1.4, 1.8);
      softboxCrown.lookAt(1.8, 0, 0);
      scene.add(softboxCrown);

      softboxRim = new THREE.RectAreaLight(0xDCE8FF, 2.6, 5.5, 2.2);
      softboxRim.position.set(-4.5, 2.4, -4.0);
      softboxRim.lookAt(0, 0, 0);
      scene.add(softboxRim);
    }

    const applyLighting = (mode: LightingMode) => {
      if (mode === 'studio') {
        hemiLight.color.setHex(0xF5F7FA);
        hemiLight.intensity = 1.15;
        keyLight.color.setHex(0xFFFBF2);
        keyLight.intensity = 2.35;
        rimLight.color.setHex(0xD8E4F8);
        rimLight.intensity = 1.9;
        if (softboxTop) softboxTop.intensity = 3.8;
        if (softboxCrown) softboxCrown.intensity = 3.2;
        if (softboxRim) softboxRim.intensity = 2.6;
      } else if (mode === 'warm') {
        hemiLight.color.setHex(0xFCEFD8);
        hemiLight.intensity = 1.0;
        keyLight.color.setHex(0xFFE7BA);
        keyLight.intensity = 2.75;
        rimLight.color.setHex(0xD4AF37);
        rimLight.intensity = 1.65;
        if (softboxTop) softboxTop.intensity = 3.4;
        if (softboxCrown) softboxCrown.intensity = 4.0;
        if (softboxRim) softboxRim.intensity = 1.8;
      } else {
        hemiLight.color.setHex(0x9CB2D4);
        hemiLight.intensity = 0.55;
        keyLight.color.setHex(0xE8DFC5);
        keyLight.intensity = 1.35;
        rimLight.color.setHex(0x7BA4E8);
        rimLight.intensity = 2.85;
        if (softboxTop) softboxTop.intensity = 1.8;
        if (softboxCrown) softboxCrown.intensity = 2.4;
        if (softboxRim) softboxRim.intensity = 3.6;
      }
    };
    applyLightingRef.current = applyLighting;
    applyLighting(lightingModeRef.current);

    // Subtle Radial Contact Shadow Grounding
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d')!;
    const sGrad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 120);
    sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    sGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.20)');
    sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);

    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const shadowGeom = new THREE.PlaneGeometry(7.0, 7.0);
    const shadowPlane = new THREE.Mesh(shadowGeom, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.35;
    scene.add(shadowPlane);

    // Build Photorealistic Procedural Watch Model
    const maxAniso = isSoftwareGl ? 2 : Math.min(renderer.capabilities.getMaxAnisotropy(), 16);
    const watchHandles: WatchAnimationHandles = buildWatchModel(isSoftwareGl, maxAniso);
    scene.add(watchHandles.rootGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Current smoothed animation state
    let currentExplode = 0;
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      // Real-time mechanical watch movement & 3 Hz balance oscillation
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();
      const s = now.getSeconds() + now.getMilliseconds() / 1000;
      watchHandles.updateTime(h, m, s, elapsed);

      const wholeSec = Math.floor(s);
      if (wholeSec !== lastTickSecRef.current) {
        lastTickSecRef.current = wholeSec;
        horologyAudio.playTick(wholeSec % 2 === 0 ? 1.0 : 0.94);
      }

      const chapter = CHAPTERS[activeIdxRef.current];
      const desiredExplode =
        manualExplodeRef.current !== null ? manualExplodeRef.current : chapter.explode;
      currentExplode = THREE.MathUtils.damp(currentExplode, desiredExplode, 7, delta);
      watchHandles.setExplode(currentExplode);

      // Scripted Scroll-to-Traverse camera glide (yields immediately when user drags)
      if (!isFreeOrbitRef.current) {
        _targetPos.set(...chapter.camPos);
        _targetLook.set(...chapter.lookAt);

        const dampLambda = isSoftwareGl ? 10 : 4.8;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, dampLambda, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, dampLambda, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, dampLambda, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, dampLambda, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, dampLambda, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, dampLambda, delta);
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      controls.dispose();
      watchHandles.dispose();
      shadowGeom.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envRT.dispose();
      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const jumpToChapter = (idx: number) => {
    isFreeOrbitRef.current = false;
    setIsFreeOrbit(false);
    setManualExplode(null);
    activeIdxRef.current = idx;
    setActiveIdx(idx);
    horologyAudio.playCrownClick();

    if (containerRef.current) {
      const top = containerRef.current.offsetTop;
      const totalHeight = containerRef.current.offsetHeight - window.innerHeight;
      const target = top + CHAPTERS[idx].progress * totalHeight;
      window.scrollTo({ top: target, behavior: 'smooth' });
    }
  };

  const handleResumeTraverse = () => {
    isFreeOrbitRef.current = false;
    setIsFreeOrbit(false);
    horologyAudio.playCrownClick();
  };

  const handleZoomStep = (direction: 'in' | 'out') => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    isFreeOrbitRef.current = true;
    setIsFreeOrbit(true);

    _zoomVec.copy(cam.position).sub(ctrl.target);
    const dist = _zoomVec.length();
    const factor = direction === 'in' ? 0.82 : 1.22;
    const nextDist = THREE.MathUtils.clamp(dist * factor, ctrl.minDistance, ctrl.maxDistance);
    _zoomVec.setLength(nextDist);
    cam.position.copy(ctrl.target).add(_zoomVec);
    ctrl.update();
    horologyAudio.playCrownClick();
  };

  const toggleSound = () => {
    const active = horologyAudio.toggleMute();
    setIsMuted(!active);
  };

  const currentChapter = CHAPTERS[activeIdx];
  const displayExplode =
    manualExplode !== null ? Math.round(manualExplode * 100) : Math.round(currentChapter.explode * 100);

  return (
    <section
      id="traverse"
      ref={containerRef}
      className="relative text-[#F7F5F0] h-[420vh] border-t border-white/10"
    >
      {/* Sticky Pinned Real-Time 3D Watch Stage */}
      <div className="sticky top-0 h-screen w-full flex flex-col justify-between pt-20 pb-5 px-4 sm:px-6 md:px-10 overflow-hidden z-20">
        {/* Top Minimal Editorial Title Strip */}
        <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row sm:items-end justify-between border-b border-white/10 pb-3 gap-2 shrink-0">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono-tech text-[#C5B28B] mb-0.5">
              <Compass className="w-3.5 h-3.5" />
              <span>Real-Time 3D Horology</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-[#9CA3AF]">Drag 360° to Inspect</span>
            </div>
            <h2 className="font-serif-luxury text-2xl sm:text-3xl font-light tracking-[0.04em] text-[#F7F5F0]">
              Chronova No. 01 · Interactive 3D
            </h2>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono-tech text-[#9CA3AF]">
            <span>{isFreeOrbit ? 'Free 360° Orbit' : currentChapter.badge}</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span className="text-[#F7F5F0] tabular-nums">0{activeIdx + 1} / 05</span>
          </div>
        </div>

        {/* Center Unobstructed 3D Viewport */}
        <div className="relative w-full max-w-7xl mx-auto flex-1 min-h-0 my-2 flex items-center justify-center">
          {/* Isolated WebGL Mount Container (Zero backdrop-blur over WebGL) */}
          <div
            ref={canvasMountRef}
            data-cursor="ORBIT 3D"
            className="w-full h-full cursor-grab active:cursor-grabbing select-none"
            aria-label="Interactive 3D Watch Model of CHRONOVA No. 01"
          />

          {webglFallback && (
            <div className="absolute inset-0 flex items-center justify-center">
              <img
                src={currentChapter.referenceImage}
                alt={currentChapter.subtitle}
                className="max-h-full rounded-3xl object-contain"
              />
            </div>
          )}

          {/* Top-Left Minimal Chapter Caption (No backdrop-blur over WebGL) */}
          <div
            className="absolute top-2 left-0 sm:left-2 max-w-xs sm:max-w-sm px-4 py-2.5 rounded-2xl pointer-events-none"
            style={{
              background: 'rgba(13, 16, 22, 0.78)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 12px 32px rgba(0,0,0,0.45)',
            }}
          >
            <div className="text-[11px] font-mono-tech text-[#C5B28B] mb-0.5">
              {currentChapter.title}
            </div>
            <h3 className="font-serif-luxury text-lg text-[#F7F5F0] font-light leading-snug">
              {currentChapter.subtitle}
            </h3>
            <p className="text-[11px] font-sans-precision text-[#B0B6C0] mt-0.5">
              {currentChapter.specLine}
            </p>
          </div>

          {/* Resume Sync Button when User Free-Orbits */}
          {isFreeOrbit && (
            <button
              onClick={handleResumeTraverse}
              className="absolute top-2 right-0 sm:right-2 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-sans-precision font-medium text-[#F7F5F0] hover:text-[#C5B28B] transition-colors whitespace-nowrap"
              style={{
                background: 'rgba(16, 20, 28, 0.85)',
                border: '1px solid rgba(197, 178, 139, 0.45)',
              }}
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C5B28B]" />
              <span>Sync Scroll View</span>
            </button>
          )}
        </div>

        {/* Collapsible Unified Bottom Control Dock */}
        <div className="max-w-5xl mx-auto w-full flex flex-col items-center shrink-0 z-20">
          <button
            onClick={() => setHudCollapsed((c) => !c)}
            className="mb-1.5 flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono-tech text-[#B0B6C0] hover:text-white transition-colors"
            style={{
              background: 'rgba(15, 18, 25, 0.78)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
            }}
            aria-label={hudCollapsed ? 'Show 3D controls' : 'Hide 3D controls'}
          >
            {hudCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-[#C5B28B]" />
                <span>Show 3D Controls (H)</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-[#C5B28B]" />
                <span>Hide Controls (H)</span>
              </>
            )}
          </button>

          {!hudCollapsed && (
            <div
              className="w-full rounded-2xl p-2.5 flex flex-col gap-2"
              style={{
                background:
                  'linear-gradient(145deg, rgba(28, 33, 44, 0.82), rgba(14, 17, 24, 0.86))',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.20), 0 18px 46px rgba(0, 0, 0, 0.65)',
              }}
            >
              {/* Row 1: Camera Chapter Presets + Reference & Audio */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 overflow-x-auto flex-1 min-w-0">
                  {CHAPTERS.map((ch, idx) => {
                    const isActive = idx === activeIdx && !isFreeOrbit;
                    return (
                      <button
                        key={ch.id}
                        onClick={() => jumpToChapter(idx)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-sans-precision transition-all whitespace-nowrap shrink-0 focus:outline-none ${
                          isActive
                            ? 'bg-white/95 text-[#07080A] font-semibold shadow-sm'
                            : 'text-[#B8BEC8] hover:text-white hover:bg-white/10'
                        }`}
                      >
                        <span className="font-mono-tech mr-1.5 opacity-65">0{idx + 1}</span>
                        <span>{ch.badge}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Explode Slider + Lighting + Zoom + Reference */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {/* Axial Explode Control */}
                  <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-white/[0.06] border border-white/12">
                    <Layers className="w-3.5 h-3.5 text-[#C5B28B] shrink-0" />
                    <span className="text-[11px] font-mono-tech text-[#D1D5DB] whitespace-nowrap">
                      Explode
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={displayExplode}
                      onChange={(e) => setManualExplode(Number(e.target.value) / 100)}
                      aria-label="Explode 3D watch layers"
                      className="w-16 sm:w-20 accent-[#C5B28B] cursor-pointer"
                    />
                    <span className="text-[11px] font-mono-tech text-[#C5B28B] tabular-nums w-8 text-right">
                      {displayExplode}%
                    </span>
                  </div>

                  {/* Studio Lighting Cycle */}
                  <button
                    onClick={() => {
                      const next: Record<LightingMode, LightingMode> = {
                        studio: 'warm',
                        warm: 'nocturne',
                        nocturne: 'studio',
                      };
                      setLightingMode(next[lightingMode]);
                      horologyAudio.playCrownClick();
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-sans-precision text-[#E8ECF2] hover:text-[#C5B28B] bg-white/[0.06] border border-white/12 transition-colors whitespace-nowrap shrink-0"
                    title="Cycle studio lighting rig"
                  >
                    <Sun className="w-3.5 h-3.5 text-[#C5B28B]" />
                    <span className="capitalize">{lightingMode}</span>
                  </button>

                  {/* Zoom Controls */}
                  <div className="flex items-center rounded-xl bg-white/[0.06] border border-white/12 overflow-hidden">
                    <button
                      onClick={() => handleZoomStep('in')}
                      className="p-1.5 text-[#E8ECF2] hover:text-[#C5B28B] hover:bg-white/10 transition-colors"
                      aria-label="Zoom in 3D watch"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                    <div className="w-[1px] h-4 bg-white/15" />
                    <button
                      onClick={() => handleZoomStep('out')}
                      className="p-1.5 text-[#E8ECF2] hover:text-[#C5B28B] hover:bg-white/10 transition-colors"
                      aria-label="Zoom out 3D watch"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Studio Reference Sheet Modal */}
                  <button
                    onClick={() => {
                      setIsReferenceOpen(true);
                      horologyAudio.playCrownClick();
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-sans-precision text-[#E8ECF2] hover:text-[#C5B28B] bg-white/[0.06] border border-white/12 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#C5B28B]" />
                    <span className="hidden sm:inline">Macro Plate</span>
                  </button>

                  {/* Sound Toggle */}
                  <button
                    onClick={toggleSound}
                    title={isMuted ? 'Enable mechanical escapement tick' : 'Mute escapement tick'}
                    className="p-1.5 rounded-xl text-[#E8ECF2] hover:text-[#C5B28B] bg-white/[0.06] border border-white/12 transition-colors shrink-0"
                    aria-label="Toggle mechanical sound"
                  >
                    {isMuted ? (
                      <VolumeX className="w-3.5 h-3.5" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-[#C5B28B]" />
                    )}
                  </button>
                </div>
              </div>

              {/* Scroll Progress Bar */}
              <div className="relative w-full h-[2px] bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  style={{ scaleX: smoothProgress }}
                  className="absolute inset-0 bg-gradient-to-r from-[#C5B28B] via-[#F7F5F0] to-[#C5B28B] origin-left"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Liquid Glass Studio Macro Inspection Modal */}
      <AnimatePresence>
        {isReferenceOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-2xl"
            onClick={() => setIsReferenceOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 16 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative max-w-4xl w-full liquid-glass-elevated rounded-3xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <div>
                  <div className="text-[11px] font-mono-tech text-[#C5B28B]">
                    Studio Reference Plate · {currentChapter.badge}
                  </div>
                  <h3 className="font-serif-luxury text-xl text-[#F7F5F0]">
                    {currentChapter.subtitle}
                  </h3>
                </div>

                <button
                  onClick={() => setIsReferenceOpen(false)}
                  className="p-2 rounded-xl text-[#9CA3AF] hover:text-white hover:bg-white/10 transition-colors"
                  aria-label="Close inspection modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                <div className="relative aspect-square rounded-2xl overflow-hidden border border-white/15 bg-[#050608]">
                  <img
                    src={currentChapter.referenceImage}
                    alt={currentChapter.subtitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-mono-tech text-[#C5B28B] mb-3">
                      {currentChapter.loupeSpec}
                    </div>

                    <h4 className="font-serif-luxury text-2xl text-[#F7F5F0] mb-4">
                      Craftsmanship & Tolerances
                    </h4>

                    <div className="space-y-3 mb-6">
                      {currentChapter.features.map((feat, fIdx) => (
                        <div
                          key={fIdx}
                          className="flex items-start space-x-2.5 text-sm text-[#D1D5DB] leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#C5B28B] shrink-0 mt-1" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono-tech text-[#9CA3AF]">
                    <span className="flex items-center gap-1.5 text-[#C5B28B]">
                      <ShieldCheck className="w-4 h-4" /> ISO 22810 · 50M
                    </span>
                    <button
                      onClick={() => setIsReferenceOpen(false)}
                      className="liquid-glass-btn px-4 py-2 rounded-xl font-sans-precision font-semibold text-xs"
                    >
                      Return to 3D View
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
