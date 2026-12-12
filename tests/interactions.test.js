import { describe, it, expect, vi, beforeAll } from 'vitest';
import * as THREE from 'three';

beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = () => null;
  if (typeof window.matchMedia !== 'function') {
    window.matchMedia = (query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    });
  }
});
import {
  isInteractiveTarget,
  normalizePointer,
  findHotspotId,
  createInteractions,
} from '../src/scene/interactions.js';
import { createScrollTimeline } from '../src/scene/scrollTimeline.js';
import { createArtifact } from '../src/scene/createArtifact.js';

describe('Interactions & Raycast Safety (Review Focus #3 & #4)', () => {
  it('blocks raycast interference on interactive UI elements and allows open canvas backdrop', () => {
    document.body.innerHTML = `
      <main class="content">
        <section id="act-hero">
          <div class="hero-copy"><button id="btn">EXPLORE</button></div>
          <div class="open-space"></div>
        </section>
        <aside class="drawer"><div id="drawer-inner"></div></aside>
        <div class="modal"><input id="modal-input" /></div>
        <div class="ui-interactive"><span id="card-text">SPEC</span></div>
      </main>
    `;

    expect(isInteractiveTarget(document.getElementById('btn'))).toBe(true);
    expect(isInteractiveTarget(document.getElementById('drawer-inner'))).toBe(true);
    expect(isInteractiveTarget(document.getElementById('modal-input'))).toBe(true);
    expect(isInteractiveTarget(document.getElementById('card-text'))).toBe(true);
    expect(isInteractiveTarget(document.querySelector('.open-space'))).toBe(false);
    expect(isInteractiveTarget(document.body)).toBe(false);
  });

  it('normalizes pointer coordinates to WebGL NDC [-1, 1]', () => {
    expect(normalizePointer(0, 0, 1000, 500)).toEqual({ x: -1, y: 1 });
    expect(normalizePointer(1000, 500, 1000, 500)).toEqual({ x: 1, y: -1 });
    expect(normalizePointer(500, 250, 1000, 500)).toEqual({ x: 0, y: 0 });
  });

  it('walks obj.parent chain to resolve hotspotId from nested child meshes', () => {
    const parentGroup = new THREE.Group();
    parentGroup.userData.hotspotId = 'ring';
    const childMesh = new THREE.Mesh();
    parentGroup.add(childMesh);

    const unrelated = new THREE.Mesh();

    expect(findHotspotId(childMesh)).toBe('ring');
    expect(findHotspotId(parentGroup)).toBe('ring');
    expect(findHotspotId(unrelated)).toBeNull();
    expect(findHotspotId(null)).toBeNull();
  });

  it('clamps parallax to zero in reducedMotion mode while retaining manual yaw', () => {
    const artifact = createArtifact();
    const camera = new THREE.PerspectiveCamera(35, 1.5, 0.1, 100);
    camera.position.z = 6;

    const interactions = createInteractions({
      camera,
      rig: artifact.rig,
      artifactGroup: artifact.artifactGroup,
      interactables: artifact.interactables,
      hoverTarget: artifact.hoverTarget,
      labDragZone: null,
      reducedMotion: true,
      onHotspotSelect: vi.fn(),
    });

    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 900, clientY: 100 }));
    interactions.update(0.016);
    expect(artifact.rig.rotation.x).toBe(0);
    expect(artifact.rig.rotation.y).toBe(0);

    interactions.destroy();
    artifact.dispose();
  });

  it('prevents #lab-drag-zone pointerdown and drag from firing onHotspotSelect while updating yaw', () => {
    document.body.innerHTML = `<div id="lab-drag-zone"></div>`;
    const labDragZone = document.getElementById('lab-drag-zone');

    const artifact = createArtifact();
    artifact.rig.updateMatrixWorld(true);
    const camera = new THREE.PerspectiveCamera(35, 1.5, 0.1, 100);
    camera.position.set(0, 0, 6);
    camera.updateMatrixWorld(true);

    const onHotspotSelect = vi.fn();
    const interactions = createInteractions({
      camera,
      rig: artifact.rig,
      interactables: artifact.interactables,
      hoverTarget: artifact.hoverTarget,
      labDragZone,
      reducedMotion: false,
      onHotspotSelect,
    });

    // Drag inside #lab-drag-zone directly over the centered mesh.
    labDragZone.dispatchEvent(new MouseEvent('pointerdown', { clientX: 500, clientY: 250, bubbles: true }));
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 580, clientY: 250, bubbles: true }));
    window.dispatchEvent(new MouseEvent('pointerup', { clientX: 580, clientY: 250, bubbles: true }));

    expect(interactions.getManualYaw()).toBeGreaterThan(0);
    expect(onHotspotSelect).not.toHaveBeenCalled();

    // Tap on open canvas at center (< 5px travel) resolves core hotspot on pointerup.
    Object.defineProperty(window, 'innerWidth', { value: 1000, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 500, configurable: true });
    document.body.dispatchEvent(new MouseEvent('pointerdown', { clientX: 500, clientY: 250, bubbles: true }));
    document.body.dispatchEvent(new MouseEvent('pointerup', { clientX: 501, clientY: 251, bubbles: true }));
    expect(onHotspotSelect).toHaveBeenCalledTimes(1);

    // Drag across open canvas (> 5px travel) must not select hotspot.
    onHotspotSelect.mockClear();
    document.body.dispatchEvent(new MouseEvent('pointerdown', { clientX: 500, clientY: 250, bubbles: true }));
    document.body.dispatchEvent(new MouseEvent('pointermove', { clientX: 540, clientY: 250, bubbles: true }));
    document.body.dispatchEvent(new MouseEvent('pointerup', { clientX: 540, clientY: 250, bubbles: true }));
    expect(onHotspotSelect).not.toHaveBeenCalled();

    interactions.destroy();
    artifact.dispose();
  });
});

