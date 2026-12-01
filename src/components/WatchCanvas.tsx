import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildWatchModel, WatchAnimationHandles } from '../three/watchModel';
import { horologyAudio } from '../utils/audio';

export type CameraPreset = 'dial' | 'silhouette' | 'movement' | 'profile' | 'wrist';
export type LightingPreset = 'studio' | 'nocturne' | 'warm';

interface WatchCanvasProps {
  preset?: CameraPreset;
  explodeFactor?: number;
  interactive?: boolean;
  lighting?: LightingPreset;
  className?: string;
  onPresetChange?: (preset: CameraPreset) => void;
  showContactShadow?: boolean;
  slowRotation?: boolean;
}

const PRESET_CONFIGS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  dial: { pos: [0, 4.6, 0.4], target: [0, 0, 0] },
  silhouette: { pos: [-3.6, 1.0, 3.8], target: [0, -0.1, 0] },
  movement: { pos: [0, -4.5, -0.6], target: [0, -0.2, 0] },
  profile: { pos: [4.6, 0.35, 0.6], target: [0, 0, 0] },
  wrist: { pos: [2.6, 3.1, 3.2], target: [0, 0, 0] },
};

export const WatchCanvas: React.FC<WatchCanvasProps> = ({
  preset = 'dial',
  explodeFactor = 0,
  interactive = true,
  lighting = 'studio',
  className = '',
  showContactShadow = true,
  slowRotation = false,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const animHandlesRef = useRef<WatchAnimationHandles | null>(null);

  // Mutable animation state refs
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const targetCamPos = useRef<THREE.Vector3>(new THREE.Vector3(...PRESET_CONFIGS[preset].pos));
  const currentCamPos = useRef<THREE.Vector3>(new THREE.Vector3(...PRESET_CONFIGS[preset].pos));
  const targetLookAt = useRef<THREE.Vector3>(new THREE.Vector3(...PRESET_CONFIGS[preset].target));
  const currentLookAt = useRef<THREE.Vector3>(new THREE.Vector3(...PRESET_CONFIGS[preset].target));

  const targetExplode = useRef<number>(explodeFactor);
  const currentExplode = useRef<number>(explodeFactor);

  // Lighting refs
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);

  // Interaction dragging
  const isDragging = useRef<boolean>(false);
  const prevMousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const orbitEuler = useRef<THREE.Euler>(new THREE.Euler(0, 0, 0, 'YXZ'));
  const userInteractionActive = useRef<boolean>(false);

  // Audio tick timing
  const lastSecondRef = useRef<number>(-1);

  // Update target explode when prop changes
  useEffect(() => {
    targetExplode.current = explodeFactor;
  }, [explodeFactor]);

  // Update camera preset target when prop changes
  useEffect(() => {
    if (PRESET_CONFIGS[preset]) {
      const target = PRESET_CONFIGS[preset];
      targetCamPos.current.set(...target.pos);
      targetLookAt.current.set(...target.target);
      userInteractionActive.current = false;
      orbitEuler.current.set(0, 0, 0);
    }
  }, [preset]);

  // Update lighting preset
  useEffect(() => {
    if (!keyLightRef.current || !rimLightRef.current || !hemiLightRef.current) return;

    if (lighting === 'studio') {
      keyLightRef.current.color.setHex(0xFFFFFF);
      keyLightRef.current.intensity = 2.4;
      rimLightRef.current.color.setHex(0xE0E6ED);
      rimLightRef.current.intensity = 1.8;
      hemiLightRef.current.intensity = 1.2;
    } else if (lighting === 'nocturne') {
      keyLightRef.current.color.setHex(0xD4AF37);
      keyLightRef.current.intensity = 1.2;
      rimLightRef.current.color.setHex(0x6080B0);
      rimLightRef.current.intensity = 3.0;
      hemiLightRef.current.intensity = 0.4;
    } else if (lighting === 'warm') {
      keyLightRef.current.color.setHex(0xFCEFD6);
      keyLightRef.current.intensity = 2.8;
      rimLightRef.current.color.setHex(0xD4AF37);
      rimLightRef.current.intensity = 1.6;
      hemiLightRef.current.intensity = 1.0;
    }
  }, [lighting]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL as per skill instructions
    const isSoftwareGl = (() => {
      try {
        const testCanvas = document.createElement('canvas');
        const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    // Initialize WebGLRenderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // Create Scene
    const scene = new THREE.Scene();

    // Studio Environment Reflection via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Camera
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(...PRESET_CONFIGS[preset].pos);
    cameraRef.current = camera;
    currentCamPos.current.set(...PRESET_CONFIGS[preset].pos);
    currentLookAt.current.set(...PRESET_CONFIGS[preset].target);

    // Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xF7F5F0, 0x15171B, 1.2);
    scene.add(hemiLight);
    hemiLightRef.current = hemiLight;

    const keyLight = new THREE.DirectionalLight(0xFFFFFF, 2.4);
    keyLight.position.set(4, 8, 5);
    keyLight.castShadow = !isSoftwareGl;
    if (keyLight.shadow) {
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 25;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
    }
    scene.add(keyLight);
    keyLightRef.current = keyLight;

    const rimLight = new THREE.DirectionalLight(0xE0E6ED, 1.8);
    rimLight.position.set(-6, -2, -5);
    scene.add(rimLight);
    rimLightRef.current = rimLight;

    const fillLight = new THREE.DirectionalLight(0xC5B28B, 0.8);
    fillLight.position.set(-4, 5, 3);
    scene.add(fillLight);

    // Contact shadow plane beneath watch
    if (showContactShadow) {
      const shadowCanvas = document.createElement('canvas');
      shadowCanvas.width = 256;
      shadowCanvas.height = 256;
      const sCtx = shadowCanvas.getContext('2d')!;
      const grad = sCtx.createRadialGradient(128, 128, 20, 128, 128, 120);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
      grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.25)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);

      const shadowTex = new THREE.CanvasTexture(shadowCanvas);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
      });
      const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 6.5), shadowMat);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.y = -2.1;
      scene.add(shadowMesh);
    }

    // Build the procedural CHRONOVA No. 01 watch model
    const watchHandles = buildWatchModel(isSoftwareGl);
    scene.add(watchHandles.rootGroup);
    animHandlesRef.current = watchHandles;

    // Compile scene before rendering (warm shaders)
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animation Loop
    let animationFrameId = 0;
    let clock = new THREE.Clock();

    const renderLoop = () => {
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Mechanical Clock time progression (live local time)
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();
      const s = now.getSeconds() + now.getMilliseconds() / 1000;

      watchHandles.updateTime(h, m, s, elapsed);

      // Acoustic tick sound when second advances
      const curSec = Math.floor(s);
      if (curSec !== lastSecondRef.current) {
        lastSecondRef.current = curSec;
        horologyAudio.playTick(curSec % 2 === 0 ? 1.0 : 0.94);
      }

      // Smooth Explode damping
      currentExplode.current = THREE.MathUtils.damp(
        currentExplode.current,
        targetExplode.current,
        8,
        delta
      );
      watchHandles.setExplode(currentExplode.current);

      // Camera Damping
      if (!userInteractionActive.current) {
        currentCamPos.current.x = THREE.MathUtils.damp(currentCamPos.current.x, targetCamPos.current.x, 5, delta);
        currentCamPos.current.y = THREE.MathUtils.damp(currentCamPos.current.y, targetCamPos.current.y, 5, delta);
        currentCamPos.current.z = THREE.MathUtils.damp(currentCamPos.current.z, targetCamPos.current.z, 5, delta);

        currentLookAt.current.x = THREE.MathUtils.damp(currentLookAt.current.x, targetLookAt.current.x, 5, delta);
        currentLookAt.current.y = THREE.MathUtils.damp(currentLookAt.current.y, targetLookAt.current.y, 5, delta);
        currentLookAt.current.z = THREE.MathUtils.damp(currentLookAt.current.z, targetLookAt.current.z, 5, delta);

        camera.position.copy(currentCamPos.current);
        camera.lookAt(currentLookAt.current);
      }

      // Slow majestic rotation if requested (when idle and not dragging)
      if (slowRotation && !isDragging.current && !userInteractionActive.current) {
        watchHandles.rootGroup.rotation.y += delta * 0.12;
      }

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // User Interactive Mouse / Touch Orbit Controls
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (!interactive) return;
      isDragging.current = true;
      userInteractionActive.current = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      prevMousePos.current = { x: clientX, y: clientY };
    };

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!interactive || !isDragging.current || !animHandlesRef.current) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      const deltaX = clientX - prevMousePos.current.x;
      const deltaY = clientY - prevMousePos.current.y;
      prevMousePos.current = { x: clientX, y: clientY };

      // Rotate root watch group smoothly
      animHandlesRef.current.rootGroup.rotation.y += deltaX * 0.008;
      animHandlesRef.current.rootGroup.rotation.x += deltaY * 0.008;
      // Clamp vertical tilt to avoid flipping
      animHandlesRef.current.rootGroup.rotation.x = Math.max(
        -Math.PI / 2.2,
        Math.min(Math.PI / 2.2, animHandlesRef.current.rootGroup.rotation.x)
      );
    };

    const handlePointerUp = () => {
      isDragging.current = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);

    dom.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('touchend', handlePointerUp);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);

      dom.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);

      dom.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);

      watchHandles.dispose();
      renderer.dispose();
      if (container.contains(dom)) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={`relative w-full h-full cursor-grab active:cursor-grabbing select-none ${className}`}
      aria-label="Interactive 3D Horological Viewport of CHRONOVA No. 01"
    />
  );
};
