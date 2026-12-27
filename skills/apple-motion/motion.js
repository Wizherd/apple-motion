// apple-motion: springs you can grab, and the controls built on them. No dependencies.
// <script type="module"> import { start } from './motion.js'; start(); </script>

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// A spring in Apple's two numbers. response: how quick, in seconds. damping: 1 never overshoots, .8 a little.
// It always starts from where it is, at the speed it already has, so it can be redirected at any moment.
export function spring(value, onChange, { response = 0.4, damping = 1 } = {}) {
  const s = { value, velocity: 0, target: value, response, damping };
  let frame = 0, last = 0, done = null;
  const settle = () => { cancelAnimationFrame(frame); frame = 0; const d = done; done = null; d?.(); };
  const tick = now => {
    let left = Math.min(0.064, (now - last) / 1000); last = now;
    const w = 2 * Math.PI / s.response;
    while (left > 0) { const h = Math.min(left, 1 / 480); left -= h;
      s.velocity += (-w * w * (s.value - s.target) - 2 * s.damping * w * s.velocity) * h; s.value += s.velocity * h; }
    const near = Math.max(1e-3, Math.abs(s.span) * 5e-4);
    if (Math.abs(s.value - s.target) < near && Math.abs(s.velocity) < near * 10) { s.value = s.target; s.velocity = 0; onChange(s.value); return settle(); }
    onChange(s.value); frame = requestAnimationFrame(tick);
  };
  s.span = 1;
  s.to = (target, options = {}) => {
    const { velocity, onRest, ...rest } = options; Object.assign(s, rest);
    s.span = Math.abs(target - s.value) || 1; s.target = target; if (velocity !== undefined) s.velocity = velocity; done = onRest || null;
    if (still()) { s.value = target; s.velocity = 0; onChange(target); settle(); return s; }
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    return s;
  };
  s.set = v => { cancelAnimationFrame(frame); frame = 0; done = null; s.value = s.target = v; s.velocity = 0; onChange(v); return s; };
  return s;
}

// Where a flick would come to rest, if nothing stopped it.
export const landing = (position, velocity, glide = 0.12) => position + velocity * glide;

// Past an edge, follow the finger less and less.
export const resist = (past, size) => Math.sign(past) * size * (1 - 1 / (Math.abs(past) * 0.55 / size + 1));

// Follow one finger: tells you how far it has gone and how fast it was going when it left.
function follow(el, { down, move, up }) {
  el.addEventListener('pointerdown', e => {
    if (e.button || el.disabled) return;
    try { el.setPointerCapture(e.pointerId); } catch {}
    const x0 = e.clientX, y0 = e.clientY; let trail = [[e.timeStamp, x0, y0]], far = 0;
    const read = ev => { far = Math.max(far, Math.hypot(ev.clientX - x0, ev.clientY - y0)); trail.push([ev.timeStamp, ev.clientX, ev.clientY]); trail = trail.filter(p => ev.timeStamp - p[0] < 90); return { x: ev.clientX - x0, y: ev.clientY - y0, far, event: ev }; };
    const onMove = ev => { if (ev.pointerId === e.pointerId) move?.(read(ev)); };
    const onUp = ev => { if (ev.pointerId !== e.pointerId) return;
      const p = read(ev), a = trail[0], b = trail[trail.length - 1], dt = Math.max(1, b[0] - a[0]) / 1000;
      el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerup', onUp); el.removeEventListener('pointercancel', onUp);
      up?.({ ...p, vx: (b[1] - a[1]) / dt, vy: (b[2] - a[2]) / dt, cancelled: ev.type === 'pointercancel' }); };
    el.addEventListener('pointermove', onMove); el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', onUp);
    down?.(e);
  });
}
const thumb = el => el.querySelector(':scope > i') || el.insertBefore(document.createElement('i'), el.firstChild);
const prop = (el, name) => v => el.style.setProperty(name, v.toFixed(4));
const tell = (el, detail) => el.dispatchEvent(new CustomEvent('change', { bubbles: true, detail }));

// <button class="am-switch" role="switch" aria-checked="true" aria-label="Wi-Fi"></button>
export function toggle(el) {
  if (el.amReady) return; el.amReady = true; thumb(el); el.type = 'button';
  const on = () => el.getAttribute('aria-checked') === 'true';
  const x = spring(on() ? 1 : 0, prop(el, '--x'), { response: 0.32, damping: 0.92 }), held = spring(0, prop(el, '--held'), { response: 0.2 });
  x.set(x.value); let from = 0, byHand = false, lifted = -1e4;
  const set = (v, options) => { const changed = v !== on(); el.setAttribute('aria-checked', v); x.to(v ? 1 : 0, options); if (changed) tell(el, { checked: v }); };
  follow(el, {
    down() { held.to(1); from = x.value; byHand = true; },
    move(p) { if (p.far > 4) x.to(clamp(from + p.x / 22), { response: 0.12, damping: 1 }); },
    up(p) { held.to(0, { response: 0.32 });
      const v = p.cancelled ? on() : p.far > 4 ? landing(from + p.x / 22, p.vx / 22) > 0.5 : !on();
      set(v, { response: 0.32, damping: 0.92 }); byHand = false; lifted = performance.now(); },
  });
  el.addEventListener('click', () => { if (performance.now() - lifted > 500) { held.to(1); set(!on()); setTimeout(() => held.to(0), 160); } });   // keyboard, or a tap on its label
  new MutationObserver(() => { if (x.target !== (on() ? 1 : 0) && !byHand) x.to(on() ? 1 : 0); }).observe(el, { attributeFilter: ['aria-checked'] });
}

