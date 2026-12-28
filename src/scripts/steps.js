/* Guided booking form: one step at a time. Validation comes from forms() in site.js (form._check). */
export function initSteps() {
  document.querySelectorAll('[data-steps]').forEach((box) => {
    const form = box.querySelector('form'); if (!form) return;
    const steps = [...form.querySelectorAll('[data-step]')];
    const back = form.querySelector('[data-back]'), next = form.querySelector('[data-next]'), send = form.querySelector('button[type=submit]');
    const note = form.querySelector('[data-step-note]');
    const notes = ['Step 1 of 2. About a minute.', 'Step 2 of 2. Then we call or text you back.'];
    let at = 1, swap = 0;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fieldsIn = (s) => [...s.querySelectorAll('input, textarea, select')].filter((f) => f.dataset.msg);
    const valid = (s) => { const bad = fieldsIn(s).filter((f) => !(form._check ? form._check(f) : true)); if (bad.length) { bad[0].focus(); return false; } return true; };
    /* user: the visitor moved, so the old step blurs out for a moment before the next one slides in */
    const go = (n, user = true) => {
      const was = at, to = Math.max(1, Math.min(steps.length, n));
      if (user && (swap || to === was)) return;
      clearTimeout(swap); swap = 0; at = to;
      box.dataset.stepAt = at;
      if (!user || still) return show(user);
      box.dataset.dir = at > was ? 'next' : 'back';
      steps[was - 1].classList.add('out');
      swap = setTimeout(() => { swap = 0; show(true); }, 110);
    };
    const show = (user) => {
      steps.forEach((s) => { s.classList.remove('out'); s.hidden = +s.dataset.step !== at; });
      box.querySelectorAll('[data-rail]').forEach((r) => { r.classList.toggle('on', +r.dataset.rail === at); r.classList.toggle('done', +r.dataset.rail < at); });
      back.hidden = at === 1; next.hidden = at === steps.length; send.hidden = at !== steps.length;
      if (note) note.textContent = notes[at - 1] || '';
      if (!user) return;
      const top = box.getBoundingClientRect().top;
      if (top < 0 || top > innerHeight * .6) box.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      const first = steps[at - 1].querySelector('input:checked, input:not([type=file]):not([type=radio]), textarea, input[type=radio]');
      setTimeout(() => first?.focus({ preventScroll: true }), 60);
    };
    next.addEventListener('click', () => { if (!swap && valid(steps[at - 1])) go(at + 1); });
    back.addEventListener('click', () => go(at - 1));
    // Picking a service moves on by itself
    steps[0].querySelectorAll('input[type=radio]').forEach((r) => r.addEventListener('click', () => { if (at === 1) setTimeout(() => go(2), 220); }));
    // Enter in a field means Continue, except in the message box
    form.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.target.tagName === 'TEXTAREA' || at === steps.length) return;
      e.preventDefault(); next.click();
    });
    form.addEventListener('form:bad', (e) => { const s = e.detail?.closest('[data-step]'); if (s) go(+s.dataset.step, false); });
    go(1, false);
  });
}
