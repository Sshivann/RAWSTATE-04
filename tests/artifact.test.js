import { describe, it, expect, beforeAll } from 'vitest';
import * as THREE from 'three';
import { createArtifact } from '../src/scene/createArtifact.js';
import { USE_EXTERNAL_GLB } from '../src/scene/loadCustomModel.js';

beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = () => null;
});

describe('TYPE-04 3D Artifact & GLB Hook', () => {
  it('builds rig -> artifactGroup -> 4 parts and 3 anchors', () => {
    const artifact = createArtifact();

    expect(artifact.rig).toBeInstanceOf(THREE.Group);
    expect(artifact.artifactGroup).toBeInstanceOf(THREE.Group);
    expect(artifact.rig.children).toContain(artifact.artifactGroup);

    const { corePlate, gimbalRing, fastenerArray, shieldArc } = artifact.parts;
    expect(corePlate).toBeInstanceOf(THREE.Mesh);
    expect(gimbalRing).toBeInstanceOf(THREE.Mesh);
    expect(fastenerArray).toBeInstanceOf(THREE.InstancedMesh);
    expect(shieldArc).toBeInstanceOf(THREE.Mesh);
    expect(fastenerArray.count).toBe(8);

    expect(artifact.anchors.core).toBeInstanceOf(THREE.Object3D);
    expect(artifact.anchors.ring).toBeInstanceOf(THREE.Object3D);
    expect(artifact.anchors.seal).toBeInstanceOf(THREE.Object3D);

    artifact.dispose();
  });

  it('stays well under the 80,000 triangle budget and uses sculpted non-box sigil geometry', () => {
    const artifact = createArtifact();
    const triangles = artifact.getTriangleCount();
    expect(triangles).toBeGreaterThan(1500);
    expect(triangles).toBeLessThan(80000);

    const innerMesh = artifact.parts.corePlate.children.find((c) => c.name === 'innerSigil');
    expect(innerMesh).toBeInstanceOf(THREE.Mesh);
    expect(innerMesh.name).toBe('innerSigil');
    expect(innerMesh.geometry.attributes.position.count).toBeGreaterThan(60);
    expect(artifact.parts.corePlate.geometry.attributes.position.count).toBeGreaterThan(200);

    const sprayLayer = artifact.parts.corePlate.children.find((c) => c.name === 'graffitiSpray');
    expect(sprayLayer).toBeInstanceOf(THREE.Mesh);
    expect(sprayLayer.material.map).toBeInstanceOf(THREE.Texture);
    expect(sprayLayer.material.map.colorSpace).toBe(THREE.SRGBColorSpace);
    artifact.dispose();
  });

  it('isolates materials so hover glow affects only the targeted sub-assembly', () => {
    const artifact = createArtifact();
    const { corePlate, gimbalRing, shieldArc } = artifact.parts;

    expect(corePlate.material).not.toBe(gimbalRing.material);
    expect(gimbalRing.material).not.toBe(shieldArc.material);

    artifact.hoverTarget(corePlate);
    expect(corePlate.material.emissive.getHex()).not.toBe(0x000000);
    expect(gimbalRing.material.emissive.getHex()).toBe(0x000000);
    expect(shieldArc.material.emissive.getHex()).toBe(0x000000);

    artifact.hoverTarget(null);
    expect(corePlate.material.emissive.getHex()).toBe(0x000000);
    artifact.dispose();
  });

  it('applies all 4 material presets cleanly without adding children or altering instance counts', () => {
    const artifact = createArtifact();
    const initialChildCount = artifact.artifactGroup.children.length;

    for (const key of ['obsidian', 'chrome', 'vermilion', 'holo', 'obsidian']) {
      artifact.applyMaterialPreset(key);
    }

    expect(artifact.artifactGroup.children.length).toBe(initialChildCount);
    expect(artifact.parts.fastenerArray.count).toBe(8);
    expect(artifact.parts.corePlate.material.color.getHexString()).toBe('16161b');

    artifact.applyMaterialPreset('vermilion');
    expect(artifact.parts.corePlate.material.color.getHexString()).toBe('ff5a36');
    artifact.dispose();
  });

  it('keeps USE_EXTERNAL_GLB disabled by default to avoid 404 console errors', () => {
    expect(USE_EXTERNAL_GLB).toBe(false);
  });
});
