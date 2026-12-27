// apple-motion: glass that bends what is behind it, not only blurs it. Chrome and Edge; others keep the frosted .am-glass look.
// import { glass } from './glass.js'; glass(document.querySelector('.am-glass'));
const NS = 'http://www.w3.org/2000/svg'; let count = 0;
const bends = /Chrome\//.test(navigator.userAgent);

// Each pixel of this map says how far to look sideways: nothing in the middle, most at the rim, like the edge of a lens.
function lens(w, h, radius, edge) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), hw = w / 2, hh = h / 2, r = Math.min(radius, hw, hh);
  const away = (x, y) => { const a = Math.abs(x) - hw + r, b = Math.abs(y) - hh + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = i + .5 - hw, y = j + .5 - hh, d = away(x, y), k = (j * w + i) * 4; let R = 128, G = 128;
    if (d < 0 && -d < edge) { const nx = away(x + 1, y) - away(x - 1, y), ny = away(x, y + 1) - away(x, y - 1), l = Math.hypot(nx, ny) || 1, m = (1 + d / edge) ** 2.2; R -= 127 * nx / l * m; G -= 127 * ny / l * m; }
    im.data.set([R, G, 128, 255], k);
  }
  g.putImageData(im, 0, 0); return c.toDataURL();
}

// edge: how wide the bent rim is. bend: how strongly. frost: blur inside. rainbow: a trace of colour split at the rim.
export function glass(el, { edge, bend, frost = 1.4, rainbow = 0.045 } = {}) {
  if (!bends) return; const id = `am-glass-${++count}`, svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.setAttribute('aria-hidden', 'true'); svg.style.position = 'absolute'; document.body.append(svg);
  let size = '';
  const draw = () => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h || size === w + 'x' + h) return; size = w + 'x' + h;
    const radius = parseFloat(getComputedStyle(el).borderRadius) || 0, e = edge ?? Math.min(w, h) * .22, b = bend ?? e * 1.7;
    const shift = (k, name) => `<feDisplacementMap in="soft" in2="map" scale="${b * k}" xChannelSelector="R" yChannelSelector="G" result="${name}"/>`;
    const only = (name, row) => `<feColorMatrix in="${name}" values="${[0, 1, 2].map(i => i === row ? [0, 1, 2].map(j => +(j === row)).join(' ') + ' 0 0' : '0 0 0 0 0').join(' ')} 0 0 0 1 0" result="${name}1"/>`;
    svg.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${lens(w, h, radius, e)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/><feGaussianBlur in="SourceGraphic" stdDeviation="${frost}" result="soft"/>${shift(1 - rainbow, 'r')}${shift(1, 'g')}${shift(1 + rainbow, 'b')}${only('r', 0)}${only('g', 1)}${only('b', 2)}<feComposite in="r1" in2="g1" operator="arithmetic" k2="1" k3="1" result="rg"/><feComposite in="rg" in2="b1" operator="arithmetic" k2="1" k3="1"/></filter>`;
    el.style.backdropFilter = `url(#${id}) saturate(1.7) brightness(1.07)`;
  };
  draw(); new ResizeObserver(draw).observe(el);
}
