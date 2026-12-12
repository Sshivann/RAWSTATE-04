import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/**
 * Detect WebGL2 (with WebGL fallback) safely without throwing.
 */
export function hasWebGL(createCanvas = () => document.createElement('canvas')) {
  try {
    const canvas = createCanvas();
    if (!canvas || typeof canvas.getContext !== 'function') return false;
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension?.('WEBGL_lose_context')?.loseContext?.();
    return true;
  } catch {
    return false;
  }
}

/**
 * Check OS prefers-reduced-motion setting safely.
 */
export function isReducedMotion(
  matchMediaFn = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia.bind(window)
    : null
) {
  if (typeof matchMediaFn !== 'function') return false;
  try {
    return Boolean(matchMediaFn('(prefers-reduced-motion: reduce)')?.matches);
  } catch {
    return false;
  }
}

/**
 * Compute base camera distance along Z so narrow portrait screens frame the 3D hero cleanly.
 */
export function computeCameraZ(aspect) {
  if (!Number.isFinite(aspect) || aspect <= 0) return 6.0;
  if (aspect >= 1) return 6.0;
  const clamped = Math.max(0.45, Math.min(1, aspect));
  const t = (1 - clamped) / 0.55;
  return Number((6.0 + t * 1.8).toFixed(3));
}

/**
 * Cap pixel ratio at 1.5 on phones (<768px) and 2.0 on desktop screens.
 */
export function computePixelRatio(dpr, viewportWidth) {
  const safeDpr = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
  const cap = Number.isFinite(viewportWidth) && viewportWidth < 768 ? 1.5 : 2;
  return Math.min(safeDpr, cap);
}

/**
 * Generate a zero-overhead radial gradient shadow texture via an offscreen 2D canvas.
 */
export function createBlobShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.35)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Initialize the studio-lit WebGL renderer, camera, environment, and ground contact shadow.
 */
export function createScene(canvas) {
  const width = window.innerWidth || 1440;
  const height = window.innerHeight || 900;
  const aspect = width / height;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(computePixelRatio(window.devicePixelRatio, width));
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#050506');

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmrem.fromScene(roomEnv, 0.04);
  roomEnv.dispose();
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.95;

  const camera = new THREE.PerspectiveCamera(35, aspect, 0.1, 100);
  camera.position.set(0, 0, computeCameraZ(aspect));

  const keyLight = new THREE.DirectionalLight('#ffffff', 2.4);
  keyLight.position.set(4, 5, 4);
  keyLight.castShadow = false;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#7c6b94', 0.85);
  rimLight.position.set(-4, 2, -4);
  rimLight.castShadow = false;
  scene.add(rimLight);

  const crimsonRim = new THREE.DirectionalLight('#a81026', 1.2);
  crimsonRim.position.set(2.5, -4, 1.5);
  crimsonRim.castShadow = false;
  scene.add(crimsonRim);

  const shadowTex = createBlobShadowTexture();
  const shadowGeo = new THREE.PlaneGeometry(4.4, 4.4);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0, -1.65, 0);
  scene.add(shadowPlane);

  let loopCallback = null;
  let paused = false;
  let lastTime = 0;

  function tick(time) {
    if (paused) return;
    const dt = lastTime === 0 ? 0.016 : Math.min((time - lastTime) / 1000, 0.1);
    lastTime = time;
    if (loopCallback) loopCallback(dt, time);
    renderer.render(scene, camera);
  }

  function setLoopCallback(fn) {
    loopCallback = fn;
    if (!paused) {
      lastTime = 0;
      renderer.setAnimationLoop(tick);
    }
  }

  function setPaused(nextPaused) {
    paused = Boolean(nextPaused);
    if (paused) {
      renderer.setAnimationLoop(null);
    } else {
      lastTime = 0;
      renderer.setAnimationLoop(tick);
    }
  }

  function resize() {
    const nextW = window.innerWidth || 1440;
    const nextH = window.innerHeight || 900;
    const nextAspect = nextW / nextH;
    camera.aspect = nextAspect;
    camera.updateProjectionMatrix();
    renderer.setSize(nextW, nextH);
    renderer.setPixelRatio(computePixelRatio(window.devicePixelRatio, nextW));
    return computeCameraZ(nextAspect);
  }

  function dispose() {
    renderer.setAnimationLoop(null);
    shadowGeo.dispose();
    shadowMat.dispose();
    shadowTex.dispose();
    envTarget.dispose();
    pmrem.dispose();
    renderer.dispose();
  }

  return {
    renderer,
    scene,
    camera,
    shadowPlane,
    resize,
    setLoopCallback,
    setPaused,
    dispose,
  };
}
