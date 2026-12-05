import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { useScroll, useSpring } from 'motion/react';
import { Compass, Layers, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { buildWatchModel, WatchAnimationHandles } from '../three/watchModel';
import { watchImages } from '../assets/images';

interface CameraWaypoint {
  t: number;
  pos: [number, number, number];
  lookAt: [number, number, number];
}

// Smooth continuous camera waypoints matching Hero flagship -> Dial -> Crown Profile -> Calibre C-01
const SCROLL_WAYPOINTS: CameraWaypoint[] = [
  { t: 0.0, pos: [1.55, 5.15, 5.10], lookAt: [0, -0.08, 0.05] },
  { t: 0.35, pos: [0.35, 4.85, 2.50], lookAt: [0, 0.22, 0.22] },
  { t: 0.68, pos: [5.35, 1.35, 2.30], lookAt: [1.10, 0.10, 0] },
  { t: 1.0, pos: [0.45, -5.25, -2.55], lookAt: [0, 0.05, -0.05] },
];

/**
 * Procedural Studio Softbox HDR Scene for authentic metallic & sapphire photography reflections
 */
function createStudioEnvironmentScene(): THREE.Scene {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x020304);

  // Large curved-feel hero softbox upper-left (matches top-left softbox in hero photograph)
  const heroSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(8.2, 8.2, 8.5), side: THREE.DoubleSide })
  );
  heroSoftbox.position.set(-7.2, 5.4, 4.6);
  heroSoftbox.lookAt(0, 0, 0);
  envScene.add(heroSoftbox);

  // Overhead high-contrast studio strip (produces crisp curved highlight across bezel & sapphire edge)
  const topStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 4.5),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(5.8, 5.9, 6.2), side: THREE.DoubleSide })
  );
  topStrip.position.set(0.5, 8.2, 3.2);
  topStrip.lookAt(0, 0, 0);
  envScene.add(topStrip);

  // Right cool-silver rim kicker strip (carves crown flutes & right lug chamfer)
  const rightRim = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 8.5),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(5.0, 5.3, 5.9), side: THREE.DoubleSide })
  );
  rightRim.position.set(7.8, 2.5, 2.2);
  rightRim.lookAt(0, 0, 0);
  envScene.add(rightRim);

  // Warm gold accent bounce strip (warms champagne leaf hands & brass movement wheels)
  const warmBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(6.5, 4.2),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.2, 1.6), side: THREE.DoubleSide })
  );
  warmBounce.position.set(3.2, 5.2, -5.2);
  warmBounce.lookAt(0, 0, 0);
  envScene.add(warmBounce);

  // Lower exhibition bounce for Calibre C-01 Bridges
  const lowerBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(7.5, 7.5),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 3.7, 4.0), side: THREE.DoubleSide })
  );
  lowerBounce.position.set(1.5, -7.8, -2.5);
  lowerBounce.lookAt(0, 0, 0);
  envScene.add(lowerBounce);

  return envScene;
}

// Reusable scratch vectors (zero per-frame allocations)
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _aPos = new THREE.Vector3();
const _bPos = new THREE.Vector3();
const _aLook = new THREE.Vector3();
const _bLook = new THREE.Vector3();
const _zoomVec = new THREE.Vector3();

function sampleWaypoints(progress: number, outPos: THREE.Vector3, outLook: THREE.Vector3) {
  const p = Math.max(0, Math.min(1, progress));
  for (let i = 0; i < SCROLL_WAYPOINTS.length - 1; i++) {
    const curr = SCROLL_WAYPOINTS[i];
    const next = SCROLL_WAYPOINTS[i + 1];
    if (p >= curr.t && p <= next.t) {
      const span = next.t - curr.t || 1;
      const localT = (p - curr.t) / span;
      const smoothT = localT * localT * (3 - 2 * localT);
      _aPos.set(...curr.pos);
      _bPos.set(...next.pos);
      outPos.lerpVectors(_aPos, _bPos, smoothT);

      _aLook.set(...curr.lookAt);
      _bLook.set(...next.lookAt);
      outLook.lerpVectors(_aLook, _bLook, smoothT);
      return;
    }
  }
  const last = SCROLL_WAYPOINTS[SCROLL_WAYPOINTS.length - 1];
  outPos.set(...last.pos);
  outLook.set(...last.lookAt);
}

