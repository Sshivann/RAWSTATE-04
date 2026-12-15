import * as THREE from 'three';

const INTERACTIVE_SELECTOR =
  'button, a, input, select, textarea, .drawer, .modal, .ui-interactive, #lab-drag-zone, .lab-drag-zone';

/**
 * Return true if the DOM event target belongs to interactive UI chrome that must stay unblocked.
 */
export function isInteractiveTarget(target) {
  if (!target || typeof target.closest !== 'function') return false;
  return Boolean(target.closest(INTERACTIVE_SELECTOR));
}

/**
 * Normalize viewport pixel coordinates into WebGL NDC [-1, 1].
 */
export function normalizePointer(clientX, clientY, width, height) {
  const safeW = width > 0 ? width : 1;
  const safeH = height > 0 ? height : 1;
  return {
    x: (clientX / safeW) * 2 - 1,
    y: -(clientY / safeH) * 2 + 1,
  };
}

/**
 * Walk up obj.parent to resolve the enclosing sub-assembly's hotspotId.
 */
export function findHotspotId(object) {
  let current = object;
  while (current) {
    if (current.userData && typeof current.userData.hotspotId === 'string') {
      return current.userData.hotspotId;
    }
    current = current.parent;
  }
  return null;
}

/**
 * Wire cursor parallax, window-routed raycasting, mobile tap inspection, and horizontal lab drag.
 */
export function createInteractions({
  camera,
  rig,
  interactables = [],
  hoverTarget = () => {},
  labDragZone = null,
  reducedMotion = false,
  onHotspotSelect = null,
}) {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2(10, 10);
  const pointer = { x: 0, y: 0 };

  let targetYaw = 0;
  let dragging = false;
  let lastDragX = 0;
  let downPoint = null;

  function onPointerMove(e) {
    const w = window.innerWidth || 1440;
    const h = window.innerHeight || 900;
    const ndc = normalizePointer(e.clientX, e.clientY, w, h);

    pointer.x = ndc.x;
    pointer.y = ndc.y;

    // Allow direct horizontal drag orbit on open 3D hero/deconstruct canvas once drag exceeds tap jitter.
    if (downPoint && !dragging) {
      const moved = Math.hypot(e.clientX - downPoint.x, e.clientY - downPoint.y);
      if (moved >= 5) {
        const dx = e.clientX - downPoint.lastX;
        targetYaw += dx * 0.0085;
      }
      downPoint.lastX = e.clientX;
    }

    if (isInteractiveTarget(e.target)) {
      mouse.set(10, 10);
    } else {
      mouse.set(ndc.x, ndc.y);
    }
  }

  function onPointerDown(e) {
    if (dragging || isInteractiveTarget(e.target)) {
      downPoint = null;
      return;
    }
    downPoint = { x: e.clientX, y: e.clientY, lastX: e.clientX };
  }

  function onPointerUp(e) {
    if (!downPoint) return;
    const moved = Math.hypot(e.clientX - downPoint.x, e.clientY - downPoint.y);
    downPoint = null;
    if (moved >= 5 || isInteractiveTarget(e.target)) return;

    const w = window.innerWidth || 1440;
    const h = window.innerHeight || 900;
    const ndc = normalizePointer(e.clientX, e.clientY, w, h);
    mouse.set(ndc.x, ndc.y);

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(interactables, true);
    const hitId = hits.length ? findHotspotId(hits[0].object) : null;
    if (hitId && typeof onHotspotSelect === 'function') {
      onHotspotSelect(hitId);
    }
  }

  function onLabPointerDown(e) {
    if (e.isPrimary === false) return;
    e.stopPropagation();
    downPoint = null;
    dragging = true;
    lastDragX = e.clientX;
    labDragZone?.classList.add('is-dragging');
  }

  function onLabPointerMove(e) {
    if (!dragging) return;
    const deltaX = e.clientX - lastDragX;
    lastDragX = e.clientX;
    targetYaw += deltaX * 0.01;
  }

  function onLabPointerUp() {
    if (!dragging) return;
    dragging = false;
    labDragZone?.classList.remove('is-dragging');
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });

  if (labDragZone) {
    labDragZone.addEventListener('pointerdown', onLabPointerDown);
    window.addEventListener('pointermove', onLabPointerMove, { passive: true });
    window.addEventListener('pointerup', onLabPointerUp);
    window.addEventListener('pointercancel', onLabPointerUp);
  }

  function update(dt) {
    const safeDt = Math.min(Math.max(dt || 0.016, 0), 0.1);
    const { damp } = THREE.MathUtils;

    if (reducedMotion) {
      rig.rotation.x = 0;
      rig.rotation.y = damp(rig.rotation.y, targetYaw, 6, safeDt);
    } else {
      rig.rotation.y = damp(rig.rotation.y, pointer.x * 0.36 + targetYaw, 4.5, safeDt);
      rig.rotation.x = damp(rig.rotation.x, -pointer.y * 0.24, 4.5, safeDt);
    }

    if (mouse.x > 5) {
      hoverTarget(null);
      if (document.body.style.cursor === 'pointer') {
        document.body.style.cursor = '';
      }
      return;
    }

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(interactables, true);
    const hitObj = hits.length ? hits[0].object : null;
    const hotspotId = hitObj ? findHotspotId(hitObj) : null;

    hoverTarget(hotspotId ? hitObj : null);
    document.body.style.cursor = hotspotId ? 'pointer' : '';
  }

  function destroy() {
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    if (labDragZone) {
      labDragZone.removeEventListener('pointerdown', onLabPointerDown);
      window.removeEventListener('pointermove', onLabPointerMove);
      window.removeEventListener('pointerup', onLabPointerUp);
      window.removeEventListener('pointercancel', onLabPointerUp);
    }
    hoverTarget(null);
    document.body.style.cursor = '';
  }

  return {
    update,
    getManualYaw: () => targetYaw,
    destroy,
  };
}
