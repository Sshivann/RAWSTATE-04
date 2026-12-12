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
 * Shared devil-horned vampire bat-wing crest 2D shape used by the core monolith and graphic print coat.
 */
function createCoreShape() {
  const outer = new THREE.Shape();
  // Widow's-peak brow -> sweeping WIDE horizontal-then-upward Baphomet devil horns -> 3-cusp bat wing -> stake tip
  outer.moveTo(0, 0.84);
  outer.quadraticCurveTo(0.28, 0.94, 0.42, 1.02);
  // Inner curve of wide devil horn curving out to +/-0.78 then curling sharply back IN to needle tip (0.54, 1.36)
  outer.bezierCurveTo(0.58, 1.1, 0.64, 1.24, 0.54, 1.36);
  // Outer sweeping thick curve of horn flaring wide to (0.86, 1.02) and dropping to temple (0.56, 0.72)
  outer.bezierCurveTo(0.84, 1.18, 0.88, 0.9, 0.56, 0.72);
  // Wide flared upper vampire bat-wing pinion
  outer.quadraticCurveTo(0.92, 0.74, 1.18, 0.44);
  // Scalloped bat-membrane arch 1
  outer.quadraticCurveTo(0.86, 0.32, 0.82, 0.16);
  outer.lineTo(1.04, 0.02);
  // Scalloped bat-membrane arch 2
  outer.quadraticCurveTo(0.74, -0.08, 0.68, -0.24);
  outer.lineTo(0.82, -0.4);
  // Lower tapered membrane sweeping cleanly to vampire stake tip
  outer.quadraticCurveTo(0.42, -0.42, 0.24, -0.58);
  outer.quadraticCurveTo(0.12, -0.92, 0, -1.26);
  // Symmetrical left vampire bat wing & sweeping devil horn
  outer.quadraticCurveTo(-0.12, -0.92, -0.24, -0.58);
  outer.quadraticCurveTo(-0.42, -0.42, -0.82, -0.4);
  outer.lineTo(-0.68, -0.24);
  outer.quadraticCurveTo(-0.74, -0.08, -1.04, 0.02);
  outer.lineTo(-0.82, 0.16);
  outer.quadraticCurveTo(-0.86, 0.32, -1.18, 0.44);
  outer.quadraticCurveTo(-0.92, 0.74, -0.56, 0.72);
  outer.bezierCurveTo(-0.88, 0.9, -0.84, 1.18, -0.54, 1.36);
  outer.bezierCurveTo(-0.64, 1.24, -0.58, 1.1, -0.42, 1.02);
  outer.quadraticCurveTo(-0.28, 0.94, 0, 0.84);
  outer.closePath();

  // Sharp inverted demonic shield / vampire portal void
  const hole = new THREE.Path();
  hole.moveTo(0, 0.5);
  hole.quadraticCurveTo(-0.28, 0.38, -0.44, 0.16);
  hole.quadraticCurveTo(-0.34, -0.14, -0.24, -0.24);
  hole.lineTo(0, -0.6);
  hole.lineTo(0.24, -0.24);
  hole.quadraticCurveTo(0.34, -0.14, 0.44, 0.16);
  hole.quadraticCurveTo(0.28, 0.38, 0, 0.5);
  hole.closePath();
  outer.holes.push(hole);

  return outer;
}

/**
 * Create the extruded beveled horned bat-wing monolith geometry.
 */
function createCoreGeometry() {
  const geo = new THREE.ExtrudeGeometry(createCoreShape(), {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.024,
    bevelSegments: 5,
    curveSegments: 22,
  });
  geo.center();
  return geo;
}

/**
 * Create a planar surface overlay matching the horned wing silhouette with normalized UVs [0..1].
 */