export const ScrollToTraverse3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);

  const [explodePercent, setExplodePercent] = useState<number>(0);
  const explodeRef = useRef<number>(0);
  explodeRef.current = explodePercent / 100;

  const [isSpacedOut, setIsSpacedOut] = useState<boolean>(false);
  const spacedRef = useRef<number>(0);
  spacedRef.current = isSpacedOut ? 1 : 0;

  const [webglFallback, setWebglFallback] = useState<boolean>(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const scrollTargetRef = useRef<number>(0);
  const userOrbitingRef = useRef<boolean>(false);
  const explodeAutoCamRef = useRef<boolean>(false);

  // Scroll progress tracking bound to outer container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    mass: 0.22,
  });

  useEffect(() => {
    return smoothProgress.on('change', (latest) => {
      if (window.innerWidth >= 1024 && Math.abs(latest - scrollTargetRef.current) > 0.008) {
        userOrbitingRef.current = false;
      }
      scrollTargetRef.current = latest;
    });
  }, [smoothProgress]);

  // Initialize Real-Time Three.js Watch Scene ONCE
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    const height = container.clientHeight || 520;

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

    const targetPixelRatio = isSoftwareGl
      ? 1
      : Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
    renderer.setSize(width, height);
    renderer.setPixelRatio(targetPixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.26;
    renderer.shadowMap.enabled = false;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();

    // Photographic Softbox Studio HDR Environment Map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const studioEnvScene = createStudioEnvironmentScene();
    const envRT = pmremGenerator.fromScene(studioEnvScene, 0.02);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();
    studioEnvScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry.dispose();
        const m = (obj as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((mat) => mat.dispose());
        else m.dispose();
      }
    });

    // Telephoto 85mm-equivalent macro FOV (26° on landscape; widens gracefully on portrait phones so watch never clips)
    const getResponsiveFov = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      if (aspect >= 1) return 26;
      const halfBaseRad = THREE.MathUtils.degToRad(26 / 2);
      const portraitFov = THREE.MathUtils.radToDeg(
        2 * Math.atan(Math.tan(halfBaseRad) / Math.max(aspect, 0.56))
      );
      return Math.min(42, portraitFov);
    };

    const camera = new THREE.PerspectiveCamera(getResponsiveFov(width, height), width / height, 0.1, 60);
    camera.position.set(...SCROLL_WAYPOINTS[0].pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl && !prefersReducedMotion;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false; // Zoom via dedicated +/- buttons so vertical page scrolling stays smooth
    controls.minDistance = 3.2;
    controls.maxDistance = 16.5;
    controls.minPolarAngle = 0.05;
    controls.maxPolarAngle = Math.PI - 0.05;
    controls.target.set(...SCROLL_WAYPOINTS[0].lookAt);
    controls.update();
    controlsRef.current = controls;

    // Prevent OrbitControls from calling setPointerCapture / preventDefault on touch pointers
    // so vertical single-finger swipes over the canvas scroll the page natively.
    renderer.domElement.style.touchAction = 'pan-y';

    const onTouchPointerDownCapture = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        e.stopPropagation();
      }
    };
    renderer.domElement.addEventListener('pointerdown', onTouchPointerDownCapture, { capture: true });

    let touchStartX = 0;
    let touchStartY = 0;
    let touchAxisLocked: 'x' | 'y' | null = null;
    const _touchOffset = new THREE.Vector3();
    const _touchSpherical = new THREE.Spherical();

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchAxisLocked = null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;

      if (!touchAxisLocked && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
        touchAxisLocked = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
      }

      if (touchAxisLocked === 'x') {
        userOrbitingRef.current = true;
        const sensitivity = (2 * Math.PI) / Math.max(container.clientWidth || 320, 260);
        _touchOffset.copy(camera.position).sub(controls.target);
        _touchSpherical.setFromVector3(_touchOffset);
        _touchSpherical.theta -= dx * sensitivity * 1.15;
        _touchOffset.setFromSpherical(_touchSpherical);
        camera.position.copy(controls.target).add(_touchOffset);
        controls.update();
      }

      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };

    renderer.domElement.addEventListener('touchstart', onTouchStart, { passive: true });
    renderer.domElement.addEventListener('touchmove', onTouchMove, { passive: true });

    controls.addEventListener('start', () => {
      userOrbitingRef.current = true;
    });

    // Balanced Studio Three-Point + Softbox Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xF6F8FC, 0x101318, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xFFFDF8, 2.3);
    keyLight.position.set(-4.2, 7.2, 4.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xDCE7F8, 1.9);
    rimLight.position.set(5.5, 2.4, -3.5);
    scene.add(rimLight);

    const rearFillLight = new THREE.DirectionalLight(0xF3EAD6, 1.75);
    rearFillLight.position.set(1.2, -6.5, -2.5);
    scene.add(rearFillLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topSoftbox = new THREE.RectAreaLight(0xFFFFFF, 4.0, 6.2, 2.8);
      topSoftbox.position.set(-1.5, 5.8, 2.5);
      topSoftbox.lookAt(0, 0, 0);
      scene.add(topSoftbox);

      const crownSoftbox = new THREE.RectAreaLight(0xFFF9EE, 3.0, 2.4, 4.5);
      crownSoftbox.position.set(5.0, 1.5, 1.8);
      crownSoftbox.lookAt(1.8, 0, 0);
      scene.add(crownSoftbox);
    }

    // Soft radial contact shadow on dark slate plinth
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d')!;
    const sGrad = sCtx.createRadialGradient(128, 128, 18, 128, 128, 122);
    sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    sGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
    sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);

    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });
    const shadowGeom = new THREE.PlaneGeometry(7.2, 7.2);
    const shadowPlane = new THREE.Mesh(shadowGeom, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -1.50, -0.35);
    scene.add(shadowPlane);

    // Build Photorealistic Procedural Watch Model matching Hero Photo
    const maxAniso = isSoftwareGl ? 2 : Math.min(renderer.capabilities.getMaxAnisotropy(), 16);
    const watchHandles: WatchAnimationHandles = buildWatchModel(isSoftwareGl, maxAniso);
    scene.add(watchHandles.rootGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let currentExplode = 0;
    let currentSpaced = 0;
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let isSectionNearViewport = true;
    let isPageVisible = document.visibilityState !== 'hidden';
    let isLoopRunning = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed || !isSectionNearViewport || !isPageVisible) {
          if (sync) gl.deleteSync(sync);
          isLoopRunning = false;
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

    // Anchor hands at classic hero watchmaking time (10:08:35) + continuous real-time motion
    const tick = () => {
      if (disposed || !isSectionNearViewport || !isPageVisible) {
        isLoopRunning = false;
        return;
      }

      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      const totalSeconds = 35 + elapsed;
      const mins = 8 + totalSeconds / 60;
      const hrs = 10 + mins / 60;
      watchHandles.updateTime(hrs, mins % 60, totalSeconds % 60, elapsed);

      const dampRate = prefersReducedMotion ? 40 : 5.2;

      // Smooth mechanical damping between assembled, exploded, and spaced-out states
      currentExplode = THREE.MathUtils.damp(currentExplode, explodeRef.current, dampRate, delta);
      currentSpaced = THREE.MathUtils.damp(currentSpaced, spacedRef.current, dampRate, delta);
      watchHandles.setExplode(currentExplode, currentSpaced);

      // Smooth camera glide: isometric 3/4 view (or wide architectural view in Spaced-Out mode)
      if (!userOrbitingRef.current) {
        if (explodeAutoCamRef.current && explodeRef.current > 0.1) {
          if (spacedRef.current > 0.5) {
            _camGoal.set(9.2, 2.55, 8.8);
            _lookGoal.set(0, 0.28, 0);
          } else {
            _camGoal.set(5.55, 2.55, 5.15);
            _lookGoal.set(0, 0.12, 0);
          }
        } else {
          sampleWaypoints(scrollTargetRef.current, _camGoal, _lookGoal);
        }
        const lambda = prefersReducedMotion ? 40 : isSoftwareGl ? 10 : 5.0;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, lambda, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, lambda, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, lambda, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _lookGoal.x, lambda, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _lookGoal.y, lambda, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _lookGoal.z, lambda, delta);
      }

      // Fade dark slate stone plinth seamlessly when orbiting beneath for Calibre C-01 or exploding
      const camAboveFactor = THREE.MathUtils.smoothstep(camera.position.y, -0.35, 0.75);
      const explodeFade = 1 - THREE.MathUtils.smoothstep(currentExplode, 0.04, 0.28);
      const plinthAlpha = camAboveFactor * explodeFade;
      watchHandles.setPlinthOpacity(plinthAlpha);
      shadowMat.opacity = 0.8 * plinthAlpha;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const syncLoopState = () => {
      if (disposed) return;
      if (isSectionNearViewport && isPageVisible) {
        if (!isLoopRunning) {
          isLoopRunning = true;
          clock.getDelta();
          if (isSoftwareGl) {
            renderer.render(scene, camera);
            afterDraw(tick);
          } else {
            frameId = requestAnimationFrame(tick);
          }
        }
      } else {
        isLoopRunning = false;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
      }
    };

    const viewportObserver = new IntersectionObserver(
      (entries) => {
        isSectionNearViewport = entries[0]?.isIntersecting ?? true;
        syncLoopState();
      },
      { rootMargin: '300px 0px' }
    );
    viewportObserver.observe(containerRef.current || container);

    const handleVisibilityChange = () => {
      isPageVisible = document.visibilityState !== 'hidden';
      syncLoopState();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    syncLoopState();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 480;
      const ratio = isSoftwareGl
        ? 1
        : Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
      renderer.setPixelRatio(ratio);
      camera.fov = getResponsiveFov(w, h);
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
      viewportObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onTouchPointerDownCapture, { capture: true });
      renderer.domElement.removeEventListener('touchstart', onTouchStart);
      renderer.domElement.removeEventListener('touchmove', onTouchMove);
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

  const orbitCameraBy = (deltaAzimuth: number, deltaPolar: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    userOrbitingRef.current = true;

    _zoomVec.copy(cam.position).sub(ctrl.target);
    const spherical = new THREE.Spherical().setFromVector3(_zoomVec);
    spherical.theta += deltaAzimuth;
    spherical.phi = THREE.MathUtils.clamp(spherical.phi + deltaPolar, ctrl.minPolarAngle, ctrl.maxPolarAngle);
    _zoomVec.setFromSpherical(spherical);
    cam.position.copy(ctrl.target).add(_zoomVec);
    ctrl.update();
  };

  const resetCameraToView = () => {
    userOrbitingRef.current = false;
    explodeAutoCamRef.current = explodePercent > 0;
    setLiveAnnouncement('Returned camera to default showcase angle.');
  };

  const handleCanvasKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        orbitCameraBy(-0.22, 0);
        setLiveAnnouncement('Rotated watch left.');
        break;
      case 'ArrowRight':
        e.preventDefault();
        orbitCameraBy(0.22, 0);
        setLiveAnnouncement('Rotated watch right.');
        break;
      case 'ArrowUp':
        e.preventDefault();
        orbitCameraBy(0, -0.18);
        setLiveAnnouncement('Tilted camera upward toward dial.');
        break;
      case 'ArrowDown':
        e.preventDefault();
        orbitCameraBy(0, 0.18);
        setLiveAnnouncement('Tilted camera downward toward Calibre C-01 caseback.');
        break;
      case '+':
      case '=':
        e.preventDefault();
        handleZoomStep('in');
        break;
      case '-':
      case '_':
        e.preventDefault();
        handleZoomStep('out');
        break;
      case '0':
      case 'Home':
        e.preventDefault();
        resetCameraToView();
        break;
      default:
        break;
    }
  };

  const handleToggleExplodedView = () => {
    const nextPercent = explodePercent > 15 ? 0 : 100;
    userOrbitingRef.current = false;
    explodeAutoCamRef.current = nextPercent > 0;
    if (nextPercent === 0) {
      setIsSpacedOut(false);
    }
    setExplodePercent(nextPercent);
    setLiveAnnouncement(
      nextPercent > 0
        ? 'Exploded View enabled at 100 percent separation.'
        : 'Exploded View collapsed to assembled watch.'
    );
  };

  const handleToggleSpacedOut = () => {
    const next = !isSpacedOut;
    userOrbitingRef.current = false;
    explodeAutoCamRef.current = next || explodePercent > 0;
    if (next && explodePercent < 85) {
      setExplodePercent(100);
    }
    setIsSpacedOut(next);
    setLiveAnnouncement(
      next
        ? 'Spaced-Out View enabled with wide component separation.'
        : 'Spaced-Out View disabled.'
    );
  };

  const handleSliderExplode = (val: number) => {
    if (val > 10 && explodePercent <= 10 && !userOrbitingRef.current) {
      explodeAutoCamRef.current = true;
    } else if (val === 0) {
      explodeAutoCamRef.current = false;
      setIsSpacedOut(false);
    }
    setExplodePercent(val);
  };

  const handleZoomStep = (direction: 'in' | 'out') => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    userOrbitingRef.current = true;

    _zoomVec.copy(cam.position).sub(ctrl.target);
    const dist = _zoomVec.length();
    const factor = direction === 'in' ? 0.82 : 1.22;
    const nextDist = THREE.MathUtils.clamp(dist * factor, ctrl.minDistance, ctrl.maxDistance);
    _zoomVec.setLength(nextDist);
    cam.position.copy(ctrl.target).add(_zoomVec);
    ctrl.update();
    setLiveAnnouncement(direction === 'in' ? 'Zoomed in on timepiece.' : 'Zoomed out from timepiece.');
  };

  const isExploded = explodePercent > 0;

  return (
    <section
      id="traverse"
      ref={containerRef}
      aria-labelledby="traverse-heading"
      className="relative text-[#F7F5F0] py-14 sm:py-16 lg:py-0 lg:h-[225vh] border-t border-white/10"
    >
      {/* Normal-flow section on mobile/tablet so scrolling is instant; sticky showcase stage on desktop */}
      <div className="lg:sticky lg:top-0 lg:min-h-screen w-full flex flex-col justify-between lg:pt-24 lg:pb-8 px-6 sm:px-8 md:px-12 gap-5 lg:gap-4 z-20">
        {/* Clean Minimal Editorial Title Header */}
        <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row sm:items-end justify-between border-b border-white/10 pb-3 sm:pb-4 gap-2 shrink-0">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono-tech text-[#C5B28B] mb-1">
              <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Real-Time 3D Horology</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-[#B5BBC5]">Drag horizontally or use arrow keys</span>
            </div>
            <h2
              id="traverse-heading"
              className="font-serif-luxury text-2xl sm:text-3xl md:text-4xl font-normal tracking-[0.03em] text-[#F7F5F0] leading-tight"
            >
              Chronova No. 01 · Interactive 3D
            </h2>
          </div>

          <p className="text-xs font-sans-precision text-[#A8AFB9] sm:text-right">
            Swipe vertically or around frame to scroll
          </p>
        </div>

        {/* Bounded Interactive 3D Stage Frame with Generous Outer Scroll Gutters on Mobile */}
        <div className="relative w-[88%] sm:w-[92%] lg:w-full max-w-5xl mx-auto h-[235px] sm:h-[320px] lg:h-auto lg:flex-1 lg:min-h-[300px] lg:max-h-[56vh] flex items-center justify-center">
          <div
            ref={canvasMountRef}
            tabIndex={0}
            role="application"
            aria-roledescription="interactive 3D timepiece viewer"
            aria-label="Interactive 3D Watch Model of CHRONOVA No. 01. Drag horizontally or use arrow keys to rotate, plus or minus to zoom, and zero to reset view."
            aria-describedby="traverse-3d-instructions"
            onKeyDown={handleCanvasKeyDown}
            data-cursor="ORBIT 3D"
            className="w-full h-full rounded-3xl border border-white/12 bg-[#07090D]/50 cursor-grab active:cursor-grabbing select-none overflow-hidden focus-visible:outline-2 focus-visible:outline-[#C5B28B] focus-visible:outline-offset-4"
          />

          <p id="traverse-3d-instructions" className="sr-only">
            Use Left and Right arrow keys to rotate horizontally, Up and Down arrow keys to tilt vertically, Plus and Minus keys to zoom, and Zero or Home to reset the camera angle. Swipe vertically or outside the 3D frame to continue scrolling the page.
          </p>

          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {liveAnnouncement}
          </div>

          {webglFallback && (
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <img
                src={watchImages.heroDial}
                alt="CHRONOVA No. 01 Flagship Watch"
                className="max-h-full rounded-3xl object-contain"
              />
            </div>
          )}
        </div>

        {/* Minimal Single Bottom Control Bar + Scroll Breathing Room Below */}
        <div className="w-full flex flex-col items-center gap-2 shrink-0 z-20">
          <div
            role="toolbar"
            aria-label="3D watch inspection controls"
            className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl max-w-full"
            style={{
              background:
                'linear-gradient(145deg, rgba(28, 33, 44, 0.88), rgba(14, 17, 24, 0.92))',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              boxShadow:
                'inset 0 1px 0 rgba(255, 255, 255, 0.20), 0 18px 46px rgba(0, 0, 0, 0.65)',
            }}
          >
            {/* Exploded View Toggle + Continuous Separation Bar + Spaced-Out View */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 sm:pr-3 sm:border-r sm:border-white/15">
              <button
                type="button"
                onClick={handleToggleExplodedView}
                aria-pressed={isExploded}
                className={`flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs sm:text-[13px] font-sans-precision font-medium transition-all whitespace-nowrap shrink-0 ${
                  isExploded
                    ? 'bg-[#C5B28B] text-[#07080A] font-semibold shadow-sm'
                    : 'bg-white/[0.08] text-[#F7F5F0] hover:text-[#C5B28B] border border-white/12'
                }`}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Exploded View</span>
              </button>

              <div className="flex items-center gap-2 min-h-[44px] px-1">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={explodePercent}
                  onChange={(e) => handleSliderExplode(Number(e.target.value))}
                  aria-label="Exploded View separation level"
                  aria-valuetext={`${explodePercent}% separated`}
                  className="w-24 sm:w-28 md:w-32 h-6 accent-[#C5B28B] cursor-pointer"
                />
                <span className="text-xs font-mono-tech text-[#C5B28B] tabular-nums w-9 text-right" aria-hidden="true">
                  {explodePercent}%
                </span>
              </div>

              <button
                type="button"
                onClick={handleToggleSpacedOut}
                aria-pressed={isSpacedOut}
                className={`flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs sm:text-[13px] font-sans-precision font-medium transition-all whitespace-nowrap shrink-0 ${
                  isSpacedOut
                    ? 'bg-[#C5B28B] text-[#07080A] font-semibold shadow-sm'
                    : 'bg-white/[0.08] text-[#F7F5F0] hover:text-[#C5B28B] border border-white/12'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Spaced-Out View</span>
              </button>
            </div>

            {/* Zoom In & Zoom Out Buttons Only */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleZoomStep('in')}
                className="flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs sm:text-[13px] font-sans-precision text-[#E8ECF2] hover:text-[#C5B28B] bg-white/[0.06] hover:bg-white/12 border border-white/12 transition-colors whitespace-nowrap shrink-0"
                aria-label="Zoom in on watch"
              >
                <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Zoom In</span>
              </button>
              <button
                type="button"
                onClick={() => handleZoomStep('out')}
                className="flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs sm:text-[13px] font-sans-precision text-[#E8ECF2] hover:text-[#C5B28B] bg-white/[0.06] hover:bg-white/12 border border-white/12 transition-colors whitespace-nowrap shrink-0"
                aria-label="Zoom out from watch"
              >
                <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Zoom Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
