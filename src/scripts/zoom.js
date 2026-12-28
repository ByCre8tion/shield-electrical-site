/* Photo zoom: a tapped photo grows out of its own tile to full size and goes back into it on close.
   The outline arches a little on the way and is straight again when it lands. Closing is faster than
   opening. One progress value drives everything, so closing halfway simply runs back from there.
   Reduced motion: a plain fade, nothing travels. */
const OPEN = 340, CLOSE = 190;
const ease = (k) => 1 - Math.pow(1 - k, 3);
const mix = (a, b, p) => a + (b - a) * p;
const TILE = [1, 1.12, .82]; /* grayscale, contrast, brightness of a photo at rest (see .photo img) */

let box, shade, pic, closeBtn, now = null;

function build() {
  box = document.createElement('dialog');
  box.className = 'pz'; box.setAttribute('aria-label', 'Photo');
  box.innerHTML = '<div class="pz-shade"></div><img class="pz-img" alt="" /><button class="pz-x" type="button" aria-label="Close photo"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>';
  document.body.append(box);
  shade = box.querySelector('.pz-shade'); pic = box.querySelector('.pz-img'); closeBtn = box.querySelector('.pz-x');
  box.addEventListener('click', () => run(0));
  box.addEventListener('cancel', (e) => { e.preventDefault(); run(0); });
  box.addEventListener('close', () => { if (!box.open) done(); }); /* closed by the browser itself */
  /* The page behind stays put without hiding its scrollbar, so nothing shifts. Pinch zoom still works. */
  box.addEventListener('wheel', (e) => { if (!e.ctrlKey) e.preventDefault(); }, { passive: false });
  box.addEventListener('touchmove', (e) => { if (e.touches.length === 1 && (window.visualViewport?.scale || 1) <= 1.01) e.preventDefault(); }, { passive: false });
  box.addEventListener('keydown', (e) => { if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) e.preventDefault(); });
  addEventListener('resize', () => { if (now) { fit(); draw(); } });
}

/* Where the photo lands: as big as the screen allows, without blowing up a small file */
function fit() {
  const { img } = now, pad = innerWidth < 700 ? 16 : 40;
  const W = img.naturalWidth || 4, H = img.naturalHeight || 3;
  const k = Math.min((innerWidth - pad * 2) / W, (innerHeight - pad * 2) / H, 1.3);
  now.w = W * k; now.h = H * k; now.x = (innerWidth - now.w) / 2; now.y = (innerHeight - now.h) / 2;
  pic.style.width = `${now.w}px`; pic.style.height = `${now.h}px`;
}

function draw() {
  const { p, fade, frame, w, h, x, y, from } = now;
  shade.style.opacity = closeBtn.style.opacity = p;
  if (fade) { pic.style.opacity = p; pic.style.transform = `translate(${x}px,${y}px)`; return; }
  pic.style.filter = p === 1 ? 'none' : `grayscale(${mix(from[0], 0, p)}) contrast(${mix(from[1], 1, p)}) brightness(${mix(from[2], 1, p)})`;
  if (p === 1) { pic.style.transform = `translate(${x}px,${y}px)`; pic.style.clipPath = ''; return; }
  /* the window on screen right now, between the tile and the full photo */
  const t = frame.getBoundingClientRect();
  const X = mix(t.left, x, p), Y = mix(t.top, y, p), W = mix(t.width, w, p), H = mix(t.height, h, p);
  /* the photo covers that window, centred, the same way object-fit: cover does in the tile */
  const s = Math.max(W / w, H / h), ix = X + (W - w * s) / 2, iy = Y + (H - h * s) / 2;
  pic.style.transform = `translate(${ix}px,${iy}px) scale(${s})`;
  /* the outline in the photo's own pixels: the middle arches up, the sides pull in a touch */
  const l = (X - ix) / s, top = (Y - iy) / s, r = l + W / s, b = top + H / s;
  const arc = Math.sin(Math.PI * p) * Math.min(W, H) * .062 / s, side = arc * .35, c = now.radius / s, m = (l + r) / 2, v = (top + b) / 2;
  pic.style.clipPath = `path("M${l + c} ${top + arc}Q${m} ${top - arc} ${r - c} ${top + arc}Q${r} ${top + arc} ${r} ${top + arc + c}Q${r - side * 2} ${v} ${r} ${b - c}Q${r} ${b} ${r - c} ${b}Q${m} ${b - arc * 2} ${l + c} ${b}Q${l} ${b} ${l} ${b - c}Q${l + side * 2} ${v} ${l} ${top + arc + c}Q${l} ${top + arc} ${l + c} ${top + arc}Z")`;
}

function run(to) {
  if (!now || now.to === to) return;
  now.to = to; cancelAnimationFrame(now.raf);
  if (now.p === 1) now.from = TILE; /* opened from a hovered tile, goes back to a resting one */
  const a = now.p, ms = (now.fade ? (to ? 160 : 100) : to ? OPEN : CLOSE) * Math.abs(to - a);
  let t0 = 0;
  const tick = (t) => {
    t0 ||= t;
    const k = ms ? Math.min(1, (t - t0) / ms) : 1;
    now.p = k === 1 ? to : mix(a, to, ease(k)); draw();
    if (k < 1) now.raf = requestAnimationFrame(tick); else if (!to) { done(); box.close(); }
  };
  now.raf = requestAnimationFrame(tick);
}

function done() {
  if (!now) return;
  cancelAnimationFrame(now.raf); now.frame.style.visibility = ''; now = null; /* the tile is back before the copy goes */
  pic.removeAttribute('src'); pic.removeAttribute('style');
}

function open(frame) {
  const img = frame.querySelector('img');
  if (!img || !img.naturalWidth) return;
  if (!box) build();
  if (now) return;
  const f = getComputedStyle(img).filter.match(/grayscale\(([\d.]+)\) contrast\(([\d.]+)\) brightness\(([\d.]+)\)/);
  now = { frame, img, p: 0, to: 0, raf: 0, from: f ? f.slice(1).map(Number) : TILE, radius: parseFloat(getComputedStyle(frame).borderTopLeftRadius) || 0, fade: matchMedia('(prefers-reduced-motion: reduce)').matches };
  pic.alt = img.alt; pic.src = img.currentSrc || img.src;
  pic.style.borderRadius = `${now.radius}px`;
  fit(); draw(); box.showModal();
  const mine = now;
  /* the tile goes empty only once the copy is ready to be painted on top of it */
  pic.decode().catch(() => {}).then(() => {
    if (now !== mine) return;
    if (!mine.fade) frame.style.visibility = 'hidden';
    run(1);
  });
}

export function initZoom() {
  document.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => open(b.parentElement.querySelector('.photo'))));
}
