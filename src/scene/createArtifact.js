import * as THREE from 'three';
import { MATERIAL_PRESETS } from '../data/products.js';

const HOVER_GLOW_HEX = '#4a0b16';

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
 * Shared Gothic cathedral lancet shield 2D shape used by the 3D relic monolith and engraved filigree plate.
 */
function createCoreShape() {
  const outer = new THREE.Shape();
  outer.moveTo(0, 1.12);
  outer.quadraticCurveTo(0.18, 0.88, 0.36, 0.82);
  outer.lineTo(0.46, 0.94);
  outer.lineTo(0.5, 0.68);
  outer.quadraticCurveTo(0.7, 0.58, 0.9, 0.44);
  outer.quadraticCurveTo(0.68, 0.08, 0.64, -0.26);
  outer.lineTo(0.76, -0.34);
  outer.quadraticCurveTo(0.36, -0.82, 0, -1.14);
  outer.quadraticCurveTo(-0.36, -0.82, -0.76, -0.34);
  outer.lineTo(-0.64, -0.26);
  outer.quadraticCurveTo(-0.68, 0.08, -0.9, 0.44);
  outer.quadraticCurveTo(-0.7, 0.58, -0.5, 0.68);
  outer.lineTo(-0.46, 0.94);
  outer.lineTo(-0.36, 0.82);
  outer.quadraticCurveTo(-0.18, 0.88, 0, 1.12);
  outer.closePath();

  // Pointed cathedral lancet arch void.
  const hole = new THREE.Path();
  hole.moveTo(0, 0.64);
  hole.quadraticCurveTo(-0.32, 0.44, -0.44, 0.14);
  hole.quadraticCurveTo(-0.38, -0.26, 0, -0.64);
  hole.quadraticCurveTo(0.38, -0.26, 0.44, 0.14);
  hole.quadraticCurveTo(0.32, 0.44, 0, 0.64);
  hole.closePath();
  outer.holes.push(hole);

  return outer;
}

/**
 * Create the extruded beveled Gothic cathedral shield geometry.
 */
function createCoreGeometry() {
  const geo = new THREE.ExtrudeGeometry(createCoreShape(), {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.036,
    bevelSegments: 6,
    curveSegments: 22,
  });
  geo.center();
  return geo;
}

/**
 * Create a planar surface overlay matching the exact shield silhouette with normalized UVs [0..1].
 */
function createGraffitiSurfaceGeometry() {
  const geo = new THREE.ShapeGeometry(createCoreShape(), 22);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv[i * 2] = (x + 0.92) / 1.84;
    uv[i * 2 + 1] = (y + 1.15) / 2.28;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

/**
 * Paint procedural 1024x1024 cathedral filigree tracery and chiseled "04" insignia onto an offscreen canvas.
 */
function createGraffitiTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Symmetrical crimson Gothic tracery ribs along shield wings & lower blade
    ctx.globalAlpha = 0.92;
    ctx.strokeStyle = '#c91e32';
    ctx.lineWidth = 10;
    ctx.beginPath();
    // Left turret -> shoulder filigree
    ctx.moveTo(265, 145);
    ctx.lineTo(295, 215);
    ctx.quadraticCurveTo(185, 290, 120, 340);
    ctx.quadraticCurveTo(195, 455, 200, 610);
    ctx.lineTo(132, 662);
    // Right turret -> shoulder filigree
    ctx.moveTo(759, 145);
    ctx.lineTo(729, 215);
    ctx.quadraticCurveTo(839, 290, 904, 340);
    ctx.quadraticCurveTo(829, 455, 824, 610);
    ctx.lineTo(892, 662);
    ctx.stroke();

    // Inner bone-silver lancet hairline framing
    ctx.globalAlpha = 0.78;
    ctx.strokeStyle = '#eae6de';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(512, 52);
    ctx.quadraticCurveTo(410, 130, 355, 195);
    ctx.moveTo(512, 52);
    ctx.quadraticCurveTo(614, 130, 669, 195);
    // Lower V-flute framing around 04 crest
    ctx.moveTo(310, 742);
    ctx.lineTo(512, 955);
    ctx.lineTo(714, 742);
    ctx.stroke();

    // Subtle Gothic spire diamond & crosshair at upper pediment
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#c91e32';
    ctx.beginPath();
    ctx.moveTo(512, 86);
    ctx.lineTo(532, 118);
    ctx.lineTo(512, 150);
    ctx.lineTo(492, 118);
    ctx.closePath();
    ctx.fill();

    // Chiseled Roman/Serif "04" hallmark anchored on the lower cathedral blade
    ctx.save();
    ctx.translate(512, 836);
    ctx.fillStyle = '#eae6de';
    ctx.font = '800 72px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('04', 0, 0);

    // Flanking crimson serif bars around 04
    ctx.strokeStyle = '#c91e32';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-118, 0);
    ctx.lineTo(-70, 0);
    ctx.moveTo(70, 0);
    ctx.lineTo(118, 0);
    ctx.stroke();
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Create a sculpted 3D symmetrical Gothic dagger-cross relic suspended inside the cathedral portal.
 */
