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
 * Create the beveled monolithic core chassis geometry with an inner precision cutout.
 */
function createCoreGeometry() {
  const w = 0.66;
  const h = 0.94;
  const c = 0.22;

  const outer = new THREE.Shape();
  outer.moveTo(-w + c, h);
  outer.lineTo(w - c, h);
  outer.lineTo(w, h - c);
  outer.lineTo(w, -h + c);
  outer.lineTo(w - c, -h);
  outer.lineTo(-w + c, -h);
  outer.lineTo(-w, -h + c);
  outer.lineTo(-w, h - c);
  outer.closePath();

  const hw = 0.24;
  const hh = 0.44;
  const hc = 0.08;
  const hole = new THREE.Path();
  hole.moveTo(-hw + hc, hh);
  hole.lineTo(hw - hc, hh);
  hole.lineTo(hw, hh - hc);
  hole.lineTo(hw, -hh + hc);
  hole.lineTo(hw - hc, -hh);
  hole.lineTo(-hw + hc, -hh);
  hole.lineTo(-hw, -hh + hc);
  hole.lineTo(-hw, hh - hc);
  hole.closePath();
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 4,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

/**
 * Create a CNC-milled stepped gimbal collar via LatheGeometry.
 */
function createGimbalGeometry() {
  const profile = [
    new THREE.Vector2(0.84, -0.07),
    new THREE.Vector2(1.09, -0.07),
    new THREE.Vector2(1.16, -0.025),
    new THREE.Vector2(1.16, 0.025),
    new THREE.Vector2(1.09, 0.07),
    new THREE.Vector2(0.84, 0.07),
    new THREE.Vector2(0.81, 0.03),
    new THREE.Vector2(0.81, -0.03),
    new THREE.Vector2(0.84, -0.07),
  ];
  const geo = new THREE.LatheGeometry(profile, 56);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/**
 * Create the curved optical thermal seal arc geometry.
 */
function createShieldArcGeometry() {
  const geo = new THREE.TorusGeometry(0.95, 0.068, 20, 56, Math.PI * 1.18);
  return geo;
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
    metalness: 0.9,
    roughness: 0.2,
  });

  const fastenerMat = new THREE.MeshStandardMaterial({
    color: defaultPreset.accentHex,
    metalness: 0.78,
    roughness: 0.25,
  });

  const shieldMat = new THREE.MeshPhysicalMaterial({
    color: defaultPreset.shieldColor,
    metalness: 0.2,
    roughness: 0.12,
    clearcoat: defaultPreset.clearcoat,
    clearcoatRoughness: 0.1,
    iridescence: defaultPreset.iridescence,
    iridescenceIOR: 1.35,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
  });

  const corePlate = new THREE.Mesh(createCoreGeometry(), coreMat.clone());
  corePlate.name = 'corePlate';
  corePlate.userData.hotspotId = 'core';

  // Inner tension fin attached to corePlate for visual depth.
  const finGeo = new THREE.BoxGeometry(0.13, 0.68, 0.38);
  const finMat = new THREE.MeshStandardMaterial({
    color: defaultPreset.accentHex,
    metalness: 0.78,
    roughness: 0.18,
  });
  const innerFin = new THREE.Mesh(finGeo, finMat);
  innerFin.name = 'innerFin';
  innerFin.position.set(0, 0, 0.02);
  corePlate.add(innerFin);

  const gimbalRing = new THREE.Mesh(createGimbalGeometry(), ringMat.clone());
  gimbalRing.name = 'gimbalRing';
  gimbalRing.userData.hotspotId = 'ring';
  gimbalRing.rotation.z = Math.PI * 0.12;

  const pinGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.19, 6);
  pinGeo.rotateX(Math.PI / 2);
  const fastenerCount = 8;
  const fastenerArray = new THREE.InstancedMesh(pinGeo, fastenerMat.clone(), fastenerCount);
  fastenerArray.name = 'fastenerArray';
  fastenerArray.userData.hotspotId = 'ring';

  const dummy = new THREE.Object3D();
  const radius = 0.99;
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
  shieldArc.rotation.set(0.32, -0.25, -Math.PI * 0.59);
  shieldArc.position.z = 0.26;

  // 3D anchor nodes projected into 2D viewport pins in Act 02.
  const coreAnchor = new THREE.Object3D();
  coreAnchor.position.set(0.45, 0.55, 0.16);
  corePlate.add(coreAnchor);

  const ringAnchor = new THREE.Object3D();
  ringAnchor.position.set(1.12, 0.15, 0.08);
  gimbalRing.add(ringAnchor);

  const sealAnchor = new THREE.Object3D();
  sealAnchor.position.set(-0.78, -0.45, 0.08);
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
    innerFin.material.color.set(preset.accentHex);

    shieldArc.material.color.set(preset.shieldColor);
    shieldArc.material.clearcoat = preset.clearcoat;
    shieldArc.material.iridescence = preset.iridescence;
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
    total += countGeometryTriangles(innerFin.geometry);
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
    innerFin.geometry.dispose();
    innerFin.material.dispose();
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
