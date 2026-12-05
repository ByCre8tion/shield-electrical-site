/* Section finder for design reviews (dev only, never loaded by the live site unless ?sections is in the URL).
   Every page is split into numbered blocks: the sections inside <main>, then the footer.
   - Open any page with ?sections to see a badge on each block: "03 Homes and businesses...".
   - current() tells which block sits in the middle of the screen, so "this section" can be found
     from whatever the person is looking at. The Shot button (tools/site-shot) uses the same numbering. */

const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

function nameOf(el) {
  if (el.dataset.section) return el.dataset.section;
  const by = el.getAttribute('aria-labelledby');
  if (by) { const h = document.getElementById(by); if (h) return clean(h.textContent); }
  if (el.getAttribute('aria-label')) return clean(el.getAttribute('aria-label'));
  if (el.matches('footer, .foot')) return 'Footer';
  const h = el.querySelector('h1, h2'); if (h) return clean(h.textContent);
  return clean(el.className.split(' ')[0]) || el.tagName.toLowerCase();
}

export function list() {
  const main = document.querySelector('main');
  const blocks = [...(main ? main.children : [])].filter((el) => !el.matches('script, style, template') && el.getBoundingClientRect().height > 40);
  const foot = document.querySelector('body > footer, .foot'); if (foot) blocks.push(foot);
  return blocks.map((el, i) => {
    const r = el.getBoundingClientRect();
    return { n: i + 1, id: String(i + 1).padStart(2, '0'), name: nameOf(el).slice(0, 60), top: Math.round(r.top + scrollY), height: Math.round(r.height), el };
  });
}

/* The block under the middle of the viewport (what someone means by "this section") */
export function current() {
  const mid = scrollY + innerHeight / 2, all = list();
  const hit = all.find((b) => mid >= b.top && mid < b.top + b.height) || all[all.length - 1];
  const strip = ({ el, ...b }) => b;
  return { path: location.pathname, width: innerWidth, scrollY: Math.round(scrollY), section: hit && strip(hit), all: all.map(strip) };
}

export function showBadges() {
  document.querySelectorAll('.sx-badge').forEach((b) => b.remove());
  const css = document.getElementById('sx-css') || Object.assign(document.createElement('style'), { id: 'sx-css' });
  css.textContent = '.sx-host{position:relative}.sx-badge{position:absolute;left:12px;top:12px;z-index:80;padding:6px 10px;border-radius:8px;background:#F2CF4A;color:#141208;font:600 12px/1.2 "JetBrains Mono",monospace;pointer-events:none;box-shadow:0 2px 10px rgba(0,0,0,.5)}';
  document.head.appendChild(css);
  for (const b of list()) {
    if (getComputedStyle(b.el).position === 'static') b.el.classList.add('sx-host');
    const tag = document.createElement('span'); tag.className = 'sx-badge'; tag.textContent = `${b.id} ${b.name}`;
    b.el.appendChild(tag);
  }
}

if (typeof window !== 'undefined') window.__sections = { list, current, showBadges };
