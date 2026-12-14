// Bootstrap: renderer, scene, props, interaction, realms, routing.
import './styles.css';
import * as THREE from 'three';
import { createRenderer, webglAvailable } from './scene/renderer.js';
import { createRoom } from './scene/room.js';
import { createMonitor } from './scene/props/monitor.js';
import { createMacStudio, createPi } from './scene/props/computers.js';
import { createKeyboard, createMouse, createHeadphones, createPhone } from './scene/props/peripherals.js';
import { createBear, createFigurine, createSpeaker } from './scene/props/figures.js';
import { createLamp } from './scene/props/lamp.js';
import { createDjFpga, createDock } from './scene/props/addons.js';
import { createCameraRig } from './interaction/cameraRig.js';
import { createPicker } from './interaction/picker.js';
import { createHud } from './ui/hud.js';
import { createRouter } from './router.js';
import { SITE, slugs, bySlug } from './content/projects.js';
import { createPanel } from './realms/panel.js';
import { enterIris } from './realms/iris.js';
import { enterSynth } from './realms/synth.js';
import { enterAiLab, enterShiftkom, enterSports, enterJuise } from './realms/stubs.js';

const REALMS = { iris: enterIris, synth: enterSynth, 'ai-lab': enterAiLab, shiftkom: enterShiftkom, sports: enterSports, juise: enterJuise };

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const progress = (p, text) => {
  $('loader-fill').style.width = `${Math.round(p * 100)}%`;
  if (text) $('loader-text').textContent = text;
};
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

