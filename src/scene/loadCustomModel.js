import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

// Disabled by default so no missing /models/hero.glb 404 fires in demo mode.
export const USE_EXTERNAL_GLB = false;
export const DRACO_DECODER_PATH = 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/';

/**
 * Load a Draco-compressed GLB model and auto-center/auto-scale it to targetSize.
 */
export function loadCustomModel({
  url = '/models/hero.glb',
  manager = undefined,
  targetSize = 3,
} = {}) {
  const draco = new DRACOLoader();
  draco.setDecoderPath(DRACO_DECODER_PATH);

  const loader = new GLTFLoader(manager);
  loader.setDRACOLoader(draco);

  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3()).length() || 1;
        const center = box.getCenter(new THREE.Vector3());
        model.position.sub(center);

        const wrapper = new THREE.Group();
        wrapper.add(model);
        wrapper.scale.setScalar(targetSize / size);
        draco.dispose();
        resolve(wrapper);
      },
      undefined,
      (err) => {
        draco.dispose();
        reject(err);
      }
    );
  });
}