describe('GSAP Scroll Timeline (Review Focus #4)', () => {
  it('builds a scrubbed timeline in standard mode and skips motion tweens when reducedMotion is true', () => {
    document.body.innerHTML = `<main class="content"><section id="act-hero"></section></main>`;
    const artifact = createArtifact();
    const camera = new THREE.PerspectiveCamera(35, 1.5, 0.1, 100);
    camera.position.set(0, 0, 6);

    const standard = createScrollTimeline({
      artifactGroup: artifact.artifactGroup,
      parts: artifact.parts,
      camera,
      baseCameraZ: 6,
      reducedMotion: false,
    });
    expect(standard.timeline).toBeTruthy();
    expect(artifact.rig.rotation.x).toBe(0);
    expect(artifact.rig.rotation.y).toBe(0);
    standard.destroy();

    const reduced = createScrollTimeline({
      artifactGroup: artifact.artifactGroup,
      parts: artifact.parts,
      camera,
      baseCameraZ: 6,
      reducedMotion: true,
    });
    expect(reduced.timeline).toBeNull();
    expect(artifact.parts.corePlate.position.z).toBe(0);
    reduced.destroy();
    artifact.dispose();
  });

  it('resets exploded sub-assembly transforms before rebuilding timeline on resize', () => {
    document.body.innerHTML = `<main class="content"><section id="act-hero"></section></main>`;
    const artifact = createArtifact();
    const camera = new THREE.PerspectiveCamera(35, 1.5, 0.1, 100);
    camera.position.set(0, 0, 6);

    // Simulate mid-Act-02 exploded positions prior to resize rebuild.
    artifact.parts.corePlate.position.set(0, 0, -0.52);
    artifact.parts.gimbalRing.rotation.set(0, 0, Math.PI * 0.48);
    artifact.parts.fastenerArray.position.set(0, 0, 0.36);
    artifact.parts.shieldArc.position.set(-0.18, 0, 0.78);

    const rebuilt = createScrollTimeline({
      artifactGroup: artifact.artifactGroup,
      parts: artifact.parts,
      camera,
      baseCameraZ: 6,
      reducedMotion: false,
    });

    expect(artifact.parts.corePlate.position.z).toBe(0);
    expect(artifact.parts.gimbalRing.rotation.z).toBeCloseTo(Math.PI * 0.12, 4);
    expect(artifact.parts.fastenerArray.position.z).toBe(0);
    expect(artifact.parts.shieldArc.position.x).toBe(0);
    expect(artifact.parts.shieldArc.position.z).toBeCloseTo(0.26, 4);

    rebuilt.destroy();
    artifact.dispose();
  });
});
