// Keyboard access to the desk: one button per hotspot, invisible until focused (Tab from the header).
// Focusing a button highlights the object in 3D, exactly like hovering it.

export function createHud(nav, { roots, picker, onSelect }) {
  nav.innerHTML = '';
  for (const root of roots) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = root.userData.label;
    b.addEventListener('focus', () => picker.highlight(root));
    b.addEventListener('blur', () => picker.highlight(null));
    b.addEventListener('click', () => onSelect(root.userData.hotspot));
    nav.appendChild(b);
  }
  return {
    setEnabled(on) { nav.hidden = !on; },
  };
}
