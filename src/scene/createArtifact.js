import * as THREE from 'three';
import { MATERIAL_PRESETS } from '../data/products.js';

const HOVER_GLOW_HEX = '#ff5a36';

/**
 * Compute triangle count for a single BufferGeometry.
 */
function countGeometryTriangles(geometry) {
  if (!geometry) return 0;
  if (geometry.index) return geometry.index.count / 3;
  const pos = geometry.attributes?.position;
  return pos ? pos.count / 3 : 0;
}

/**
 * Shared chamfered tactical buckle 2D shape used by the core CNC chassis and stencil coat.
 */
function createCoreShape() {
  const outer = new THREE.Shape();
  outer.moveTo(0, 1.06);
  outer.lineTo(0.32, 0.96);
  outer.lineTo(0.42, 0.72);
  outer.lineTo(0.94, 0.44);
  outer.lineTo(0.76, 0.14);
  outer.lineTo(0.58, 0.04);
  outer.lineTo(0.74, -0.22);
  outer.lineTo(0.34, -0.44);
  outer.lineTo(0.18, -0.94);
  outer.lineTo(0, -1.06);
  outer.lineTo(-0.18, -0.94);
  outer.lineTo(-0.34, -0.44);
  outer.lineTo(-0.74, -0.22);
  outer.lineTo(-0.58, 0.04);
  outer.lineTo(-0.76, 0.14);
  outer.lineTo(-0.94, 0.44);
  outer.lineTo(-0.42, 0.72);
  outer.lineTo(-0.32, 0.96);
  outer.closePath();

  const hole = new THREE.Path();
  hole.moveTo(0, 0.56);
  hole.lineTo(-0.34, 0.02);
  hole.lineTo(0, -0.56);
  hole.lineTo(0.34, 0.02);
  hole.closePath();
  outer.holes.push(hole);

  return outer;
}

/**
 * Create the extruded CNC beveled streetwear buckle monolith geometry.
 */
