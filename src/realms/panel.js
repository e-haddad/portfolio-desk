// The realm panel: one layout for every project, fed by src/content/projects.js.
// The realm module fills the demo slot; everything else comes from the shared copy.
import { SITE } from '../content/projects.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/**
 * @param {HTMLElement} el  the <aside id="panel">
 * @param {{onClose: () => void}} o
 */
export function createPanel(el, { onClose }) {
  let lastFocus = null;

  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) onClose();
  });

  return {
    get open() { return !el.hidden; },
    /** Render a project and return the empty demo container for the realm to fill. */
    show(p) {
      lastFocus = document.activeElement;
      el.innerHTML = `
        <div class="panel-bar">
          <p class="eyebrow">${esc(p.object)}</p>
          <button class="btn btn-small" type="button" data-close aria-label="Back to the desk (Escape)">← Desk <kbd>Esc</kbd></button>
        </div>
        <h2 id="panel-title" tabindex="-1">${esc(p.title)}</h2>
        <p class="hook">${esc(p.hook)}</p>
        <section class="demo-slot"></section>
        <dl class="facts">
          <div><dt>Role</dt><dd>${esc(p.role)}</dd></div>
          <div><dt>Result</dt><dd>${esc(p.result)}</dd></div>
        </dl>
        <ul class="chips">${p.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        <div class="prose">${p.body.map((b) => `<p>${esc(b)}</p>`).join('')}</div>
        <div class="links">
          <a class="btn" href="/projects/${esc(p.slug)}/">Full case study</a>
          <a class="btn" href="${esc(SITE.resume)}" download>Résumé</a>
          <a class="btn btn-primary" href="mailto:${esc(SITE.email)}?subject=${encodeURIComponent(`About ${p.title}`)}">Get in touch</a>
        </div>`;
      el.setAttribute('aria-labelledby', 'panel-title');
      el.hidden = false;
      el.scrollTop = 0;
      el.querySelector('#panel-title').focus({ preventScroll: true });
      return el.querySelector('.demo-slot');
    },
    hide() {
      el.hidden = true;
      el.innerHTML = '';
      if (lastFocus && document.contains(lastFocus) && lastFocus !== document.body) lastFocus.focus({ preventScroll: true });
      lastFocus = null;
    },
    /** [x, y] pixels the panel covers: on the right (desktop) or at the bottom (phone bottom sheet). */
    cover() {
      if (el.hidden) return [0, 0];
      const r = el.getBoundingClientRect();
      return innerWidth <= 760 ? [0, innerHeight - r.top] : [innerWidth - r.left, 0];
    },
  };
}
