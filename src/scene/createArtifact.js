import * as THREE from 'three';
import { MATERIAL_PRESETS } from '../data/products.js';

const HOVER_GLOW_HEX = '#3d150a';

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
 * Create a sculpted winged cyber-crest core monolith with a beveled diamond portal.
 */
function createCoreGeometry() {
  const outer = new THREE.Shape();
  outer.moveTo(0, 1.06);
  // Swept concave upper razor wing
  outer.bezierCurveTo(0.14, 0.62, 0.5, 0.5, 0.94, 0.42);
  outer.quadraticCurveTo(0.6, 0.2, 0.5, 0.05);
  // Sharp lower chevron blade
  outer.lineTo(0.74, -0.2);
  outer.quadraticCurveTo(0.4, -0.22, 0.28, -0.38);
  outer.quadraticCurveTo(0.13, -0.74, 0, -1.06);
  // Symmetrical left razor wings
  outer.quadraticCurveTo(-0.13, -0.74, -0.28, -0.38);
  outer.quadraticCurveTo(-0.4, -0.22, -0.74, -0.2);
  outer.lineTo(-0.5, 0.05);
  outer.quadraticCurveTo(-0.6, 0.2, -0.94, 0.42);
  outer.bezierCurveTo(-0.5, 0.5, -0.14, 0.62, 0, 1.06);
  outer.closePath();

  // Wide central diamond void leaving crisp negative space around innerSigil.
  const hole = new THREE.Path();
  hole.moveTo(0, 0.56);
  hole.lineTo(-0.34, 0.02);
  hole.lineTo(0, -0.56);
  hole.lineTo(0.34, 0.02);
  hole.closePath();
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.032,
    bevelSegments: 5,
    curveSegments: 18,
  });
  geo.center();
  return geo;
}

/**
 * Create a razor-faceted 4-point cyber-star sigil suspended inside the core void.
 */
function createInnerSigilGeometry() {
  const sigil = new THREE.Shape();
  sigil.moveTo(0, 0.58);
  sigil.quadraticCurveTo(0.06, 0.11, 0.34, 0.03);
  sigil.quadraticCurveTo(0.08, -0.06, 0.14, -0.24);
  sigil.quadraticCurveTo(0.04, -0.16, 0, -0.62);
  sigil.quadraticCurveTo(-0.04, -0.16, -0.14, -0.24);
  sigil.quadraticCurveTo(-0.08, -0.06, -0.34, 0.03);
  sigil.quadraticCurveTo(-0.06, 0.11, 0, 0.58);
  sigil.closePath();

  const geo = new THREE.ExtrudeGeometry(sigil, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.075,
    bevelSize: 0.018,
    bevelSegments: 5,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

/**
 * Create a razor-stepped CNC aerospace gimbal halo via LatheGeometry.
 */
function createGimbalGeometry() {
  const profile = [
    new THREE.Vector2(1.06, -0.042),
    new THREE.Vector2(1.2, -0.048),
    new THREE.Vector2(1.28, 0),
    new THREE.Vector2(1.2, 0.048),
    new THREE.Vector2(1.06, 0.042),
    new THREE.Vector2(1.02, 0),
    new THREE.Vector2(1.06, -0.042),
  ];
  const geo = new THREE.LatheGeometry(profile, 64);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/**
 * Create a sleek swept optical visor blade arc.
 */
function createShieldArcGeometry() {
  return new THREE.TorusGeometry(1.14, 0.03, 18, 64, Math.PI * 1.24);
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

  // Sculpted liquid-metal cyber-star sigil seated inside the winged crest.
  const sigilMat = new THREE.MeshStandardMaterial({
    color: defaultPreset.accentHex,
    metalness: 0.9,
    roughness: 0.14,
  });
  const innerSigil = new THREE.Mesh(createInnerSigilGeometry(), sigilMat);
  innerSigil.name = 'innerSigil';
  innerSigil.position.set(0, 0, 0.1);
  corePlate.add(innerSigil);

  const gimbalRing = new THREE.Mesh(createGimbalGeometry(), ringMat.clone());
  gimbalRing.name = 'gimbalRing';
  gimbalRing.userData.hotspotId = 'ring';
  gimbalRing.rotation.z = Math.PI * 0.12;

  const pinGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.15, 6);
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