function createCoreGeometry() {
  const geo = new THREE.ExtrudeGeometry(createCoreShape(), {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.032,
    bevelSegments: 5,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

/**
 * Create a planar surface overlay matching the chamfered core face with normalized UVs [0..1].
 */
function createGraffitiSurfaceGeometry() {
  const geo = new THREE.ShapeGeometry(createCoreShape(), 16);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv[i * 2] = (x + 0.96) / 1.92;
    uv[i * 2 + 1] = (y + 1.08) / 2.16;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

/**
 * Paint a procedural 1024x1024 hazard-orange stencil utility livery onto an offscreen canvas.
 */
function createGraffitiTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.lineCap = 'square';
    ctx.lineJoin = 'miter';

    // Hazard safety-orange industrial chevron stripes & stencil datum lines on wings
    ctx.globalAlpha = 0.95;
    ctx.strokeStyle = '#ff5a36';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(155, 345);
    ctx.lineTo(315, 385);
    ctx.lineTo(205, 455);
    ctx.moveTo(869, 345);
    ctx.lineTo(709, 385);
    ctx.lineTo(819, 455);
    ctx.stroke();

    // High-contrast chalk-white datum crosshair & industrial telemetry stripes
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#f4f2ee';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(465, 165);
    ctx.lineTo(559, 165);
    ctx.moveTo(512, 130);
    ctx.lineTo(512, 200);
    ctx.moveTo(220, 560);
    ctx.lineTo(340, 590);
    ctx.moveTo(804, 560);
    ctx.lineTo(684, 590);
    ctx.stroke();

    // Sharp brutalist industrial stencil "04" stamp below core aperture
    ctx.save();
    ctx.translate(512, 835);
    ctx.fillStyle = '#f4f2ee';
    ctx.font = '900 72px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('04', 0, 0);

    ctx.strokeStyle = '#ff5a36';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-115, 0);
    ctx.lineTo(-65, 0);
    ctx.moveTo(65, 0);
    ctx.lineTo(115, 0);
    ctx.stroke();
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Create a sculpted 3D hazard-orange CNC arrow-latch lock core seated inside the core void.
 */
function createInnerSigilGeometry() {
  const sigil = new THREE.Shape();
  sigil.moveTo(0, 0.56);
  sigil.lineTo(0.14, 0.28);
  sigil.lineTo(0.36, 0.2);
  sigil.lineTo(0.18, -0.02);
  sigil.lineTo(0.28, -0.26);
  sigil.lineTo(0.08, -0.2);
  sigil.lineTo(0, -0.58);
  sigil.lineTo(-0.08, -0.2);
  sigil.lineTo(-0.28, -0.26);
  sigil.lineTo(-0.18, -0.02);
  sigil.lineTo(-0.36, 0.2);
  sigil.lineTo(-0.14, 0.28);
  sigil.closePath();

  const geo = new THREE.ExtrudeGeometry(sigil, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.015,
    bevelSegments: 5,
    curveSegments: 14,
  });
  geo.center();
  return geo;
}

/**
 * Create a precision-stepped CNC aerospace titanium gimbal halo via LatheGeometry.
 */
function createGimbalGeometry() {
  const profile = [
    new THREE.Vector2(1.05, -0.044),
    new THREE.Vector2(1.19, -0.05),
    new THREE.Vector2(1.29, 0),
    new THREE.Vector2(1.19, 0.05),
    new THREE.Vector2(1.05, 0.044),
    new THREE.Vector2(1.01, 0),
    new THREE.Vector2(1.05, -0.044),
  ];
  const geo = new THREE.LatheGeometry(profile, 64);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/**
 * Create a swept smoked optical ballistic visor arc.
 */
function createShieldArcGeometry() {
  return new THREE.TorusGeometry(1.14, 0.032, 18, 64, Math.PI * 1.24);
}

/**
 * Build the multi-part TYPE-04 RAWSTATE kinetic hardware centerpiece.
 */
export function createArtifact() {
  const rig = new THREE.Group();
  rig.name = 'type04-rig';

  const artifactGroup = new THREE.Group();
  artifactGroup.name = 'type04-artifact';
  rig.add(artifactGroup);

  const defaultPreset = MATERIAL_PRESETS.obsidian;

  // Individual material instances per sub-assembly prevent hover glow cross-bleeding.
  const coreMat = new THREE.MeshStandardMaterial({
    color: defaultPreset.coreColor,
    metalness: defaultPreset.metalness,
    roughness: defaultPreset.roughness,
  });

  const ringMat = new THREE.MeshStandardMaterial({
    color: defaultPreset.ringColor,
    metalness: 0.92,
    roughness: 0.16,
  });

  const fastenerMat = new THREE.MeshStandardMaterial({
    color: defaultPreset.accentHex,
    metalness: 0.85,
    roughness: 0.2,
  });

  const shieldMat = new THREE.MeshPhysicalMaterial({
    color: defaultPreset.shieldColor,
    metalness: 0.22,
    roughness: 0.1,
    clearcoat: defaultPreset.clearcoat,
    clearcoatRoughness: 0.08,
    iridescence: Math.max(defaultPreset.iridescence, 0.55),
    iridescenceIOR: 1.38,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
  });

  const corePlate = new THREE.Mesh(createCoreGeometry(), coreMat.clone());
  corePlate.name = 'corePlate';
  corePlate.userData.hotspotId = 'core';
  corePlate.scale.setScalar(0.92);

  // Flush industrial hazard-orange utility graphic layer clipped cleanly to corePlate's front face.
  const graffitiTex = createGraffitiTexture();
  const sprayMat = new THREE.MeshStandardMaterial({
    map: graffitiTex,
    transparent: true,
    alphaTest: 0.08,
    roughness: 0.36,
    metalness: 0.25,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const graffitiSpray = new THREE.Mesh(createGraffitiSurfaceGeometry(), sprayMat);
  graffitiSpray.name = 'graffitiSpray';
  graffitiSpray.position.set(0, 0, 0.118);
  corePlate.add(graffitiSpray);

  // Sculpted 3D hazard-orange CNC arrow lock core seated inside the core void.
  const sigilMat = new THREE.MeshStandardMaterial({
    color: defaultPreset.accentHex,
    metalness: 0.88,
    roughness: 0.14,
  });
  const innerSigil = new THREE.Mesh(createInnerSigilGeometry(), sigilMat);
  innerSigil.name = 'innerSigil';
  innerSigil.position.set(0, 0.02, 0.13);
  corePlate.add(innerSigil);

  const gimbalRing = new THREE.Mesh(createGimbalGeometry(), ringMat.clone());
  gimbalRing.name = 'gimbalRing';
  gimbalRing.userData.hotspotId = 'ring';
  gimbalRing.rotation.z = Math.PI * 0.12;

  // 8 instanced anodized hex Torx industrial fasteners locked along the titanium gimbal collar.
  const pinGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.16, 6);
  pinGeo.rotateX(Math.PI / 2);
  const fastenerCount = 8;
  const fastenerArray = new THREE.InstancedMesh(pinGeo, fastenerMat.clone(), fastenerCount);
  fastenerArray.name = 'fastenerArray';
  fastenerArray.userData.hotspotId = 'ring';

  const dummy = new THREE.Object3D();
  const radius = 1.15;
  for (let i = 0; i < fastenerCount; i++) {
    const angle = (i / fastenerCount) * Math.PI * 2;
    dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    dummy.rotation.set(0, 0, angle);
    dummy.updateMatrix();
    fastenerArray.setMatrixAt(i, dummy.matrix);
  }
  fastenerArray.instanceMatrix.needsUpdate = true;

  const shieldArc = new THREE.Mesh(createShieldArcGeometry(), shieldMat.clone());
  shieldArc.name = 'shieldArc';
  shieldArc.userData.hotspotId = 'seal';
  shieldArc.rotation.set(0.42, -0.28, -Math.PI * 0.56);
  shieldArc.position.z = 0.26;

  // 3D anchor nodes projected into 2D viewport pins in Act 02.
  const coreAnchor = new THREE.Object3D();
  coreAnchor.position.set(0.68, 0.4, 0.14);
  corePlate.add(coreAnchor);

  const ringAnchor = new THREE.Object3D();
  ringAnchor.position.set(1.24, 0.16, 0.08);
  gimbalRing.add(ringAnchor);

  const sealAnchor = new THREE.Object3D();
  sealAnchor.position.set(-0.84, -0.52, 0.08);
  shieldArc.add(sealAnchor);

  artifactGroup.add(corePlate, gimbalRing, fastenerArray, shieldArc);

  const interactables = [corePlate, gimbalRing, fastenerArray, shieldArc];
  let currentHovered = null;

  function applyMaterialPreset(presetKey) {
    const preset = MATERIAL_PRESETS[presetKey] || MATERIAL_PRESETS.obsidian;
    corePlate.material.color.set(preset.coreColor);
    corePlate.material.metalness = preset.metalness;
    corePlate.material.roughness = preset.roughness;

    gimbalRing.material.color.set(preset.ringColor);
    gimbalRing.material.metalness = Math.min(1, preset.metalness + 0.18);
    gimbalRing.material.roughness = Math.max(0.06, preset.roughness * 0.5);

    fastenerArray.material.color.set(preset.accentHex);
    innerSigil.material.color.set(preset.accentHex);

    shieldArc.material.color.set(preset.shieldColor);
    shieldArc.material.clearcoat = preset.clearcoat;
    shieldArc.material.iridescence = Math.max(preset.iridescence, 0.45);
  }

  function hoverTarget(meshOrNull) {
    if (currentHovered === meshOrNull) return;
    if (currentHovered?.material?.emissive) {
      currentHovered.material.emissive.set('#000000');
    }
    if (meshOrNull?.material?.emissive) {
      meshOrNull.material.emissive.set(HOVER_GLOW_HEX);
    }
    currentHovered = meshOrNull || null;
  }

  function getTriangleCount() {
    let total = 0;
    total += countGeometryTriangles(corePlate.geometry);
    total += countGeometryTriangles(graffitiSpray.geometry);
    total += countGeometryTriangles(innerSigil.geometry);
    total += countGeometryTriangles(gimbalRing.geometry);
    total += countGeometryTriangles(fastenerArray.geometry) * fastenerArray.count;
    total += countGeometryTriangles(shieldArc.geometry);
    return Math.round(total);
  }

  function dispose() {
    coreMat.dispose();
    ringMat.dispose();
    fastenerMat.dispose();
    shieldMat.dispose();

    corePlate.geometry.dispose();
    corePlate.material.dispose();
    graffitiSpray.geometry.dispose();
    graffitiSpray.material.dispose();
    graffitiTex.dispose();
    innerSigil.geometry.dispose();
    innerSigil.material.dispose();
    gimbalRing.geometry.dispose();
    gimbalRing.material.dispose();
    fastenerArray.geometry.dispose();
    fastenerArray.material.dispose();
    shieldArc.geometry.dispose();
    shieldArc.material.dispose();
  }

  return {
    rig,
    artifactGroup,
    parts: {
      corePlate,
      gimbalRing,
      fastenerArray,
      shieldArc,
    },
    anchors: {
      core: coreAnchor,
      ring: ringAnchor,
      seal: sealAnchor,
    },
    interactables,
    applyMaterialPreset,
    hoverTarget,
    getTriangleCount,
    dispose,
  };
}