function createInnerSigilGeometry() {
  const sigil = new THREE.Shape();
  sigil.moveTo(0, 0.58);
  sigil.lineTo(0.11, 0.4);
  sigil.lineTo(0.065, 0.18);
  sigil.lineTo(0.14, 0.12);
  sigil.lineTo(0.36, 0.15);
  sigil.lineTo(0.48, 0.22);
  sigil.lineTo(0.41, 0.04);
  sigil.lineTo(0.48, -0.12);
  sigil.lineTo(0.34, -0.06);
  sigil.lineTo(0.13, -0.05);
  sigil.lineTo(0.065, -0.12);
  sigil.lineTo(0.055, -0.42);
  sigil.lineTo(0, -0.64);
  sigil.lineTo(-0.055, -0.42);
  sigil.lineTo(-0.065, -0.12);
  sigil.lineTo(-0.13, -0.05);
  sigil.lineTo(-0.34, -0.06);
  sigil.lineTo(-0.48, -0.12);
  sigil.lineTo(-0.41, 0.04);
  sigil.lineTo(-0.48, 0.22);
  sigil.lineTo(-0.36, 0.15);
  sigil.lineTo(-0.14, 0.12);
  sigil.lineTo(-0.065, 0.18);
  sigil.lineTo(-0.11, 0.4);
  sigil.closePath();

  // Sharp Gothic lozenge core opening
  const portal = new THREE.Path();
  portal.moveTo(0, 0.11);
  portal.lineTo(-0.07, 0.04);
  portal.lineTo(0, -0.03);
  portal.lineTo(0.07, 0.04);
  portal.closePath();
  sigil.holes.push(portal);

  const geo = new THREE.ExtrudeGeometry(sigil, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.015,
    bevelSegments: 6,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

/**
 * Create a multi-fluted Gothic cathedral gimbal halo via LatheGeometry.
 */
function createGimbalGeometry() {
  const profile = [
    new THREE.Vector2(1.04, -0.046),
    new THREE.Vector2(1.13, -0.058),
    new THREE.Vector2(1.21, -0.042),
    new THREE.Vector2(1.3, 0),
    new THREE.Vector2(1.21, 0.042),
    new THREE.Vector2(1.13, 0.058),
    new THREE.Vector2(1.04, 0.046),
    new THREE.Vector2(1.0, 0),
    new THREE.Vector2(1.04, -0.046),
  ];
  const geo = new THREE.LatheGeometry(profile, 72);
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

  // Flush cathedral filigree & chiseled 04 layer clipped cleanly to corePlate's front shield face.
  const graffitiTex = createGraffitiTexture();
  const sprayMat = new THREE.MeshStandardMaterial({
    map: graffitiTex,
    transparent: true,
    alphaTest: 0.08,
    roughness: 0.32,
    metalness: 0.48,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const graffitiSpray = new THREE.Mesh(createGraffitiSurfaceGeometry(), sprayMat);
  graffitiSpray.name = 'graffitiSpray';
  graffitiSpray.position.set(0, 0, 0.118);
  corePlate.add(graffitiSpray);

  // Sculpted 3D symmetrical Gothic dagger-cross relic seated cleanly inside the cathedral lancet void.
  const sigilMat = new THREE.MeshStandardMaterial({
    color: defaultPreset.accentHex,
    metalness: 0.9,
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

  // Faceted hexagonal Gothic reliquary studs mounted radially onto the halo ring.
  const pinGeo = new THREE.CylinderGeometry(0.014, 0.052, 0.22, 6);
  pinGeo.rotateX(Math.PI / 2);
  const fastenerCount = 8;
  const fastenerArray = new THREE.InstancedMesh(pinGeo, fastenerMat.clone(), fastenerCount);
  fastenerArray.name = 'fastenerArray';
  fastenerArray.userData.hotspotId = 'ring';

  const dummy = new THREE.Object3D();
  const radius = 1.15;
  for (let i = 0; i < fastenerCount; i++) {
    const angle = (i / fastenerCount) * Math.PI * 2;
    dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.02);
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
