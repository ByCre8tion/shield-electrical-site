/* Text Shield chat. One thread, no suggestion chips (they took too much room on phones):
   - questions go to data-ai-endpoint (the `ask` function) when it is set, else to the quick answers in kb.ts
   - messages about sparks, smoke or burning show the safety message and a call button, never the AI
   - the Book button in the header, or a typed "book" / "get a quote", starts the booking
   - booking asks what is going on, then either posts to data-sms-endpoint (Phase 3) or, until that is
     connected, hands the prefilled request to the visitor's own texts or email. Nothing is faked as sent.
   The thread lives in sessionStorage, so it follows the visitor from page to page. */
import { local, pages } from '../data/kb';
import { company } from '../data/site';

const $ = (s, r = document) => r.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(pointer: coarse)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? Math.min(ms, 250) : ms));
/* Every reply waits 8 seconds with the typing dots showing, so the chat feels like a person answering.
   Safety emergencies (sparking, smoke, burning smell) skip the wait and show the call 911 card right away. */
const REPLY_DELAY = 8000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const store = {
  get: (k) => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
  set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  del: (k) => { try { sessionStorage.removeItem(k); } catch { /* private mode */ } },
};
const KEY = 'dp-chat-v2';

/* Quick answers when the AI is not connected or does not answer */
const STOP = new Set('the and for you your are can how what does with that this have from about our any get much will who when why which into just like need want work there here'.split(' '));
const words = (s) => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => w.length > 2).map((w) => w.replace(/(ing|es|s)$/, '')).filter((w) => w.length > 2 && !STOP.has(w));
function localAnswer(q) {
  const qw = new Set(words(q));
  let best = null, score = 0;
  local.forEach((e) => { const k = new Set(words(e.k + ' ' + e.q)); let n = 0; qw.forEach((w) => { if (k.has(w)) n++; }); if (n > score) { score = n; best = e; } });
  if (best && score > 0) return best.a;
  const page = pages.find((p) => qw.has(p.label.toLowerCase().replace(/s$/, '')));
  if (page) return `That is on the [${page.label}](${page.href}) page.`;
  return `I do not have that answer here. Tap Book at the top of this chat to send Jason the job, or call ${company.phone}.`;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const okHref = (h) => /^\/[a-z0-9\/-]*(#[\w-]+)?$/i.test(h) || /^tel:\+?\d+$/.test(h);
const withPhone = (s) => esc(s).split(esc(company.phone)).join(`<a href="tel:${company.tel}">${esc(company.phone)}</a>`);
function render(t) {
  let out = '', last = 0;
  for (const m of t.matchAll(/\[([^\]\n]+)\]\(([^)\s]+)\)/g)) {
    out += withPhone(t.slice(last, m.index)) + (okHref(m[2]) ? `<a href="${esc(m[2])}">${esc(m[1])}</a>` : esc(m[1]));
    last = m.index + m[0].length;
  }
  return (out + withPhone(t.slice(last))).replace(/\n/g, '<br>');
}
const fmtPhone = (v) => { const d = v.replace(/\D/g, '').replace(/^1(?=\d{10})/, '').slice(0, 10); return d.length > 6 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)} ${d.slice(6)}` : d.length > 3 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : d; };

/* Typed messages that skip the AI: danger words get the 911 card, clear asks to book start the booking */
const URGENT = /\b(sparks?|sparking|smok(e|ing|y)(?!\s*(detector|alarm))|burning|burnt|on fire|shock(ed)?|melt(ed|ing)?)\b/i;
const BOOK = /\b(book|booking|schedul(e|ing) (a|an|service|someone)|appointment|come out|send someone|(get|need|want|like|request)( a| an)? (quote|estimate))\b/i;
const QUOTE = /\b(quote|estimate)\b/i;
const TOPIC = { book: 'Book a service visit', price: 'Get a price on a project' };
const ASKS = {
  book: 'Happy to help. What is going on, and which city is the job in? A sentence or two is plenty.',
  price: 'Sure. What is the project, and which city is it in? A sentence or two is plenty.',
  name: 'Thanks. What is your name?',
  phone: 'And the best mobile number for Jason to text you?',
};
const HINT = { msg: 'Describe the job', name: 'Your name', phone: 'Mobile number' };
const fresh = () => ({ items: [], hist: [], flow: null });

export function initDispatch() {
  const root = $('#dp'); if (!root) return;
  const launch = $('#dpLaunch'), panel = $('#dpPanel'), log = $('#dpLog'), form = $('#dpForm'), input = $('#dpIn'), send = $('#dpSend');
  const note = $('#dpNote');
  const icon = (k) => $(`#dpIcons`).content.querySelector(`[data-i="${k}"]`)?.innerHTML || '';
  const tel = root.dataset.tel || company.tel, phone = root.dataset.phone || company.phone, email = root.dataset.email || company.email;

  let S = store.get(KEY) || fresh();
  if (!Array.isArray(S.items)) S = fresh();
  let painted = false, side = null, busy = false, lastFocus = null, noteTimer = 0;
  const save = () => store.set(KEY, S);

  /* The header shows a short form of the site's open status so it fits next to Book on phones.
     The dot (and the avatar's dot) already says open or closed. */
  const status = $('[data-open-text]', panel);
  if (status) {
    const shorten = () => {
      const s = status.textContent.replace(/^Closed · opens /, 'Opens ').replace(/^Open now · until /, 'Open until ');
      if (s !== status.textContent) status.textContent = s;
    };
    new MutationObserver(shorten).observe(status, { childList: true, characterData: true, subtree: true });
    shorten();
  }

  /* ---------- painting ---------- */
  const scrollEnd = (smooth = true) => requestAnimationFrame(() => log.scrollTo({ top: log.scrollHeight, behavior: smooth && !reduce ? 'smooth' : 'auto' }));
  const avatar = '<span class="dp-av" aria-hidden="true"><span class="dp-face"><img src="/brand/jason.webp" alt="" width="28" height="28" /></span></span>';
  function row(who, html, anim) {
    const s = who === 'me' ? 'me' : 'bot';
    const el = document.createElement('div');
    el.className = `dp-row ${s}${side === s ? ' cont' : ''}${anim ? ' anim' : ''}`;
    el.innerHTML = (s === 'bot' ? avatar : '') + html;
    side = s;
    log.append(el);
    return el;
  }
  function card(item) {
    const d = item.d || {};
    if (item.k === 'sos') {
      return `<div class="dp-card sos"><p class="dp-card-t">${icon('warn')}Leave and call 911 first</p>
        <p>If anything is sparking, smoking or smells like burning, get everyone out and call 911. For any other urgent problem, call us and we will tell you how soon we can come.</p>
        <div class="dp-ctas"><a class="dp-cta call" href="tel:${tel}">${icon('phone')}Call ${esc(phone)}</a></div></div>`;
    }
    if (item.k === 'handoff') {
      const body = encodeURIComponent(d.text);
      const sms = `<a class="dp-cta${touch ? ' primary' : ''}" href="sms:${tel}?&body=${body}">${icon('chat')}Send as text</a>`;
      const mail = `<a class="dp-cta${touch ? '' : ' primary'}" href="mailto:${email}?subject=${encodeURIComponent(d.topic + ' from the website')}&body=${encodeURIComponent(d.text + '\n\nSent from the chat on the Shield Electrical website.')}">${icon('mail')}Email it</a>`;
      return `<div class="dp-card"><p class="dp-card-k">Your message</p><p class="dp-quote">${esc(d.text)}</p>
        <div class="dp-ctas">${touch ? sms + mail : mail + sms}<a class="dp-cta" href="tel:${tel}">${icon('phone')}Call ${esc(phone)}</a></div></div>`;
    }
    if (item.k === 'confirm') {
      const done = d.sent ? `<p class="dp-done">${icon('check')}Sent to Shield</p>` : `<p class="dp-legal">By sending, you agree to texts from Shield Electrical about this request. Message and data rates may apply. Reply STOP to opt out.</p>
        <div class="dp-ctas"><button type="button" class="dp-cta primary" data-act="send">${icon('send')}Send to Shield</button></div>`;
      return `<div class="dp-card"><p class="dp-card-k">${esc(d.topic)}</p><dl class="dp-sum"><dt>Job</dt><dd>${esc(d.msg)}</dd><dt>Name</dt><dd>${esc(d.name)}</dd><dt>Mobile</dt><dd>${esc(fmtPhone(d.phone))}</dd></dl>${done}</div>`;
    }
    return '';
  }
  function paint(item, anim, i) {
    const el = paintRow(item, anim);
    el.dataset.i = i;
    return el;
  }
  function paintRow(item, anim) {
    if (item.t === 'me') return row('me', `<div class="dp-bub"><span class="sr-only">You: </span>${esc(item.s).replace(/\n/g, '<br>')}</div>`, anim);
    if (item.t === 'bot') return row('bot', `<div class="dp-bub"><span class="sr-only">Shield: </span>${render(item.s)}</div>`, anim);
    return row('bot', card(item), anim);
  }
  function paintAll() {
    log.innerHTML = '<p class="dp-day">Today</p>'; side = null;
    S.items.forEach((it, i) => paint(it, false, i));
    hint();
    painted = true;
    scrollEnd(false);
  }
  const add = (item) => { S.items.push(item); save(); const el = paint(item, true, S.items.length - 1); scrollEnd(); return el; };

  async function typing(min = REPLY_DELAY) {
    const el = row('bot', '<div class="dp-bub" aria-label="Shield is typing"><span class="dp-dots"><i></i><i></i><i></i></span></div>', true);
    side = null; scrollEnd();
    await (min >= REPLY_DELAY ? sleep(min) : wait(min));
    return () => { el.remove(); side = log.lastElementChild?.classList.contains('dp-row') ? (log.lastElementChild.classList.contains('me') ? 'me' : 'bot') : null; };
  }
  function setBusy(b) { busy = b; sync(); }
  function sync() { send.disabled = busy || !input.value.trim(); }
  function hint() {
    const step = S.flow?.step;
    input.placeholder = step ? HINT[step] : 'Type a message';
    if (step === 'phone') { input.setAttribute('inputmode', 'tel'); input.setAttribute('autocomplete', 'tel'); }
    else if (step === 'name') { input.removeAttribute('inputmode'); input.setAttribute('autocomplete', 'name'); }
    else { input.removeAttribute('inputmode'); input.setAttribute('autocomplete', 'off'); }
  }
  const grow = () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 120)}px`; };

  /* ---------- conversation ---------- */
  async function bot(s, min) {
    setBusy(true);
    const done = await typing();
    done(); add({ t: 'bot', s });
    setBusy(false);
  }
  function greet() {
    add({ t: 'bot', s: 'Hi, this is Shield Electrical. Ask me anything about your electrical work. Ready to book? Tap Book at the top.' });
  }

  async function answer(text) {
    const ep = root.dataset.aiEndpoint;
    if (ep && !store.get('dp-ai-off')) {
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 25000);
      try {
        const r = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: S.hist.slice(-12) }), signal: ctl.signal });
        if (r.ok) { const j = await r.json(); if (j && typeof j.text === 'string' && j.text.trim()) return j.text.trim(); }
        else if (r.status === 404) store.set('dp-ai-off', 1);
      } catch { /* fall back to the quick answers */ } finally { clearTimeout(timer); }
    }
    return localAnswer(text);
  }
  async function ask(text) {
    S.hist.push({ role: 'user', content: text }); S.hist = S.hist.slice(-24); save();
    setBusy(true);
    const [a, done] = await Promise.all([answer(text), typing()]);
    done();
    S.hist.push({ role: 'assistant', content: a }); save();
    add({ t: 'bot', s: a });
    setBusy(false);
  }

  async function urgent() {
    S.flow = null; hint(); save();
    setBusy(true);
    const done = await typing(450);
    done(); add({ t: 'card', k: 'sos' });
    setBusy(false);
  }
  /* Booking: when the first message already describes the job, skip the question */
  async function begin(kind, text = '') {
    S.flow = { kind, step: 'msg', d: {} }; save(); hint();
    if (text.length >= 40) return step(text);
    return bot(ASKS[kind]);
  }

  async function step(text) {
    const f = S.flow, ep = root.dataset.smsEndpoint;
    if (f.step === 'msg') {
      f.d.msg = text;
      if (!ep) {
        const lead = f.kind === 'price' ? 'I would like a price on a project.' : 'I would like to book a service visit.';
        S.flow = null; save(); hint();
        await bot(touch ? 'Got it. Tap below to send this to Jason as a text, and he will reply to you there.' : 'Got it. Send this to Jason by email or text, and he will reply to you there.');
        add({ t: 'card', k: 'handoff', d: { topic: TOPIC[f.kind], text: `Hi Shield, ${lead} ${text}` } });
        return;
      }
      f.step = 'name'; save(); hint();
      return bot(ASKS.name);
    }
    if (f.step === 'name') { f.d.name = text; f.step = 'phone'; save(); hint(); return bot(ASKS.phone); }
    if (f.step === 'phone') {
      const digits = text.replace(/\D/g, '').replace(/^1(?=\d{10})/, '');
      if (digits.length !== 10) return bot('That number does not look right. Please send a 10 digit mobile number.');
      f.d.phone = digits; S.flow = null; save(); hint();
      setBusy(true);
      const done = await typing();
      done(); add({ t: 'card', k: 'confirm', d: { topic: TOPIC[f.kind], msg: f.d.msg, name: f.d.name, phone: digits } });
      setBusy(false);
    }
  }

  async function sendRequest(btn) {
    const el = btn.closest('.dp-row'), item = S.items[+el.dataset.i];
    if (!item || item.k !== 'confirm' || item.d.sent) return;
    btn.disabled = true; btn.lastChild.textContent = 'Sending…';
    try {
      const d = item.d;
      const r = await fetch(root.dataset.smsEndpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ kind: 'chat', topic: d.topic, message: d.msg, name: d.name, phone: d.phone, page: location.pathname }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.ok === false) throw new Error('send');
      item.d.sent = true; save();
      el.innerHTML = avatar + card(item);
      await bot(`Sent. Jason will text you at ${fmtPhone(item.d.phone)} to talk it through. If it is urgent, call ${phone}.`);
    } catch {
      btn.disabled = false; btn.lastChild.textContent = 'Send to Shield';
      await bot(`That did not send. Please call ${phone}.`);
    }
  }

  /* ---------- open and close ---------- */
  const isOpen = () => root.classList.contains('open');
  function open(focus = true) {
    if (isOpen()) return;
    lastFocus = document.activeElement;
    hideNote(); root.classList.add('seen'); store.set('dp-seen', 1);
    panel.hidden = false; launch.setAttribute('aria-expanded', 'true');
    const led = $('[data-open-status] .led', panel);
    $('.dp-head .dp-on', panel)?.classList.toggle('off', !!led && !led.classList.contains('on'));
    if (!painted) paintAll();
    if (!S.items.length) greet();
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('open')));
    scrollEnd(false);
    if (focus) setTimeout(() => (touch ? log : input).focus({ preventScroll: true }), reduce ? 0 : 140);
  }
  function close() {
    if (!isOpen()) return;
    root.classList.remove('open'); launch.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!isOpen()) panel.hidden = true; }, reduce ? 0 : 380);
    (lastFocus && lastFocus !== document.body && !panel.contains(lastFocus) ? lastFocus : launch).focus({ preventScroll: true });
  }
  launch.addEventListener('click', () => open());
  $('#dpClose').addEventListener('click', close);
  $('#dpBook').addEventListener('click', () => {
    if (busy) return;
    add({ t: 'me', s: TOPIC.book });
    (touch ? log : input).focus({ preventScroll: true });
    begin('book');
  });
  $('#dpReset').addEventListener('click', () => {
    S = fresh(); save(); store.del('dp-ai-off');
    paintAll(); greet();
    (touch ? log : input).focus({ preventScroll: true });
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) close(); });
  document.addEventListener('pointerdown', (e) => { if (isOpen() && !root.contains(e.target)) close(); });

  /* ---------- thread clicks ---------- */
  log.addEventListener('click', (e) => {
    const sendBtn = e.target.closest('[data-act="send"]');
    if (sendBtn) return sendRequest(sendBtn);
    const a = e.target.closest('a[href^="/"]');
    if (a) store.set('dp-reopen', 1);
  });

  /* ---------- composer ---------- */
  input.addEventListener('input', () => {
    if (S.flow?.step === 'phone') input.value = fmtPhone(input.value);
    grow(); sync();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || busy) return;
    input.value = ''; grow(); sync();
    add({ t: 'me', s: S.flow?.step === 'phone' ? fmtPhone(text) : text });
    if (S.flow) step(text);
    else if (URGENT.test(text)) urgent();
    else if (BOOK.test(text)) begin(QUOTE.test(text) ? 'price' : 'book', text);
    else ask(text);
  });

  /* ---------- notification preview, once per visit ---------- */
  function hideNote() {
    clearTimeout(noteTimer);
    if (note.hidden) return;
    if (reduce) { note.hidden = true; return; }
    note.classList.add('out');
    setTimeout(() => { note.hidden = true; note.classList.remove('out'); }, 250);
  }
  function showNote() {
    if (store.get('dp-noted') || store.get('dp-seen') || isOpen()) return;
    store.set('dp-noted', 1);
    note.hidden = false;
    noteTimer = setTimeout(hideNote, 12000);
  }
  $('#dpNoteOpen').addEventListener('click', () => open());
  $('#dpNoteX').addEventListener('click', (e) => { e.stopPropagation(); hideNote(); launch.focus({ preventScroll: true }); });

  if (store.get('dp-seen')) root.classList.add('seen');
  if (store.get('dp-reopen')) { store.del('dp-reopen'); open(false); }
  else if (!store.get('dp-noted') && !store.get('dp-seen')) {
    const html = document.documentElement;
    const whenClear = () => {
      if (!html.classList.contains('in-hero')) return showNote();
      const mo = new MutationObserver(() => { if (!html.classList.contains('in-hero')) { mo.disconnect(); setTimeout(showNote, 1500); } });
      mo.observe(html, { attributes: true, attributeFilter: ['class'] });
    };
    setTimeout(whenClear, 4000);
  }
}
