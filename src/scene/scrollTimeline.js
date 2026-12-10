import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

const ACT_IDS = ['hero', 'deconstruct', 'lab', 'drop', 'editorial', 'vault'];

/**
 * Create the 5-act scroll choreography driving artifactGroup, exploded parts, and camera.
 * Leaves rig.rotation untouched so cursor parallax and drag spin never fight GSAP.
 */
export function createScrollTimeline({
  artifactGroup,
  parts,
  camera,
  shadowPlane = null,
  baseCameraZ = 6,
  reducedMotion = false,
  onActChange = null,
}) {
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
  const isPortrait = camera.aspect < 1;
  const heroX = isPortrait ? 0 : 1.06;
  const heroY = isPortrait ? 0.36 : 0.04;

  artifactGroup.position.set(heroX, heroY, 0);
  artifactGroup.rotation.set(0.14, -0.34, 0.04);
  parts.corePlate.position.set(0, 0, 0);
  parts.gimbalRing.rotation.set(0, 0, Math.PI * 0.12);
  parts.fastenerArray.position.set(0, 0, 0);
  parts.shieldArc.position.set(0, 0, 0.26);
  camera.position.set(0, 0, baseCameraZ);

  if (shadowPlane) {
    shadowPlane.position.x = heroX;
    shadowPlane.material.opacity = 0.72;
  }

  const triggers = [];
  const sectionMap = [
    { id: '#act-hero', act: 'hero' },
    { id: '#act-deconstruct', act: 'deconstruct' },
    { id: '#act-lab', act: 'lab' },
    { id: '#act-drop', act: 'drop' },
    { id: '#act-editorial', act: 'editorial' },
    { id: '#act-vault', act: 'vault' },
  ];

  for (const item of sectionMap) {
    const el = document.querySelector(item.id);
    if (!el) continue;
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 55%',
      end: 'bottom 45%',
      onEnter: () => onActChange?.(item.act),
      onEnterBack: () => onActChange?.(item.act),
    });
    triggers.push(st);
  }

  if (reducedMotion) {
    return {
      timeline: null,
      destroy: () => {
        for (const st of triggers) st.kill();
      },
    };
  }

  const dropEl = document.querySelector('#act-drop');
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '.content',
      start: 'top top',
      endTrigger: dropEl || '.content',
      end: dropEl ? 'bottom 85%' : 'bottom bottom',
      scrub: 1,
      onUpdate: (self) => {
        if (!triggers.length && onActChange) {
          const idx = Math.min(
            ACT_IDS.length - 1,
            Math.floor(self.progress * ACT_IDS.length)
          );
          onActChange(ACT_IDS[idx]);
        }
      },
    },
  });

  // Act 01 -> Act 02: Shift right, push camera in, explode sub-assemblies.
  const act2X = isPortrait ? 0 : 1.05;
  const act2Y = isPortrait ? 0.56 : 0;

  tl.to(artifactGroup.position, { x: act2X, y: act2Y, z: 0 }, 0)
    .to(artifactGroup.rotation, { x: -0.14, y: Math.PI * 0.42, z: 0.08 }, 0)
    .to(camera.position, { z: Math.max(3.6, baseCameraZ - 1.05) }, 0)
    .to(parts.corePlate.position, { z: -0.52 }, 0)
    .to(parts.gimbalRing.rotation, { z: Math.PI * 0.48 }, 0)
    .to(parts.fastenerArray.position, { z: 0.36 }, 0)
    .to(parts.shieldArc.position, { x: -0.18, z: 0.78 }, 0);

  if (shadowPlane) {
    tl.to(shadowPlane.position, { x: act2X }, 0);
  }

  // Act 02 -> Act 03: Reassemble and frame left for Live Material Lab.
  const act3X = isPortrait ? 0 : -0.95;
  const act3Y = isPortrait ? 0.22 : 0;

  tl.to(artifactGroup.position, { x: act3X, y: act3Y, z: 0 }, 1)
    .to(artifactGroup.rotation, { x: 0.06, y: Math.PI * 1.04, z: 0 }, 1)
    .to(camera.position, { z: Math.max(4.2, baseCameraZ - 0.55) }, 1)
    .to(parts.corePlate.position, { z: 0 }, 1)
    .to(parts.gimbalRing.rotation, { z: Math.PI * 0.12 }, 1)
    .to(parts.fastenerArray.position, { z: 0 }, 1)
    .to(parts.shieldArc.position, { x: 0, z: 0.26 }, 1);

  if (shadowPlane) {
    tl.to(shadowPlane.position, { x: act3X }, 1);
  }

  // Act 03 -> Act 04: Recede cleanly above/behind the Capsule Drop 04 grid.
  tl.to(artifactGroup.position, { x: 0, y: 1.4, z: -1.8 }, 2)
    .to(artifactGroup.rotation, { x: 0.22, y: Math.PI * 1.65, z: 0 }, 2)
    .to(camera.position, { z: baseCameraZ }, 2);

  if (shadowPlane) {
    tl.to(shadowPlane.position, { x: 0 }, 2).to(shadowPlane.material, { opacity: 0.16 }, 2);
  }

  // Act 04 -> Act 05: Settle softly behind Vault & Lookbook footer.
  tl.to(artifactGroup.position, { x: 0, y: 0.65, z: -2.4 }, 3).to(
    artifactGroup.rotation,
    { x: 0.1, y: Math.PI * 2.1, z: 0 },
    3
  );

  return {
    timeline: tl,
    destroy: () => {
      tl.scrollTrigger?.kill();
      tl.kill();
      for (const st of triggers) st.kill();
    },
  };
}
