import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { motion, useScroll, useSpring } from 'motion/react';
import { buildWatchModel, WatchAnimationHandles } from '../three/watchModel';
import { horologyAudio } from '../utils/audio';
import { Compass, Layers, Eye, Sparkles, Sliders, Box, RotateCcw } from 'lucide-react';

interface KeyframePoint {
  progress: number;
  camPos: [number, number, number];
  target: [number, number, number];
  explode: number;
  title: string;
  subtitle: string;
  tag: string;
  badge: string;
}

const TRAVERSE_KEYFRAMES: KeyframePoint[] = [
  {
    progress: 0.0,
    camPos: [2.8, 3.2, 3.8],
    target: [0, 0, 0],
    explode: 0.0,
    title: 'Chapter 01 — Kinetic Presence',
    subtitle: 'Grade 5 Titanium Architecture in Orbit',
    tag: '39.5mm Case Proportions',
    badge: 'Overview',
  },
  {
    progress: 0.25,
    camPos: [0, 3.9, 0.5],
    target: [0, 0, 0],
    explode: 0.0,
    title: 'Chapter 02 — Dial Micro-Horology',
    subtitle: 'Frosted Obsidian Face & Champagne Leaf Hands',
    tag: 'Faceted White Gold Batons',
    badge: 'Dial Zoom',
  },
  {
    progress: 0.5,
    camPos: [4.4, 0.25, 0.4],
    target: [0, 0, 0],
    explode: 0.0,
    title: 'Chapter 03 — 9.8mm Ultra-Slim Profile',
    subtitle: 'Stepped Bezel & Box-Domed Sapphire',
    tag: 'Hand-Lapped Mirror Chamfers',
    badge: 'Lateral Band',
  },
  {
    progress: 0.75,
    camPos: [0, -3.9, -0.6],
    target: [0, -0.15, 0],
    explode: 0.0,
    title: 'Chapter 04 — Calibre C-01 Exhibition Heart',
    subtitle: 'Oscillating Balance Wheel & Côtes de Genève',
    tag: '21,600 VPH Regulating Organ',
    badge: 'Movement Rear',
  },
  {
    progress: 1.0,
    camPos: [2.2, 2.6, 3.2],
    target: [0, 0, 0],
    explode: 0.85,
    title: 'Chapter 05 — Exploded Mechanical Anatomy',
    subtitle: 'Articulated Titanium Links & Calibre Deconstruction',
    tag: 'Full Z-Axis Disengagement',
    badge: '3D Exploded',
  },
];