function createGraffitiSurfaceGeometry() {
  const geo = new THREE.ShapeGeometry(createCoreShape(), 22);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv[i * 2] = (x + 1.2) / 2.4;
    uv[i * 2 + 1] = (y + 1.3) / 2.7;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

/**
 * Paint a procedural 1024x1024 dark-graphic cybersigilism thorn, blood vein, and 04 couture artwork.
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

    // Symmetrical arterial crimson cybersigilism thorns sweeping into the curved horns & outer wings
    ctx.globalAlpha = 0.94;
    ctx.strokeStyle = '#c91e32';
    ctx.lineWidth = 9;
    ctx.beginPath();
    // Left horn & wing curved tribal thorns
    ctx.moveTo(270, 90);
    ctx.bezierCurveTo(210, 170, 290, 250, 250, 315);
    ctx.quadraticCurveTo(155, 310, 75, 360);
    ctx.moveTo(250, 315);
    ctx.bezierCurveTo(205, 410, 260, 460, 110, 505);
    ctx.moveTo(260, 460);
    ctx.quadraticCurveTo(280, 580, 200, 665);
    // Right horn & wing curved tribal thorns
    ctx.moveTo(754, 90);
    ctx.bezierCurveTo(814, 170, 734, 250, 774, 315);
    ctx.quadraticCurveTo(869, 310, 949, 360);
    ctx.moveTo(774, 315);
    ctx.bezierCurveTo(819, 410, 764, 460, 914, 505);
    ctx.moveTo(764, 460);
    ctx.quadraticCurveTo(744, 580, 824, 665);
    ctx.stroke();

    // Tarnished bone-silver occult cybersigilism arches & brow sigil
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = '#eae6de';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    // Sharp devil brow arc + inverted cross filigree
    ctx.moveTo(410, 215);
    ctx.quadraticCurveTo(512, 265, 614, 215);
    ctx.moveTo(512, 165);
    ctx.lineTo(512, 285);
    ctx.moveTo(468, 240);
    ctx.lineTo(556, 240);
    // Wing skeletal rib curves
    ctx.moveTo(315, 290);
    ctx.quadraticCurveTo(190, 345, 118, 395);
    ctx.moveTo(709, 290);
    ctx.quadraticCurveTo(834, 345, 906, 395);
    // Lower blade occult fuller lines
    ctx.moveTo(465, 745);
    ctx.lineTo(512, 955);
    ctx.lineTo(559, 745);
    ctx.stroke();

    // Hanging vampire blood drops along lower wing membranes
    const drips = [
      [272, 565, 96, '#c91e32', 6],
      [752, 565, 96, '#c91e32', 6],
      [428, 725, 86, '#c91e32', 5],
      [596, 725, 86, '#c91e32', 5],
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
      ctx.arc(dx, dy + len + 4, width * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Chiseled Gothic "04" couture mark on the plunging vampire stake blade
    ctx.save();
    ctx.translate(512, 838);
    ctx.fillStyle = '#eae6de';
    ctx.font = '800 66px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('04', 0, 0);

    ctx.strokeStyle = '#c91e32';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-104, 0);
    ctx.lineTo(-58, 0);
    ctx.moveTo(58, 0);
    ctx.lineTo(104, 0);
    ctx.stroke();
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Create a sculpted 3D crimson Devil-Horned Vampire Fangs & Stake Cross suspended in the void.
 */
function createInnerSigilGeometry() {
  const sigil = new THREE.Shape();
  // Central dagger crest -> sweeping side-curled devil horns -> wide bat-wing crossbars -> TWIN VAMPIRE FANGS + long stake
  sigil.moveTo(0, 0.44);
  sigil.quadraticCurveTo(0.14, 0.48, 0.24, 0.58);
  sigil.quadraticCurveTo(0.28, 0.42, 0.14, 0.24);
  // Horizontal bat-wing cross bar
  sigil.lineTo(0.46, 0.22);
  sigil.quadraticCurveTo(0.32, 0.08, 0.26, -0.02);
  // Right outer vampire fang dropping sharply down!
  sigil.lineTo(0.22, -0.36);
  sigil.lineTo(0.1, -0.14);
  // Long center vampire stake blade
  sigil.lineTo(0.055, -0.36);
  sigil.lineTo(0, -0.68);
  sigil.lineTo(-0.055, -0.36);
  // Left outer vampire fang dropping sharply down!
  sigil.lineTo(-0.1, -0.14);
  sigil.lineTo(-0.22, -0.36);
  sigil.lineTo(-0.26, -0.02);
  sigil.quadraticCurveTo(-0.32, 0.08, -0.46, 0.22);
  sigil.lineTo(-0.14, 0.24);
  sigil.quadraticCurveTo(-0.28, 0.42, -0.24, 0.58);
  sigil.quadraticCurveTo(-0.14, 0.48, 0, 0.44);
  sigil.closePath();

  // Sharp inverted diamond pupil / blood crystal void
  const portal = new THREE.Path();
  portal.moveTo(0, 0.16);
  portal.lineTo(-0.065, 0.05);
  portal.lineTo(0, -0.06);
  portal.lineTo(0.065, 0.05);
  portal.closePath();
  sigil.holes.push(portal);

  const geo = new THREE.ExtrudeGeometry(sigil, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.012,
    bevelSegments: 5,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

/**
 * Create a graceful 8-spire curved Gothic Thorn Crown collar halo (slender ring + elongated curved devil thorns).
 */
function createGimbalGeometry() {
  const crown = new THREE.Shape();
  const thorns = 8;
  const step = (Math.PI * 2) / thorns;

  for (let i = 0; i < thorns; i++) {
    const a0 = i * step;
    const rCollar = 1.1;
    const x0 = Math.cos(a0) * rCollar;
    const y0 = Math.sin(a0) * rCollar;
    if (i === 0) crown.moveTo(x0, y0);
    else crown.lineTo(x0, y0);

    // Concave slender collar valley leading into a long curved talon-thorn tip
    const aTip = a0 + step * 0.44;
    const rTip = 1.44;
    crown.quadraticCurveTo(
      Math.cos(a0 + step * 0.22) * 1.12,
      Math.sin(a0 + step * 0.22) * 1.12,
      Math.cos(aTip) * rTip,
      Math.sin(aTip) * rTip
    );

    const aMid = a0 + step * 0.6;
    crown.quadraticCurveTo(
      Math.cos(aMid) * 1.18,
      Math.sin(aMid) * 1.18,
      Math.cos(a0 + step * 0.85) * rCollar,
      Math.sin(a0 + step * 0.85) * rCollar
    );
  }
  crown.closePath();

  const innerRing = new THREE.Path();
  innerRing.absarc(0, 0, 1.0, 0, Math.PI * 2, true);
  crown.holes.push(innerRing);

  const geo = new THREE.ExtrudeGeometry(crown, {
    depth: 0.052,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.01,
    bevelSegments: 4,
    curveSegments: 14,
  });
  geo.center();
  return geo;
}

/**
 * Create a swept translucent smoked-obsidian vampire crescent scythe blade arc.
 */
function createShieldArcGeometry() {
  const blade = new THREE.Shape();
  const segments = 44;
  const startAngle = -Math.PI * 0.16;
  const sweep = Math.PI * 1.32;
  const baseR = 1.19;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const ang = startAngle + t * sweep;
    const swell = Math.pow(Math.sin(t * Math.PI), 0.72);
    const rOut = baseR + 0.004 + swell * 0.095;
    const x = Math.cos(ang) * rOut;
    const y = Math.sin(ang) * rOut;
    if (i === 0) blade.moveTo(x, y);
    else blade.lineTo(x, y);
  }

  for (let i = segments; i >= 0; i--) {
    const t = i / segments;
    const ang = startAngle + t * sweep;
    const swell = Math.pow(Math.sin(t * Math.PI), 0.86);
    const rIn = baseR - 0.004 - swell * 0.072;
    blade.lineTo(Math.cos(ang) * rIn, Math.sin(ang) * rIn);
  }
  blade.closePath();

  const geo = new THREE.ExtrudeGeometry(blade, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 12,
  });
  geo.translate(0, 0, -0.013);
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
  corePlate.scale.setScalar(0.84);

  // Flush dark-graphic thorn veins & chiseled 04 print overlay clipped to horned bat-wing face.
  const graffitiTex = createGraffitiTexture();
  const sprayMat = new THREE.MeshStandardMaterial({
    map: graffitiTex,
    transparent: true,
    alphaTest: 0.08,
    roughness: 0.28,
    metalness: 0.52,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const graffitiSpray = new THREE.Mesh(createGraffitiSurfaceGeometry(), sprayMat);
  graffitiSpray.name = 'graffitiSpray';
  graffitiSpray.position.set(0, 0, 0.114);
  corePlate.add(graffitiSpray);

  // Sculpted 3D crimson vampire fang-trident suspended inside the horned wing void.
  const sigilMat = new THREE.MeshStandardMaterial({
    color: defaultPreset.accentHex,
    metalness: 0.92,
    roughness: 0.12,
  });
  const innerSigil = new THREE.Mesh(createInnerSigilGeometry(), sigilMat);
  innerSigil.name = 'innerSigil';
  innerSigil.position.set(0, 0.02, 0.13);
  corePlate.add(innerSigil);

  const gimbalRing = new THREE.Mesh(createGimbalGeometry(), ringMat.clone());
  gimbalRing.name = 'gimbalRing';
  gimbalRing.userData.hotspotId = 'ring';
  gimbalRing.rotation.z = Math.PI * 0.12;

  // 8 razor stiletto vampire fangs flaring forward & outward around the thorn crown halo.
  const pinGeo = new THREE.ConeGeometry(0.056, 0.34, 5);
  pinGeo.rotateX(Math.PI / 2);
  const fastenerCount = 8;
  const fastenerArray = new THREE.InstancedMesh(pinGeo, fastenerMat.clone(), fastenerCount);
  fastenerArray.name = 'fastenerArray';
  fastenerArray.userData.hotspotId = 'ring';

  const dummy = new THREE.Object3D();
  const radius = 1.13;
  for (let i = 0; i < fastenerCount; i++) {
    const angle = (i / fastenerCount) * Math.PI * 2;
    dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.08);
    dummy.rotation.set(0, 0, angle);
    dummy.rotateY(0.28);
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
