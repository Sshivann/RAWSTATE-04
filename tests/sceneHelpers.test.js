import { describe, it, expect } from 'vitest';
import {
  hasWebGL,
  isReducedMotion,
  computeCameraZ,
  computePixelRatio,
} from '../src/scene/createScene.js';

describe('Scene helpers, portrait framing & fallbacks (Review Focus #2 & #4)', () => {
  it('detects WebGL support safely and handles failures without throwing', () => {
    const workingCanvas = () => ({
      getContext: (type) => (type === 'webgl2' ? {} : null),
    });
    const legacyWebGLCanvas = () => ({
      getContext: (type) => (type === 'webgl' ? {} : null),
    });
    const emptyCanvas = () => ({
      getContext: () => null,
    });
    const throwingCanvas = () => ({
      getContext: () => {
        throw new Error('WebGL disabled');
      },
    });

    expect(hasWebGL(workingCanvas)).toBe(true);
    expect(hasWebGL(legacyWebGLCanvas)).toBe(true);
    expect(hasWebGL(emptyCanvas)).toBe(false);
    expect(hasWebGL(throwingCanvas)).toBe(false);
  });

  it('pulls camera back for portrait aspect ratios and uses 6.0 on desktop', () => {
    expect(computeCameraZ(0.45)).toBeGreaterThanOrEqual(7.5);
    expect(computeCameraZ(0.45)).toBeCloseTo(7.8, 1);
    expect(computeCameraZ(1.0)).toBe(6.0);
    expect(computeCameraZ(1.6)).toBe(6.0);
  });

  it('caps pixel ratio at 1.5 on mobile viewports and 2.0 on desktop', () => {
    expect(computePixelRatio(3, 390)).toBe(1.5);
    expect(computePixelRatio(3, 767)).toBe(1.5);
    expect(computePixelRatio(3, 1440)).toBe(2);
    expect(computePixelRatio(1, 1440)).toBe(1);
  });

  it('reads prefers-reduced-motion safely when matchMedia is missing or active', () => {
    expect(isReducedMotion(null)).toBe(false);
    expect(isReducedMotion(() => ({ matches: false }))).toBe(false);
    expect(isReducedMotion(() => ({ matches: true }))).toBe(true);
  });
});
