// Pure HTML renderers for the text-first Projects section (no JS needed on these pages).
import { SITE } from '../src/content/projects.js';

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function shell({ title, description, body, path }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:image" content="/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${esc(path)}">
<link rel="stylesheet" href="/css/site.css">
</head>
<body>
<header class="top">
  <a class="brand" href="/"><span class="brand-name">${esc(SITE.name)}</span><span class="brand-title">${esc(SITE.title)}</span></a>
  <nav aria-label="Main">
    <a class="btn btn-primary" href="/projects/">Projects</a>
    <a class="btn" href="${esc(SITE.resume)}" download>Résumé</a>
    <a class="btn" href="mailto:${esc(SITE.email)}">Contact</a>
  </nav>
</header>
<main>
${body}
</main>
<footer class="foot">
  <a href="/">Back to the desk</a> · <a href="${esc(SITE.linkedin)}">LinkedIn</a> · <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>
</footer>
</body>
</html>
`;
}

function chips(stack) {
  return `<ul class="chips">${stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`;
}

export function renderProjectsIndex(projects) {
  const cards = projects
    .map(
      (p) => `<article class="card">
  <div class="card-head">
    <h2><a href="/projects/${p.slug}/">${esc(p.title)}</a></h2>
    <span class="role">${esc(p.role)}</span>
  </div>
  <p class="hook">${esc(p.hook)}</p>
  ${chips(p.stack)}
  <p class="result"><span>Result</span> ${esc(p.result)}</p>
  <div class="card-actions">
    <a class="btn" href="/projects/${p.slug}/">Read case study</a>
    <a class="btn btn-ghost" href="/#${p.slug}">Experience it on the desk →</a>
  </div>
</article>`,
    )
    .join('\n');
  return shell({
    title: `Projects — ${SITE.name}`,
    description: `${SITE.name}, ${SITE.title}. Hardware and AI projects: edge AI, FPGA DSP, EV charging, gesture control, local AI.`,
    path: '/projects/',
    body: `<section class="intro">
  <p class="eyebrow">Projects</p>
  <h1>Hardware that thinks.</h1>
  <p class="lede">Six things I've built, from chip logic to edge AI to a shipped product. Each one also lives as an object on <a href="/">my desk</a>.</p>
</section>
<section class="cards">
${cards}
</section>`,
  });
}

export function renderCaseStudy(p) {
  return shell({
    title: `${p.title} — ${SITE.name}`,
    description: p.hook,
    path: `/projects/${p.slug}/`,
    body: `<article class="case">
  <p class="eyebrow"><a href="/projects/">Projects</a> / ${esc(p.object)}</p>
  <h1>${esc(p.title)}</h1>
  <p class="lede">${esc(p.hook)}</p>
  <dl class="facts">
    <div><dt>Role</dt><dd>${esc(p.role)}</dd></div>
    <div><dt>Result</dt><dd>${esc(p.result)}</dd></div>
  </dl>
  ${chips(p.stack)}
  <a class="btn btn-primary experience" href="/#${p.slug}">Experience it on the desk →</a>
  <div class="prose">
    ${p.body.map((para) => `<p>${esc(para)}</p>`).join('\n    ')}
  </div>
</article>`,
  });
}
