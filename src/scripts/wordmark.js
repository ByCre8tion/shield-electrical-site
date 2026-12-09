/* Particle wordmark above the footer: SHIELD drawn in fine grey particles, wired like a live circuit.
   - Power on: when it first comes into view the particles settle into the letters from left to right.
   - Live: settled letters, nothing moving on their own.
   - Phones: the same warm lens sweeps across the word by itself every few seconds.
   - Cursor: under a soft warm bloom, dots near it ease aside and glow yellow, leaving a short warm trail, then spring home and cool.
     The letters never tear. Reduced motion: one still frame, fully assembled. */
import { stage, seeded, finePointer } from './stage.js';

const LENS = 150;           // cursor glow radius in px

export function initWordmarks() {
  document.querySelectorAll('[data-wordmark]').forEach((cv) => {
    let parts = [], edges = [], born = -1, lensX = -9999, lensY = -9999, lensOn = 0;
        // a soft warm glow that follows the pointer: a page element, not canvas pixels, so it fades out
    // on its own instead of stopping at the canvas edge
    const bloom = document.createElement('div');
    bloom.className = 'wm-bloom'; bloom.setAttribute('aria-hidden', 'true');
    cv.insertAdjacentElement('afterend', bloom);

    const ease = (x) => x * x * (3 - 2 * x);
    stage(cv, {
      maxDpr: 2, fps: 60,
      build(st) {
        const { w, h } = st, off = document.createElement('canvas'), o = off.getContext('2d', { willReadFrequently: true });
        off.width = Math.round(w); off.height = Math.round(h);
        const fs = Math.min(h * 1.05, w * .22);
        o.font = `600 ${fs}px "Sora Variable", Sora, system-ui, sans-serif`; o.textAlign = 'center'; o.textBaseline = 'middle';
        o.fillStyle = '#fff'; o.fillText('SHIELD', w / 2, h * .55);
        const img = o.getImageData(0, 0, off.width, off.height).data, W = off.width;
        const on = (x, y) => x >= 0 && y >= 0 && x < W && y < off.height && img[(y * W + x) * 4 + 3] > 128;
        const gap = w < 700 ? 3 : 4, rnd = seeded(7);
        let minX = W, maxX = 0;
        parts = [];
        for (let y = 0; y < off.height; y += gap) for (let x = 0; x < off.width; x += gap) {
          // a little jitter so it reads as dust, not a dot matrix
          const jx = Math.round(x + (rnd() - .5) * gap * .7), jy = Math.round(y + (rnd() - .5) * gap * .7);
          if (!on(jx, jy)) continue;
          // dots on the edge of a letter are brighter, so the shapes stay crisp
          const edge = !on(jx - gap, jy) || !on(jx + gap, jy) || !on(jx, jy - gap) || !on(jx, jy + gap);
          parts.push({
            hx: jx, hy: jy, x: jx, y: jy, vx: 0, vy: 0,
            a: edge ? .62 + rnd() * .25 : .18 + rnd() * .3,
            r: edge ? 1.5 : 1.15 + rnd() * .35,
            edge, heat: 0, sx: (rnd() - .5) * 220, sy: (rnd() - .2) * 160, ph: rnd() * Math.PI * 2,
          });
          if (jx < minX) minX = jx; if (jx > maxX) maxX = jx;
        }
        parts.minX = minX; parts.maxX = maxX;
        edges = parts.filter((p) => p.edge);
        // start scattered until the first visible frame plays the power on
        if (born < 0) for (const p of parts) { p.x = p.hx + p.sx; p.y = p.hy + p.sy; }
      },
      draw(st, still) {
        const { ctx, t } = st, dt = Math.min(st.dt, 1 / 20);
        if (still) {
          for (const p of parts) { ctx.globalAlpha = p.a * .6; ctx.fillStyle = '#EDEDED'; ctx.fillRect(p.hx, p.hy, p.r, p.r); }
          ctx.globalAlpha = 1; return;
        }
        if (born < 0) born = t;
        const life = t - born, span = (parts.maxX - parts.minX) || 1;

        // phones have no cursor: after the letters settle, the warm lens sweeps across the word on its own,
        // once every 6.5 seconds (left to right in about 2.6s, then rests)
        if (!finePointer && life > 2.2) {
          const k = ((life - 2.2) % 6.5) / 2.6;
          st.inside = k < 1;
          if (st.inside) { st.px = parts.minX - 40 + (parts.maxX - parts.minX + 80) * k; st.py = st.h * (.5 + Math.sin(k * Math.PI) * .08); }
        }
        // the lens eases toward the pointer, so fast moves feel smooth
        lensOn += ((st.inside ? 1 : 0) - lensOn) * (1 - Math.exp(-dt * 5));
        const follow = lensX < -9000 ? 1 : 1 - Math.exp(-dt * 9);
        if (st.inside) { lensX += (st.px - lensX) * follow; lensY += (st.py - lensY) * follow; }

        for (const p of parts) {
          // power on: each dot is released a moment after the one to its left
          const rel = Math.min(1, Math.max(0, (life - (p.hx - parts.minX) / span * 1.1) / .9));
          let tx = p.hx, ty = p.hy;
          if (rel < 1) { const e = 1 - Math.pow(1 - rel, 3); tx = p.hx + p.sx * (1 - e); ty = p.hy + p.sy * (1 - e); }

          // quiet breathing so the word is never perfectly frozen
          tx += Math.sin(t * .9 + p.ph) * .35; ty += Math.cos(t * .7 + p.ph) * .35;

          // cursor lens: a capped, smooth push away from the pointer
          let warm = 0;
          if (lensOn > .01) {
            const dx = p.hx - lensX, dy = p.hy - lensY, d = Math.hypot(dx, dy);
            if (d < LENS) {
              const k = 1 - d / LENS, f = k * k * lensOn;
              tx += (dx / (d || 1)) * f * 12; ty += (dy / (d || 1)) * f * 12;
              warm = Math.pow(k, 1.3) * lensOn;
            }
          }

          // spring toward the target, close to critically damped: no wobble, no tearing
          // (per second, so it moves the same at any frame rate)
          p.vx += ((tx - p.x) * 123 - p.vx * 11.4) * dt; p.vy += ((ty - p.y) * 123 - p.vy * 11.4) * dt;
          p.x += p.vx * dt; p.y += p.vy * dt;

          // heat rises fast under the pointer and cools over about half a second: a warm trail
          p.heat += (warm - p.heat) * (warm > p.heat ? 1 - Math.exp(-dt * 20) : Math.min(1, dt * 2.6));

          const a = p.a * (.55 + .45 * rel) * (rel > 0 ? 1 : .0);
          if (p.heat > .03) {
            // halo first, then a bright core, so every lit dot blooms like a sodium lamp
            const h = p.heat, r = p.r + h * 1.4, hr = r * 3.2;
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = h * .22; ctx.fillStyle = '#F2CF4A';
            ctx.fillRect(p.x - hr / 2 + p.r / 2, p.y - hr / 2 + p.r / 2, hr, hr);
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = Math.min(1, a + h);
            ctx.fillStyle = h > .5 ? '#FFE68A' : '#F2CF4A';
            ctx.fillRect(p.x - (r - p.r) / 2, p.y - (r - p.r) / 2, r, r);
          } else {
            ctx.globalAlpha = a * .62; ctx.fillStyle = '#EDEDED';
            ctx.fillRect(p.x, p.y, p.r, p.r);
          }
        }
        ctx.globalAlpha = 1;

        // the soft bloom lives outside the canvas (see bloom below), so its edge is never cut off
        if (lensOn > .02) {
          bloom.style.opacity = lensOn.toFixed(3);
          bloom.style.transform = `translate(${cv.offsetLeft + lensX}px,${cv.offsetTop + lensY}px) translate(-50%,-50%)`;
        } else if (bloom.style.opacity !== '0') bloom.style.opacity = '0';
      },
    });
  });
}
