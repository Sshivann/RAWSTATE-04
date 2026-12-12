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
 * Shared winged crest 2D shape used by both the 3D core monolith and its front graffiti coat.
 */
function createCoreShape() {
  const outer = new THREE.Shape();
  outer.moveTo(0, 1.06);
  outer.bezierCurveTo(0.14, 0.62, 0.5, 0.5, 0.94, 0.42);
  outer.quadraticCurveTo(0.6, 0.2, 0.5, 0.05);
  outer.lineTo(0.74, -0.2);
  outer.quadraticCurveTo(0.4, -0.22, 0.28, -0.38);
  outer.quadraticCurveTo(0.13, -0.74, 0, -1.06);
  outer.quadraticCurveTo(-0.13, -0.74, -0.28, -0.38);
  outer.quadraticCurveTo(-0.4, -0.22, -0.74, -0.2);
  outer.lineTo(-0.5, 0.05);
  outer.quadraticCurveTo(-0.6, 0.2, -0.94, 0.42);
  outer.bezierCurveTo(-0.5, 0.5, -0.14, 0.62, 0, 1.06);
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
 * Create the extruded beveled winged crest core geometry.
 */
function createCoreGeometry() {
  const geo = new THREE.ExtrudeGeometry(createCoreShape(), {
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
 * Create a planar surface overlay matching the exact core silhouette with normalized UVs [0..1].
 */
function createGraffitiSurfaceGeometry() {
  const geo = new THREE.ShapeGeometry(createCoreShape(), 18);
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
 * Paint a procedural 1024x1024 street graffiti spray-tag texture onto an offscreen canvas.
 */
function createGraffitiTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    // Spray-paint mist clusters across wings
    const specks = [
      [210, 360, '#f4f2ee'],
      [810, 380, '#ff5a36'],
      [280, 620, '#ff5a36'],
      [740, 610, '#f4f2ee'],
      [512, 160, '#f4f2ee'],
    ];
    for (const [cx, cy, color] of specks) {
      ctx.fillStyle = color;
      for (let i = 0; i < 42; i++) {
        const ang = (i * 2.399) % (Math.PI * 2);
        const dist = ((i * 19) % 72) + 4;
        const r = ((i % 4) + 1) * 1.4;
        ctx.globalAlpha = 0.28 + ((i % 5) * 0.11);
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Wildstyle handstyle diagonal slashes & drips on wings
    ctx.globalAlpha = 0.92;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Vermilion graffiti slash & arrow wing flare (left wing)
    ctx.strokeStyle = '#ff5a36';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(140, 340);
    ctx.quadraticCurveTo(280, 310, 345, 375);
    ctx.lineTo(205, 455);
    ctx.quadraticCurveTo(300, 480, 365, 535);
    ctx.stroke();

    // Bone-white handstyle tag strokes & drips (right wing)
    ctx.strokeStyle = '#f4f2ee';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(680, 330);
    ctx.lineTo(860, 345);
    ctx.quadraticCurveTo(780, 415, 700, 445);
    ctx.lineTo(820, 520);
    ctx.stroke();

    // Paint drips hanging from spray strokes
    const drips = [
      [195, 452, 85, '#ff5a36', 8],
      [295, 495, 110, '#ff5a36', 6],
      [740, 435, 95, '#f4f2ee', 7],
      [815, 515, 75, '#f4f2ee', 6],
    ];
    for (const [dx, dy, len, color, width] of drips) {
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.lineTo(dx, dy + len);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(dx, dy + len + 4, width * 0.75, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stencil 04 & street crown marks top/bottom
    ctx.save();
    ctx.translate(512, 230);
    ctx.rotate(-0.14);
    ctx.strokeStyle = '#f4f2ee';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-48, 18);
    ctx.lineTo(-56, -22);
    ctx.lineTo(-18, -4);
    ctx.lineTo(0, -34);
    ctx.lineTo(18, -4);
    ctx.lineTo(56, -22);
    ctx.lineTo(48, 18);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(512, 845);
    ctx.rotate(-0.1);
    ctx.fillStyle = '#f4f2ee';
    ctx.font = '800 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('04', 0, 16);
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Create a sculpted 3D wildstyle graffiti arrow-crown tag emblem suspended inside the core void.
 */
function createInnerSigilGeometry() {
  const sigil = new THREE.Shape();
  // Sleek chiseled wildstyle lightning-arrow slash with crisp waist so the diamond portal stays visible.
  sigil.moveTo(-0.26, -0.44);
  sigil.quadraticCurveTo(-0.07, -0.1, -0.09, 0.04);
  sigil.lineTo(-0.32, 0.16);
  sigil.quadraticCurveTo(-0.08, 0.24, 0.02, 0.56);
  sigil.lineTo(0.08, 0.26);
  sigil.lineTo(0.32, 0.36);
  sigil.quadraticCurveTo(0.14, 0.12, 0.12, -0.02);
  sigil.lineTo(0.34, -0.16);
  sigil.quadraticCurveTo(0.1, -0.16, 0.04, -0.3);
  sigil.lineTo(-0.02, -0.58);
  sigil.quadraticCurveTo(-0.1, -0.32, -0.26, -0.44);
  sigil.closePath();

  const geo = new THREE.ExtrudeGeometry(sigil, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.085,
    bevelSize: 0.016,
    bevelSegments: 6,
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

  // Flush graffiti spray-tag layer clipped cleanly to corePlate's exact winged face.
  const graffitiTex = createGraffitiTexture();
  const sprayMat = new THREE.MeshStandardMaterial({
    map: graffitiTex,
    transparent: true,
    alphaTest: 0.08,
    roughness: 0.42,
    metalness: 0.12,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const graffitiSpray = new THREE.Mesh(createGraffitiSurfaceGeometry(), sprayMat);
  graffitiSpray.name = 'graffitiSpray';
  graffitiSpray.position.set(0, 0, 0.116);
  corePlate.add(graffitiSpray);

  // Sculpted 3D wildstyle graffiti arrow-crown sigil seated inside the diamond void.
  const sigilMat = new THREE.MeshStandardMaterial({
    color: defaultPreset.accentHex,
    metalness: 0.92,
    roughness: 0.11,
  });
  const innerSigil = new THREE.Mesh(createInnerSigilGeometry(), sigilMat);
  innerSigil.name = 'innerSigil';
  innerSigil.position.set(0, 0.04, 0.11);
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
