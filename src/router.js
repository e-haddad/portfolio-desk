// Hash routing: /#iris opens the Iris realm; no hash (or an unknown one) is the desk.

export function parseHash(hash, slugs) {
  if (!hash) return null;
  const slug = String(hash).replace(/^#\/?/, '').trim();
  return slugs.includes(slug) ? slug : null;
}

/**
 * @param {{slugs: string[], onChange: (slug: string|null) => void}} opts
 * onChange fires for back/forward navigation and for the initial deep link.
 */
export function createRouter({ slugs, onChange }) {
  const current = () => parseHash(location.hash, slugs);

  window.addEventListener('popstate', () => onChange(current()));

  return {
    current,
    /** Navigate to a realm (or the desk with null) and record it in history. */
    go(slug) {
      if (slug === current()) return;
      const url = slug ? `#${slug}` : location.pathname + location.search;
      history.pushState({ slug }, '', url);
    },
    /** Replace the current entry (used when an unknown hash is cleaned up). */
    replace(slug) {
      const url = slug ? `#${slug}` : location.pathname + location.search;
      history.replaceState({ slug }, '', url);
    },
  };
}
