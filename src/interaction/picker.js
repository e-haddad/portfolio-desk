// Pointer picking: hover highlight (outline) + floating label, click to select.
import * as THREE from 'three';

/**
 * @param {{camera, dom: HTMLElement, roots: THREE.Object3D[], outline, labelEl: HTMLElement,
 *          onSelect: (slug: string) => void, onHover?: (slug: string|null) => void}} o
 */
export function createPicker({ camera, dom, roots, outline, labelEl, onSelect, onHover }) {
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hovered = null, enabled = true, pending = false, lastEvent = null, downAt = null;
  let extra = []; // realm-specific pickables (e.g. FPGA switches)
  let extraHandler = null;
  const box = new THREE.Box3(), top = new THREE.Vector3();

  const meshesOf = (root) => { const out = []; root.traverse((o) => o.isMesh && out.push(o)); return out; };

  function pick(e) {
    const r = dom.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (extra.length) {
      const hitExtra = ray.intersectObjects(extra, false)[0];
      if (hitExtra) return { extra: hitExtra.object };
    }
    if (!enabled) return null;
    const hit = ray.intersectObjects(roots, true)[0];
    return hit ? { root: hit.object.userData.hotspotRoot || null } : null;
  }

  function setHover(root) {
    if (root === hovered) return;
    hovered = root;
    outline.selection.set(root ? meshesOf(root) : []);
    dom.style.cursor = root ? 'pointer' : '';
    if (onHover) onHover(root ? root.userData.hotspot : null);
    if (root) {
      labelEl.innerHTML = labelHtml(root.userData.label);
      labelEl.classList.add('on');
    } else labelEl.classList.remove('on');
  }

  function labelHtml(label) {
    const [obj, proj] = String(label).split(' · ');
    const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    return proj ? `${esc(obj)} · <b>${esc(proj)}</b>` : esc(obj);
  }

  dom.addEventListener('pointermove', (e) => { lastEvent = e; pending = true; });
  dom.addEventListener('pointerleave', () => setHover(null));
  dom.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
  dom.addEventListener('pointerup', (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
    const p = pick(e);
    if (p && p.extra && extraHandler) return extraHandler(p.extra);
    if (p && p.root) onSelect(p.root.userData.hotspot);
  });

  return {
    /** call once per frame */
    update() {
      if (pending && lastEvent && lastEvent.pointerType !== 'touch') {
        pending = false;
        const p = pick(lastEvent);
        dom.style.cursor = p && (p.root || p.extra) ? 'pointer' : '';
        setHover(p && p.root ? p.root : null);
      }
      if (hovered) {
        box.setFromObject(hovered);
        top.set((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2).project(camera);
        const r = dom.getBoundingClientRect();
        labelEl.style.left = `${r.left + ((top.x + 1) / 2) * r.width}px`;
        labelEl.style.top = `${r.top + ((1 - top.y) / 2) * r.height}px`;
      }
    },
    setEnabled(on) { enabled = on; if (!on) setHover(null); },
    /** Highlight a hotspot programmatically (keyboard focus). */
    highlight(root) { setHover(root); },
    setExtra(objs, handler) { extra = objs; extraHandler = handler; },
  };
}
