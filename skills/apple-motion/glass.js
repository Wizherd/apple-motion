// apple-motion: glass that bends what is behind it, not only blurs it. Chrome and Edge; others keep the frosted .am-glass look.
// import { glass } from './glass.js'; glass(document.querySelector('.am-glass'));
const NS = 'http://www.w3.org/2000/svg'; let count = 0;
const bends = /Chrome\//.test(navigator.userAgent);

// How far a point is from the edge of the shape: negative inside.
const shape = (w, h, radius) => { const hw = w / 2, hh = h / 2, r = Math.min(radius, hw, hh);
  return (x, y) => { const a = Math.abs(x) - hw + r, b = Math.abs(y) - hh + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }; };
const facing = (away, x, y) => { const nx = away(x + .6, y) - away(x - .6, y), ny = away(x, y + .6) - away(x, y - .6), l = Math.hypot(nx, ny) || 1; return [nx / l, ny / l]; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// How light bends through a rounded edge (Snell's law), from the rim (0) to where the glass goes flat (1).
function bending(s, depth) {
  const q = 1 - s, z = (1 - q ** 4) ** .25, slope = Math.min(q ** 3 / Math.max((1 - q ** 4) ** .75, 1e-3), 6) * .62, a = Math.atan(slope), b = Math.asin(Math.sin(a) / 1.5), t = Math.min(1, Math.max(0, (s - .82) / .18));
  return Math.tan(a - b) * depth * (.35 + .65 * z) * (1 - t * t * (3 - 2 * t));
}

// Each pixel of this map says how far to look sideways: nothing in the middle, most at the rim.
function lens(w, h, radius, edge, depth) {
  const c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), away = shape(w, h, radius), table = Array.from({ length: 257 }, (_, i) => bending(i / 256, depth)), most = Math.max(...table);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = i + .5 - w / 2, y = j + .5 - h / 2, d = away(x, y); let R = 128, G = 128;
    if (d < 1 && -d < edge) { const [nx, ny] = facing(away, x, y), m = table[Math.round(Math.max(0, -d / edge) * 256)] / most; R -= 127 * nx * m; G -= 127 * ny * m; }
    im.data.set([R, G, 128, 255], (j * w + i) * 4);
  }
  g.putImageData(im, 0, 0); return { map: c.toDataURL(), most };
}

// The light on the rim: bright where it faces the lamp (upper left), a weaker glint opposite, almost nothing on the sides.
function rim(w, h, radius, edge) {
  const k = w * h > 4e5 ? 1 : 2, W = w * k, H = h * k, c = canvas(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), away = shape(w, h, radius);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = (i + .5) / k - w / 2, y = (j + .5) / k - h / 2, d = -away(x, y); if (d < -1 || d > edge) continue;
    const [nx, ny] = facing(away, x, y), l = -.55 * nx - .83 * ny, hot = Math.max(l, 0) ** 1.7, cold = Math.max(-l, 0) ** 2.4;
    const white = Math.min(1, Math.exp(-(((d - .9) / .8) ** 2)) * (.95 * hot + .6 * cold + .16) + Math.exp(-((d / (edge * .42)) ** 2)) * (.32 * hot + .15 * cold)), dark = .1 * (1 - d / edge) ** 1.6 * (.5 + .5 * Math.max(-l, 0)), a = white + dark * (1 - white);
    const v = a ? 255 * white / a : 0; im.data.set([v, v, v, a * 255], (j * W + i) * 4);
  }
  g.putImageData(im, 0, 0); return c.toDataURL();
}

// edge: how wide the bent rim is, in px. bend: how strongly, 1 is real glass. frost: blur inside, 0 is clear. tint: a veil over the middle. rainbow: a trace of colour split at the rim.
// Words on the glass need frost 4 to 8; an empty lens looks best at 0.6.
export function glass(el, { edge, bend = 1, frost = el.textContent.trim() ? 5 : 0.6, tint, rainbow = 0.035 } = {}) {
  if (!bends) return; const id = `am-glass-${++count}`, svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.setAttribute('aria-hidden', 'true'); svg.style.position = 'absolute'; document.body.append(svg);
  let size = '';
  const draw = () => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h || size === w + 'x' + h) return; size = w + 'x' + h;
    const radius = parseFloat(getComputedStyle(el).borderRadius) || 0, e = edge ?? Math.min(w, h) * (frost > 2 ? .3 : .22), { map, most } = lens(w, h, radius, e, Math.min(w, h) * .47 * bend), b = most / .498;
    const shift = (k, name) => `<feDisplacementMap in="soft" in2="map" scale="${b * k}" xChannelSelector="R" yChannelSelector="G" result="${name}"/>`;
    const only = (name, row) => `<feColorMatrix in="${name}" values="${[0, 1, 2].map(i => i === row ? [0, 1, 2].map(j => +(j === row)).join(' ') + ' 0 0' : '0 0 0 0 0').join(' ')} 0 0 0 1 0" result="${name}1"/>`;
    svg.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${map}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/><feGaussianBlur in="SourceGraphic" stdDeviation="${frost}" result="soft"/>${shift(1 - rainbow, 'r')}${shift(1, 'g')}${shift(1 + rainbow, 'b')}${only('r', 0)}${only('g', 1)}${only('b', 2)}<feComposite in="r1" in2="g1" operator="arithmetic" k2="1" k3="1" result="rg"/><feComposite in="rg" in2="b1" operator="arithmetic" k2="1" k3="1"/></filter>`;
    const veil = tint ?? `rgb(255 255 255 / ${frost > 2 ? .2 : .04})`;
    el.style.background = `url(${rim(w, h, radius, e)}) 0 0 / 100% 100% no-repeat, linear-gradient(${veil}, ${veil})`;
    el.style.border = '0'; el.style.boxShadow = '0 12px 28px rgb(10 20 60 / .13), 0 2px 5px rgb(10 20 60 / .08)';
    el.style.backdropFilter = `url(#${id}) saturate(${frost > 2 ? 1.5 : 1.12})`;
  };
  draw(); new ResizeObserver(draw).observe(el);
}