// <div class="am-slider" role="slider" tabindex="0" aria-valuenow="40" aria-label="Brightness"></div>
// <div class="am-capsule" role="slider" tabindex="0" aria-valuenow="40" aria-orientation="vertical" aria-label="Volume">icon</div>
export function slider(el) {
  if (el.amReady) return; el.amReady = true; thumb(el);
  const tall = el.classList.contains('am-capsule'), min = +(el.getAttribute('aria-valuemin') ?? 0), max = +(el.getAttribute('aria-valuemax') ?? 100);
  el.setAttribute('aria-valuemin', min); el.setAttribute('aria-valuemax', max);
  const now = () => clamp(((+el.getAttribute('aria-valuenow') || 0) - min) / (max - min));
  const v = spring(now(), prop(el, '--v')), held = spring(0, prop(el, '--held'), { response: 0.2 }), over = spring(0, prop(el, '--over'), { response: 0.36, damping: 0.8 });
  v.set(v.value); let from = 0;
  const put = (u, options) => { const n = Math.round(min + clamp(u) * (max - min)); v.to(clamp(u), options); if (n !== +el.getAttribute('aria-valuenow')) { el.setAttribute('aria-valuenow', n); tell(el, { value: n }); } };
  follow(el, {
    down(e) { held.to(1); from = v.value;
      if (!tall) { const r = el.getBoundingClientRect(), u = clamp((e.clientX - r.left - 12) / (r.width - 24)); if (Math.abs(u - from) * r.width > 24) { from = u; put(u, { response: 0.3 }); } } },
    move(p) { const size = tall ? el.offsetHeight : el.offsetWidth - 24, u = from + (tall ? -p.y : p.x) / size; put(u, { response: 0.08, damping: 1 });
      if (tall) { const past = u > 1 ? u - 1 : u < 0 ? -u : 0; el.style.setProperty('--from', u > 1 ? '100%' : '0%'); over.set(resist(past * size, size) / size * 2.4); } },
    up() { held.to(0, { response: 0.32 }); if (tall) over.to(0); },
  });
  el.addEventListener('keydown', e => {
    const step = { ArrowUp: .05, ArrowRight: .05, ArrowDown: -.05, ArrowLeft: -.05, PageUp: .2, PageDown: -.2, Home: -2, End: 2 }[e.key];
    if (step) { e.preventDefault(); put(v.target + step, { response: 0.3, damping: 1 }); }
  });
  new MutationObserver(() => { if (Math.abs(v.target - now()) > 0.006) v.to(now(), { response: 0.4 }); }).observe(el, { attributeFilter: ['aria-valuenow'] });
}

// A card opens into a panel from the exact place it was tapped, and goes back there. Can be turned round half way.
// <button data-am-open="#album"> … <div class="am-panel" id="album"> … <button data-am-close>
export function opens(card, panel) {
  if (card.amReady) return; card.amReady = true; let open = false, back = null;
  const draw = u => { const r = card.getBoundingClientRect(), radius = parseFloat(getComputedStyle(card).borderRadius) || 20, k = 1 - u, W = innerWidth, H = innerHeight;
    const cut = [r.top * k, (W - r.right) * k, (H - r.bottom) * k, r.left * k].map(n => n.toFixed(1) + 'px').join(' ');
    panel.style.clipPath = `inset(${cut} round ${(radius * k + 0.01).toFixed(1)}px)`; panel.style.opacity = clamp(u * 5); };
  const u = spring(0, draw, { response: 0.42, damping: 1 });
  const show = () => { open = true; back = document.activeElement; panel.style.visibility = 'visible'; panel.inert = false; u.to(1, { damping: 0.94, onRest() { panel.style.clipPath = 'none'; } }); (panel.querySelector('[data-am-close]') || panel).focus?.({ preventScroll: true }); };
  const hide = () => { if (!open) return; open = false; panel.inert = true; u.to(0, { damping: 1, response: 0.36, onRest() { panel.style.visibility = 'hidden'; } }); back?.focus?.({ preventScroll: true }); };
  panel.inert = true; card.addEventListener('click', show);
  panel.addEventListener('click', e => { if (e.target.closest('[data-am-close]')) hide(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  return { show, hide };
}

// Wire up everything on the page. Safe to call again after adding more.
export function start(root = document) {
  root.querySelectorAll('.am-switch').forEach(toggle);
  root.querySelectorAll('.am-slider, .am-capsule').forEach(slider);
  root.querySelectorAll('[data-am-open]').forEach(c => { const p = document.querySelector(c.dataset.amOpen); if (p) opens(c, p); });
}