async function boot() {
  $('contact-link').href = `mailto:${SITE.email}`;
  if (!webglAvailable()) {
    $('loader').hidden = true;
    $('nogl').hidden = false;
    return;
  }
  progress(0.1, 'Loading fonts…');
  await Promise.all([
    document.fonts.load('400 100px "Instrument Serif"'),
    document.fonts.load('italic 400 100px "Instrument Serif"'),
    document.fonts.load('500 30px Inter'),
    document.fonts.load('400 30px "JetBrains Mono"'),
  ]).catch(() => {});

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const quality = matchMedia('(max-width: 760px), (pointer: coarse)').matches ? 'low' : 'high';
  const R = createRenderer(stage, { quality });
  const { scene, camera } = R;

  progress(0.25, 'Building the room…');
  await nextFrame();
  scene.add(createRoom());
  const monitor = createMonitor();
  monitor.draw();
  scene.add(monitor.group);

  progress(0.5, 'Placing things on the desk…');
  await nextFrame();
  const mac = createMacStudio(), pi = createPi(), phone = createPhone(), bear = createBear(), figurine = createFigurine();
  const lamp = createLamp(), dj = createDjFpga(), dock = createDock();
  scene.add(mac, pi, phone, bear, figurine, createKeyboard(), createMouse(), createHeadphones(), createSpeaker(), lamp.group, dj.group, dock.group);
  scene.traverse((o) => {
    if (o.isMesh && o.material && o.material.map) o.material.map.anisotropy = quality === 'high' ? 8 : 2;
    if (o.isLight && o.castShadow && quality === 'low') o.shadow.mapSize.set(512, 512);
  });

  progress(0.75, 'Warming up the lights…');
  await nextFrame();
  R.renderer.compile(scene, camera);

  // ---------------------------------------------------------------- shared state the realms use
  let lampTarget = 1;
  const phoneRest = { pos: phone.position.clone(), quat: phone.quaternion.clone() };
  const phoneUp = {
    pos: new THREE.Vector3(0.0, 1.16, 0.62), // ~0.25 m in front of the shiftkom camera, on its axis
    quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 - 0.25, -0.06, 0)),
  };
  let phoneK = 0, phoneTarget = 0;
  const ctx = {
    reducedMotion, monitor, lamp, dj, pi, phone, figurine, dock, bear,
    setLamp: (t) => { lampTarget = t; },
    lampLevel: () => lamp.level,
    liftPhone: (on) => { phoneTarget = on ? 1 : 0; },
    picker: null,
  };

  const rig = createCameraRig(camera, { reducedMotion });
  const panel = createPanel($('panel'), { onClose: () => closeRealm() });
  const hint = $('hint');
  if (matchMedia('(hover: none)').matches) hint.querySelector('span').textContent = 'Tap anything.';
  const roots = [figurine, dj.group, dock.group, pi, mac, phone, monitor.webcam, bear];

  const picker = createPicker({
    camera, dom: R.renderer.domElement, roots, outline: R.effects.outline, labelEl: $('label'),
    onSelect: (slug) => select(slug),
    onHover: (slug) => { if (slug) hint.classList.add('gone'); },
  });
  ctx.picker = picker;
  const hud = createHud($('hotspots'), { roots, picker, onSelect: (slug) => select(slug) });

  const router = createRouter({
    slugs,
    onChange: (slug) => {
      if (slug) return openRealm(slug, { fromRouter: true });
      if (location.hash) router.replace(null); // typed an unknown hash: stay on the desk, tidy the URL
      closeRealm({ fromRouter: true });
    },
  });

  // ---------------------------------------------------------------- realms
  let realm = null, realmSlug = null;

  function select(slug) {
    if (slug === 'bear') return bearEgg();
    if (slug === 'webcam') return openRealm('iris', { fromWebcam: true });
    openRealm(slug);
  }

  function openRealm(slug, { fromRouter = false, fromWebcam = false } = {}) {
    if (!REALMS[slug]) return;
    if (realm && realmSlug === slug && !fromWebcam) return;
    if (realm) { realm.exit(); realm = null; }
    if (!fromRouter) router.go(slug);
    realmSlug = slug;
    picker.setEnabled(false);
    hud.setEnabled(false);
    hint.classList.add('gone');
    hideToast();
    const slot = panel.show(bySlug[slug]);
    realm = REALMS[slug](slot, ctx, { fromWebcam });
    rig.flyTo(slug);
    rig.setPanelShift(...panel.cover());
  }

  function closeRealm({ fromRouter = false } = {}) {
    if (!realm) return;
    // Leaving pushes a desk entry rather than calling history.back(): Back then reopens the realm,
    // and a late popstate can never close a realm opened in the meantime.
    if (!fromRouter) router.go(null);
    realm.exit();
    realm = null;
    realmSlug = null;
    panel.hide();
    rig.setPanelShift(0);
    rig.flyTo('desk');
    picker.setEnabled(true);
    hud.setEnabled(true);
  }

  // ---------------------------------------------------------------- the GAME OVER bear
  let toast = null, toastTimer = 0, blinkT = -1;
  const eyeScale = bear.userData.eyes.map((e) => e.scale.y);
  function hideToast() {
    if (!toast) return;
    toast.remove();
    toast = null;
    clearTimeout(toastTimer);
  }
  function bearEgg() {
    blinkT = 0;
    hideToast();
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = '<span>GAME OVER</span><button class="btn btn-small btn-primary" type="button">Play again?</button>';
    toast.querySelector('button').addEventListener('click', () => { hideToast(); playIntro(); });
    document.body.appendChild(toast);
    toastTimer = setTimeout(hideToast, 7000);
  }

  function playIntro() {
    if (reducedMotion) { rig.jumpTo('desk'); return; }
    rig.jumpTo('intro');
    hint.classList.add('gone');
    rig.flyTo('desk', { duration: 2.8 }).then(() => { if (!realm && rig.view === 'desk') hint.classList.remove('gone'); });
  }

  // ---------------------------------------------------------------- input
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (toast) hideToast();
    else if (realm) closeRealm();
  });
  addEventListener('resize', () => { R.resize(); rig.setPanelShift(...panel.cover()); });

  // ---------------------------------------------------------------- start
  const deepLink = router.current();
  if (!deepLink && location.hash) router.replace(null); // unknown hash: stay on the desk, tidy the URL
  progress(1, 'Ready');
  $('loader').classList.add('done');

  if (deepLink) { rig.jumpTo('desk'); openRealm(deepLink, { fromRouter: true }); }
  else playIntro();

  const timer = new THREE.Timer();
  timer.connect(document);
  R.renderer.setAnimationLoop((t) => {
    timer.update(t);
    const dt = Math.min(timer.getDelta(), 0.1);
    rig.update(dt);
    picker.update();
    if (realm) realm.update(dt);
    dj.update(dt);
    pi.userData.fan.rotation.y += dt * (reducedMotion ? 4 : 28);

    if (Math.abs(lamp.level - lampTarget) > 0.001) {
      lamp.setOn(reducedMotion ? lampTarget : lamp.level + (lampTarget - lamp.level) * Math.min(1, dt * 2.2));
    }
    if (phoneK !== phoneTarget) {
      phoneK = reducedMotion ? phoneTarget : THREE.MathUtils.clamp(phoneK + (Math.sign(phoneTarget - phoneK) * dt) / 0.9, 0, 1);
      const k = easeInOut(phoneK);
      phone.position.lerpVectors(phoneRest.pos, phoneUp.pos, k);
      phone.position.y += Math.sin(k * Math.PI) * 0.05;
      phone.quaternion.slerpQuaternions(phoneRest.quat, phoneUp.quat, k);
    }
    if (blinkT >= 0) {
      blinkT += dt;
      const closed = (blinkT > 0.05 && blinkT < 0.17) || (blinkT > 0.32 && blinkT < 0.44);
      bear.userData.eyes.forEach((e, i) => { e.scale.y = closed ? eyeScale[i] * 0.12 : eyeScale[i]; });
      if (blinkT > 0.5) blinkT = -1;
    }
    R.render(dt);
  });

  window.__desk = {
    R, scene, camera, rig, views: rig.views, monitor, lamp, dj, pi, phone,
    openRealm, closeRealm, select,
    get realm() { return realmSlug; },
  };
}

boot();