export const ScrollToTraverse3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const animHandlesRef = useRef<WatchAnimationHandles | null>(null);

  const [activeKeyframeIdx, setActiveKeyframeIdx] = useState<number>(0);
  const [wireframeMode, setWireframeMode] = useState<boolean>(false);
  const [manualScrubActive, setManualScrubActive] = useState<boolean>(false);

  // Framer Motion useScroll hook bound to pinned container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    mass: 0.2,
  });

  // Camera interpolation refs
  const currentCamPos = useRef<THREE.Vector3>(new THREE.Vector3(2.8, 3.2, 3.8));
  const currentLookAt = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const currentExplodeVal = useRef<number>(0);

  // Three.js Scene Setup
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(2.8, 3.2, 3.8);

    // Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xF7F5F0, 0x111317, 1.4);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xFFFFFF, 2.6);
    keyLight.position.set(4, 8, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xE0E6ED, 2.2);
    rimLight.position.set(-6, -2, -5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xC5B28B, 1.0);
    fillLight.position.set(-3, 4, 3);
    scene.add(fillLight);

    // Build the procedural 3D CHRONOVA No. 01 with Titanium Bracelet
    const watchHandles = buildWatchModel(false);
    scene.add(watchHandles.rootGroup);
    animHandlesRef.current = watchHandles;

    // Contact Shadow Plane
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d')!;
    const grad = sCtx.createRadialGradient(128, 128, 20, 128, 128, 120);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.7)');
    grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.25)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 256, 256);

    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 7.0), shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -2.1;
    scene.add(shadowMesh);

    let animationFrameId = 0;
    const clock = new THREE.Clock();

    // Render loop driven by scroll progress
    const renderLoop = () => {
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();
      const s = now.getSeconds() + now.getMilliseconds() / 1000;

      watchHandles.updateTime(h, m, s, elapsed);

      // Interpolate camera along keyframes based on smoothProgress
      const progress = smoothProgress.get();

      // Find segment
      let p1 = TRAVERSE_KEYFRAMES[0];
      let p2 = TRAVERSE_KEYFRAMES[TRAVERSE_KEYFRAMES.length - 1];
      let segProgress = 0;

      for (let i = 0; i < TRAVERSE_KEYFRAMES.length - 1; i++) {
        if (progress >= TRAVERSE_KEYFRAMES[i].progress && progress <= TRAVERSE_KEYFRAMES[i + 1].progress) {
          p1 = TRAVERSE_KEYFRAMES[i];
          p2 = TRAVERSE_KEYFRAMES[i + 1];
          const span = p2.progress - p1.progress;
          segProgress = span > 0 ? (progress - p1.progress) / span : 0;
          break;
        }
      }

      // Smooth cosine easing on segment
      const easeSeg = 0.5 - 0.5 * Math.cos(segProgress * Math.PI);

      const targetCamX = THREE.MathUtils.lerp(p1.camPos[0], p2.camPos[0], easeSeg);
      const targetCamY = THREE.MathUtils.lerp(p1.camPos[1], p2.camPos[1], easeSeg);
      const targetCamZ = THREE.MathUtils.lerp(p1.camPos[2], p2.camPos[2], easeSeg);

      const targetLookX = THREE.MathUtils.lerp(p1.target[0], p2.target[0], easeSeg);
      const targetLookY = THREE.MathUtils.lerp(p1.target[1], p2.target[1], easeSeg);
      const targetLookZ = THREE.MathUtils.lerp(p1.target[2], p2.target[2], easeSeg);

      const targetExplode = THREE.MathUtils.lerp(p1.explode, p2.explode, easeSeg);

      // Damp current camera
      currentCamPos.current.x = THREE.MathUtils.damp(currentCamPos.current.x, targetCamX, 6, delta);
      currentCamPos.current.y = THREE.MathUtils.damp(currentCamPos.current.y, targetCamY, 6, delta);
      currentCamPos.current.z = THREE.MathUtils.damp(currentCamPos.current.z, targetCamZ, 6, delta);

      currentLookAt.current.x = THREE.MathUtils.damp(currentLookAt.current.x, targetLookX, 6, delta);
      currentLookAt.current.y = THREE.MathUtils.damp(currentLookAt.current.y, targetLookY, 6, delta);
      currentLookAt.current.z = THREE.MathUtils.damp(currentLookAt.current.z, targetLookZ, 6, delta);

      currentExplodeVal.current = THREE.MathUtils.damp(currentExplodeVal.current, targetExplode, 8, delta);

      camera.position.copy(currentCamPos.current);
      camera.lookAt(currentLookAt.current);

      watchHandles.setExplode(currentExplodeVal.current);

      // Gentle floating rotation
      watchHandles.rootGroup.rotation.y = Math.sin(elapsed * 0.4) * 0.12;

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update active keyframe index on scroll
  useEffect(() => {
    return smoothProgress.on('change', (latest) => {
      const idx = Math.min(
        TRAVERSE_KEYFRAMES.length - 1,
        Math.max(0, Math.floor(latest * TRAVERSE_KEYFRAMES.length))
      );
      if (idx !== activeKeyframeIdx) {
        setActiveKeyframeIdx(idx);
        horologyAudio.playCrownClick();
      }
    });
  }, [smoothProgress, activeKeyframeIdx]);

  const currentKf = TRAVERSE_KEYFRAMES[activeKeyframeIdx];

  const jumpToTraversePoint = (idx: number) => {
    if (!containerRef.current) return;
    const top = containerRef.current.offsetTop;
    const totalHeight = containerRef.current.offsetHeight - window.innerHeight;
    const target = top + TRAVERSE_KEYFRAMES[idx].progress * totalHeight;
    window.scrollTo({ top: target, behavior: 'smooth' });
    horologyAudio.playCrownClick();
  };

  return (
    <section
      id="traverse"
      ref={containerRef}
      className="relative bg-[#07080A] text-[#F7F5F0] h-[400vh] border-t border-[#F7F5F0]/8"
    >
      {/* Sticky Pinned 3D Viewport */}
      <div className="sticky top-0 h-screen w-full flex flex-col justify-between py-10 px-6 md:px-12 overflow-hidden z-20">
        {/* Top Header Bar */}
        <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#F7F5F0]/10 pb-4 gap-4 z-20">
          <div>
            <div className="flex items-center space-x-2 text-[10px] font-mono-tech uppercase tracking-[0.3em] text-[#C5B28B] mb-1">
              <Compass className="w-3.5 h-3.5" />
              <span>Scroll to Traverse • 3D Cinematic Flight</span>
            </div>
            <h2 className="font-serif-luxury text-2xl sm:text-3xl md:text-4xl font-light tracking-[0.08em] text-[#F7F5F0]">
              TRAVERSE CHRONOVA No. 01
            </h2>
          </div>

          <div className="flex items-center space-x-3 text-xs font-mono-tech text-[#8E9297]">
            <span className="text-[#C5B28B] uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-3 h-3" /> Scroll to Drive 3D Camera
            </span>
            <span>•</span>
            <span className="text-[#F7F5F0]">0{activeKeyframeIdx + 1} / 05</span>
          </div>
        </div>

        {/* Central 3D Canvas Stage */}
        <div className="relative w-full max-w-6xl mx-auto h-[58vh] md:h-[62vh] my-auto flex items-center justify-center z-10">
          {/* WebGL Canvas Mount */}
          <div
            ref={canvasMountRef}
            className="w-full h-full cursor-grab active:cursor-grabbing select-none"
            aria-label="3D Scroll to Traverse Canvas of CHRONOVA No. 01"
          />

          {/* Floating Live Keyframe Overlay (Left) */}
          <div className="absolute top-4 left-4 max-w-xs bg-[#0B0C0E]/85 backdrop-blur-md p-4 rounded-lg border border-[#F7F5F0]/12 shadow-2xl pointer-events-none">
            <div className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#C5B28B] mb-1">
              {currentKf.badge}
            </div>
            <h3 className="font-serif-luxury text-xl text-[#F7F5F0] font-light mb-1">
              {currentKf.subtitle}
            </h3>
            <div className="text-xs font-mono-tech text-[#8E9297]">
              {currentKf.tag}
            </div>
          </div>

          {/* Floating Titanium Bracelet Spec (Right) */}
          <div className="absolute bottom-4 right-4 bg-[#0B0C0E]/85 backdrop-blur-md px-3.5 py-2 rounded-lg border border-[#F7F5F0]/12 shadow-2xl text-right pointer-events-none">
            <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#C5B28B]">
              Integrated Bracelet
            </div>
            <div className="text-xs font-sans-precision text-[#F7F5F0] font-medium">
              Grade 5 Titanium H-Link Architecture
            </div>
            <div className="text-[10px] font-mono-tech text-[#8E9297]">
              No Leather • 100% Aerospace Alloy
            </div>
          </div>
        </div>

        {/* Bottom Traverse Trajectory Checkpoints */}
        <div className="max-w-7xl mx-auto w-full z-20 pt-4">
          <div className="grid grid-cols-5 gap-2 mb-3">
            {TRAVERSE_KEYFRAMES.map((kf, idx) => {
              const isActive = idx === activeKeyframeIdx;
              return (
                <button
                  key={kf.badge}
                  onClick={() => jumpToTraversePoint(idx)}
                  className={`p-2.5 rounded border text-left transition-all focus:outline-none ${
                    isActive
                      ? 'border-[#C5B28B] bg-[#C5B28B]/15 text-[#F7F5F0]'
                      : 'border-[#F7F5F0]/10 bg-[#0E1013]/60 text-[#8E9297] hover:border-[#F7F5F0]/25'
                  }`}
                >
                  <div className="text-[9px] font-mono-tech text-[#C5B28B] mb-0.5">
                    0{idx + 1}
                  </div>
                  <div className="text-xs font-sans-precision font-medium truncate">
                    {kf.badge}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Scrub Bar */}
          <div className="relative w-full h-[2px] bg-[#F7F5F0]/10 rounded-full overflow-hidden">
            <motion.div
              style={{ scaleX: smoothProgress }}
              className="absolute top-0 left-0 bottom-0 w-full bg-gradient-to-r from-[#C5B28B] via-[#E2DDD2] to-[#FAF8F5] origin-left"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
