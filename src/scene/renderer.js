// Renderer, camera, environment and the cinematic post stack (AO, bloom, tone mapping, vignette, grain).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {
  EffectComposer, RenderPass, EffectPass, BloomEffect, VignetteEffect, NoiseEffect,
  ToneMappingEffect, ToneMappingMode, BlendFunction, SMAAEffect, OutlineEffect,
} from 'postprocessing';
import { N8AOPostPass } from 'n8ao';

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch {
    return false;
  }
}

/** quality: 'high' | 'low' (phones, weak GPUs) */
export function createRenderer(container, { quality = 'high' } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', stencil: false });
  const maxDpr = quality === 'high' ? 2 : 1.25;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping; // tone mapping happens in the post stack
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  container.appendChild(renderer.domElement);
  RectAreaLightUniformsLib.init();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#050404');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.1; // just enough for reflections on metal and glossy vinyl

  const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.02, 30);

  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });
  composer.addPass(new RenderPass(scene, camera));

  let ao = null;
  if (quality === 'high') {
    ao = new N8AOPostPass(scene, camera, 1, 1);
    Object.assign(ao.configuration, {
      aoRadius: 0.12, distanceFalloff: 0.6, intensity: 2.6, color: new THREE.Color('#000000'),
      screenSpaceRadius: false, halfRes: true,
    });
    ao.setQualityMode('Medium');
    composer.addPass(ao);
  }

  const bloom = new BloomEffect({ intensity: 0.9, luminanceThreshold: 0.55, luminanceSmoothing: 0.25, mipmapBlur: true, radius: 0.7 });
  const tone = new ToneMappingEffect({ mode: ToneMappingMode.AGX });
  const vignette = new VignetteEffect({ offset: 0.32, darkness: 0.62 });
  const noise = new NoiseEffect({ premultiply: true, blendFunction: BlendFunction.SCREEN });
  noise.blendMode.opacity.value = 0.035;
  const outline = new OutlineEffect(scene, camera, {
    blendFunction: BlendFunction.SCREEN, edgeStrength: 2.4, pulseSpeed: 0, visibleEdgeColor: 0xffc27a,
    hiddenEdgeColor: 0x000000, blur: true, xRay: false,
  });
  outline.blurPass.kernelSize = 2;
  composer.addPass(new EffectPass(camera, new SMAAEffect()));
  composer.addPass(new EffectPass(camera, bloom, tone, outline, vignette, noise));

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    // keep the desk's width in frame on narrow (portrait) screens
    camera.fov = camera.aspect < 1 ? 64 : camera.aspect < 1.4 ? 54 : 46;
    camera.updateProjectionMatrix();
  }
  resize();

  return { renderer, scene, camera, composer, resize, render: (dt) => composer.render(dt), effects: { bloom, vignette, ao, outline } };
}
