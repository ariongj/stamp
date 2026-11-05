/* Short-sleeve shirts (jersey, retro jersey, polo), back and front. Garment space: x = 0 is the centre line,
   y = 0 the high point of the shoulder; light comes from the top left. */
import { Doc, type P, C, L, M, Q, add, edgeOn, f, fold, isDark, lerp, lum, mix, mul, mx, mirrorPath, norm, part, perp, pt, seamOn, shade, stitch, stitchOn, strokePath, sub } from './kit';
import { printMarkup } from './print';
import type { GarmentPrint, GarmentSpec, GarmentView } from './types';

interface Geo {
  nw: number; // half neck width
  fd: number; // front neckline depth
  S: P; // right shoulder point, armpit, waist, hem corner
  A: P;
  W: P;
  H: P;
  dip: number; // hem curve
  To: P; // sleeve end: outer + under-arm corner
  Ti: P;
  cuff: number; // knit cuff band (polo collars)
}
const BD = 16; // back neckline depth

function geoFor(s: GarmentSpec): Geo {
  const fd = s.collar === 'polo' ? 58 : s.collar === 'v' ? 158 : 86;
  if (s.type === 'polo') return { nw: 96, fd, S: [252, 60], A: [292, 276], W: [278, 530], H: [288, 790], dip: 6, To: [440, 252], Ti: [352, 392], cuff: 30 };
  if (s.type === 'retroJersey') return { nw: 100, fd, S: [258, 60], A: [298, 280], W: [286, 534], H: [294, 812], dip: 8, To: [458, 262], Ti: [368, 404], cuff: s.collar === 'polo' ? 28 : 0 };
  return { nw: 98, fd, S: [250, 60], A: [288, 276], W: [266, 530], H: [280, 812], dip: 12, To: [446, 250], Ti: [358, 392], cuff: 0 };
}

const axis = (g: Geo): P => norm(sub(lerp(g.To, g.Ti, 0.5), lerp(g.S, g.A, 0.5)));

/** Garment-space bounding box [x0, y0, x1, y1], shared by front and back. */
export function shirtBBox(s: GarmentSpec): [number, number, number, number] {
  const g = geoFor(s);
  const x = Math.max(add(g.To, mul(axis(g), g.cuff))[0], g.To[0]) + 12;
  return [-x, -40, x, g.H[1] + g.dip + 8];
}

/* ------------------------------------------------------------------ outlines */
const armCtrl = (g: Geo): [P, P] => [
  [g.S[0] - 4, g.S[1] + (g.A[1] - g.S[1]) * 0.42],
  [g.A[0] - 16, g.A[1] - (g.A[1] - g.S[1]) * 0.28],
];

function neckline(g: Geo, s: GarmentSpec, back: boolean): string {
  const d = back ? BD : g.fd;
  if (!back && s.collar === 'v') return `L0,${d} L${-g.nw},0`;
  return `${C([g.nw - 4, d * 0.62], [g.nw * 0.55, d], [0, d])} ${C([-g.nw * 0.55, d], [-g.nw + 4, d * 0.62], [-g.nw, 0])}`;
}

function bodyPath(g: Geo, s: GarmentSpec, back: boolean): string {
  const { S, A, W, H } = g;
  const [a1, a2] = armCtrl(g);
  const d1 = W[1] - A[1];
  const d2 = H[1] - W[1];
  return [
    M([-g.nw, 0]), L(mx(S)), C(mx(a1), mx(a2), mx(A)),
    C([-A[0] + 2, A[1] + d1 * 0.4], [-W[0], W[1] - d1 * 0.42], mx(W)),
    C([-W[0], W[1] + d2 * 0.45], [-H[0] + 1, H[1] - d2 * 0.38], mx(H)),
    C([-H[0] * 0.45, H[1] + g.dip], [H[0] * 0.45, H[1] + g.dip], H),
    C([H[0] - 1, H[1] - d2 * 0.38], [W[0], W[1] + d2 * 0.45], W),
    C([W[0], W[1] - d1 * 0.42], [A[0] - 2, A[1] + d1 * 0.4], A),
    C(a2, a1, S), L([g.nw, 0]), neckline(g, s, back), 'Z',
  ].join(' ');
}

/** Right sleeve (mirrored for the left), drawn over the body so its armhole edge is the seam. */
function sleevePath(g: Geo): string {
  const { S, A, To, Ti } = g;
  const e = axis(g);
  const [a1, a2] = armCtrl(g);
  const c1 = add(S, mul(norm(sub(S, [g.nw, 0])), 60));
  return `${M(S)} ${C(c1, add(lerp(To, S, 0.3), mul(perp(e), 7)), To)} ${Q(add(lerp(To, Ti, 0.5), mul(e, 5)), Ti)} ${C(add(lerp(Ti, A, 0.35), [2, 0]), add(lerp(Ti, A, 0.75), [2, 0]), A)} ${C(a2, a1, S)} Z`;
}

/** Points on the outer / under-arm sleeve edge `k` units back from the sleeve end. */
const fromCuff = (g: Geo, k: number): [P, P] => [sub(g.To, mul(norm(sub(g.To, g.S)), k)), sub(g.Ti, mul(norm(sub(g.Ti, g.A)), k))];

/* ------------------------------------------------------------------ shading (soft = lighter touch on pale cloth) */
function bodyShade(doc: Doc, g: Geo, back: boolean, soft: number): string {
  const X = g.A[0] + 14;
  const hy = g.H[1];
  const h = doc.lin([-X, 0], [X, 0], [
    [0, '#000', 0.4], [0.07, '#000', 0.17], [0.2, '#000', 0.03], [0.34, '#fff', 0.1], [0.47, '#fff', 0.02],
    [0.62, '#000', 0.04], [0.8, '#000', 0.12], [0.93, '#000', 0.22], [1, '#000', 0.42],
  ]);
  const v = doc.lin([0, -40], [0, hy + 30], [[0, '#fff', 0.08], [0.3, '#fff', 0], [0.72, '#000', 0.03], [1, '#000', 0.15]]);
  const chest = doc.rad([-100, 250], 320, [[0, '#fff', 0.08], [1, '#fff', 0]]);
  const { A, S } = g;
  const k = back ? -1 : 1; // mirror the drape on the back for variety
  const F = (d: string, c: string, w: number, o: number, b: number) => fold(doc, d, c, w, o, b);
  return `<g opacity="${soft}">${[
    `<rect x="${-X}" y="-200" width="${2 * X}" height="${hy + 300}" fill="url(#${h})"/>`,
    `<rect x="${-X}" y="-200" width="${2 * X}" height="${hy + 300}" fill="url(#${v})"/>`,
    `<circle cx="-100" cy="250" r="320" fill="url(#${chest})"/>`,
    // under-arm drag lines
    F(`M${pt([-A[0] + 10, A[1] + 20])} Q${pt([-A[0] + 72, A[1] + 92])} ${pt([-A[0] + 136, A[1] + 232])}`, '#000', 24, 0.17, 11),
    F(`M${pt([A[0] - 10, A[1] + 20])} Q${pt([A[0] - 72, A[1] + 98])} ${pt([A[0] - 130, A[1] + 244])}`, '#000', 26, 0.21, 12),
    // long soft fold beside the centre, highlight on the other side
    F(`M${pt([k * 78, 150])} C${pt([k * 46, 330])} ${pt([k * 100, 540])} ${pt([k * 64, hy - 6])}`, '#000', 56, 0.09, 26),
    F(`M${pt([-k * 66, 120])} C${pt([-k * 90, 300])} ${pt([-k * 42, 510])} ${pt([-k * 80, hy - 20])}`, '#fff', 70, 0.06, 30),
    // lower drape + hem ripples
    F(`M${pt([-214, hy - 14])} Q${pt([-144, hy - 152])} ${pt([-40, hy - 276])}`, '#000', 30, 0.09, 15),
    F(`M${pt([154, hy + 6])} Q${pt([162, hy - 62])} ${pt([136, hy - 146])}`, '#000', 16, 0.12, 8),
    // shoulder highlights
    F(`M${pt([-g.nw - 8, 14])} L${pt([-S[0] + 28, S[1] + 2])}`, '#fff', 26, 0.13, 12),
    F(`M${pt([g.nw + 8, 14])} L${pt([S[0] - 30, S[1] + 4])}`, '#fff', 20, 0.05, 12),
  ].join('')}</g>`;
}

function sleeveShade(doc: Doc, g: Geo, lit: boolean, soft: number): string {
  const gr = doc.lin(lerp(g.S, g.To, 0.5), lerp(g.A, g.Ti, 0.5), lit
    ? [[0, '#000', 0.2], [0.1, '#fff', 0.04], [0.3, '#fff', 0.12], [0.5, '#000', 0.02], [0.82, '#000', 0.15], [1, '#000', 0.34]]
    : [[0, '#000', 0.28], [0.22, '#fff', 0.05], [0.45, '#000', 0.02], [0.8, '#000', 0.18], [1, '#000', 0.38]]);
  const [a1, a2] = armCtrl(g);
  const e = axis(g);
  const p0 = lerp(g.A, g.Ti, 0.18);
  const p1 = lerp(g.S, g.To, 0.66);
  const m = lerp(p0, p1, 0.5);
  return `<g opacity="${soft}"><rect x="-100" y="-200" width="800" height="900" fill="url(#${gr})"/>${fold(doc, `${M(g.S)} ${C(a1, a2, g.A)}`, '#000', 22, 0.28, 9)}${fold(doc, `M${pt(p0)} Q${pt(add(m, mul(e, 14)))} ${pt(p1)}`, '#000', 18, 0.16, 9)}${fold(doc, `M${pt(add(p0, mul(e, -16)))} Q${pt(add(m, mul(e, -2)))} ${pt(add(p1, mul(e, -18)))}`, '#fff', 12, 0.08, 8)}</g>`;
}

/* ------------------------------------------------------------------ fabric & patterns */
function surface(doc: Doc, s: GarmentSpec, color: string): string {
  if (s.fabric === 'knit') return '';
  const dark = isDark(color);
  const c = dark ? '#fff' : '#000';
  const o = dark ? 0.06 : 0.045;
  const id = doc.once(`${s.fabric}${dark}`, (pid) =>
    s.fabric === 'pique'
      ? `<pattern id="${pid}" patternUnits="userSpaceOnUse" width="6" height="6"><path d="M0 0h3v3H0zM3 3h3v3H3z" fill="${c}" fill-opacity="${o}"/></pattern>`
      : `<pattern id="${pid}" patternUnits="userSpaceOnUse" width="9" height="9"><circle cx="2.25" cy="2.25" r="1.25" fill="${c}" fill-opacity="${o}"/><circle cx="6.75" cy="6.75" r="1.25" fill="${c}" fill-opacity="${o}"/></pattern>`,
  );
  return `<rect x="-700" y="-400" width="1400" height="1700" fill="url(#${id})"/>`;
}

/** Vertical stripes / pinstripes centred on x = 0 (rotated by the caller for sleeves). */
function vStripes(s: GarmentSpec, half: number): string {
  const c = s.colors ?? [];
  if (s.pattern === 'pinstripes') {
    let d = '';
    for (let x = 13; x < 700; x += 26) d += `M${x},-400V1300M${-x},-400V1300`;
    return `<path d="${d}" stroke="${c[0] ?? '#fff'}" stroke-width="3" stroke-opacity=".8"/>`;
  }
  const n = s.stripes ?? 9;
  const w = (2 * half) / n;
  let o = '';
  for (let i = -n; i <= n; i++) if (Math.abs(i) % 2 === 1) o += `<rect x="${f(i * w - w / 2)}" y="-400" width="${f(w)}" height="1700" fill="${c[1]}"/>`;
  return o;
}

function bodyPattern(g: Geo, s: GarmentSpec): string {
  const c = s.colors ?? [];
  if (s.pattern === 'stripes' || s.pattern === 'pinstripes') return vStripes(s, g.A[0]);
  if (s.pattern === 'hoops') {
    const n = s.stripes ?? 7;
    const h = (g.H[1] + 40) / n;
    let o = '';
    for (let i = 1; i < n + 2; i += 2) o += `<rect x="-700" y="${f(-20 + i * h)}" width="1400" height="${f(h)}" fill="${c[1]}"/>`;
    return o;
  }
  if (s.pattern === 'band') return `<rect x="-99" y="-400" width="198" height="1700" fill="${c[1] ?? '#fff'}"/><rect x="-86" y="-400" width="172" height="1700" fill="${c[0] ?? '#d01f30'}"/>`;
  return '';
}

/* ------------------------------------------------------------------ trims */
const ribTex = (d: string, color: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${isDark(color) ? '#fff' : '#000'}" stroke-opacity="${isDark(color) ? 0.08 : 0.12}" stroke-width="${f(w)}" stroke-dasharray="2 3.6"/>`;

function trimPart(doc: Doc, d: string, color: string, l0: P, l1: P, content = ''): string {
  const gr = doc.lin(l0, l1, [[0, '#000', 0.3], [0.3, '#fff', 0.08], [0.55, '#000', 0.02], [1, '#000', 0.3]]);
  return part(doc, { d, fill: color, content, shade: `<rect x="-700" y="-400" width="1400" height="1700" fill="url(#${gr})"/>`, grain: 0.06, rim: 0.2, outline: edgeOn(color) });
}

const interior = (c: string) => (isDark(c) ? mix(c, '#000', 0.55) : shade(c, -0.42));

/** Stitched sleeve hem with tipping, or a knit cuff band (right sleeve). */
function sleeveEnd(doc: Doc, g: Geo, s: GarmentSpec, color: string): [string, string] {
  const tips = s.tipping ?? [];
  if (g.cuff) {
    const e = axis(g);
    const at = (k: number): [P, P] => [add(g.To, mul(e, k)), add(g.Ti, mul(e, k))];
    const [q1, q2] = at(g.cuff);
    const d = `${M(sub(g.To, mul(e, 2)))} ${Q(add(lerp(g.To, g.Ti, 0.5), mul(e, 3)), sub(g.Ti, mul(e, 2)))} ${L(q2)} ${Q(add(lerp(q1, q2, 0.5), mul(e, 4)), q1)} Z`;
    const trim = s.trim ?? color;
    const [m1, m2] = at(g.cuff / 2);
    const lines = tips.map((c, i) => {
      const [a, b] = at(g.cuff - 8 - i * 9);
      return strokePath(`M${pt(a)} L${pt(b)}`, c, 4.5, 1);
    });
    return ['', trimPart(doc, d, trim, g.To, g.Ti, ribTex(`M${pt(m1)} L${pt(m2)}`, trim, g.cuff + 6) + lines.join(''))];
  }
  const o = tips.map((c, i) => {
    const [a, b] = fromCuff(g, 14 + i * 12);
    const [cc, d] = fromCuff(g, 22 + i * 12);
    return `<path d="M${pt(a)} L${pt(b)} L${pt(d)} L${pt(cc)}Z" fill="${c}"/>`;
  });
  const [a, b] = fromCuff(g, 26 + tips.length * 12);
  return [o.join('') + stitch(`M${pt(a)} L${pt(b)}`, stitchOn(color)), ''];
}

/** Crew / V rib collar: back band, or (front) the inside of the back + the front band. */
function ribCollar(doc: Doc, g: Geo, s: GarmentSpec, back: boolean): string {
  const { nw, fd } = g;
  const b = s.type === 'retroJersey' ? 30 : 24;
  const trim = s.trim ?? s.color;
  const sl = g.S[1] / (g.S[0] - nw);
  const tips = s.tipping ?? [];
  const band = (d: string, mid: string, l0: P, l1: P) =>
    trimPart(doc, d, trim, l0, l1, ribTex(mid, trim, b + 8) + tips.map((c, i) => strokePath(mid, c, tips.length > 1 ? 4.5 : 6, 1, tips.length > 1 ? ` transform="translate(0 ${(i - 0.5) * 8})"` : '')).join(''));
  const backLine = `M${pt([-nw, 0])} C${pt([-nw * 0.6, BD])} ${pt([nw * 0.6, BD])} ${pt([nw, 0])}`;
  if (back) {
    const h = b / 2;
    return band(`${backLine} L${pt([nw + b, sl * b])} C${pt([(nw + b) * 0.6, BD + b])} ${pt([-(nw + b) * 0.6, BD + b])} ${pt([-nw - b, sl * b])} Z`, `M${pt([-nw - h, sl * h])} C${pt([-(nw + h) * 0.6, BD + h])} ${pt([(nw + h) * 0.6, BD + h])} ${pt([nw + h, sl * h])}`, [-nw - b, 0], [nw + b, 0]);
  }
  const ig = doc.lin([0, 0], [0, fd], [[0, '#000', 0.1], [1, '#000', 0.5]]);
  let o = part(doc, { d: `${backLine} ${neckline(g, s, false)}Z`, fill: interior(s.color), shade: `<rect x="-300" y="-50" width="600" height="400" fill="url(#${ig})"/>` });
  if (s.collar === 'v') {
    // one mitred band; the seam runs down from the point
    const tip = fd + b * 1.35;
    const d = `M${pt([-nw, 0])} L0,${f(fd)} L${pt([nw, 0])} L${pt([nw + b, sl * b])} L0,${f(tip)} L${pt([-nw - b, sl * b])}Z`;
    return o + band(d, `M${pt([-nw - b / 2, (sl * b) / 2])} L0,${f((fd + tip) / 2)} L${pt([nw + b / 2, (sl * b) / 2])}`, [-nw - b, 0], [nw + b, 0]) + strokePath(`M0,${f(fd)} L0,${f(tip)}`, seamOn(trim), 2, 0.8);
  }
  const curve = (k: number) =>
    `M${pt([-nw - k, sl * k])} C${pt([-nw - k + 4, sl * k + (fd + k) * 0.6])} ${pt([-(nw + k) * 0.55, fd + k])} ${pt([0, fd + k])} C${pt([(nw + k) * 0.55, fd + k])} ${pt([nw + k - 4, sl * k + (fd + k) * 0.6])} ${pt([nw + k, sl * k])}`;
  return o + band(`${curve(b)} L${pt([nw, 0])} ${neckline(g, s, false)} Z`, curve(b / 2), [-nw - b, 0], [nw + b, 0]);
}

/** Polo collar: back = the fall lying flat over the neck seam; front = leaves + placket with buttons. */
function poloCollar(doc: Doc, g: Geo, s: GarmentSpec, back: boolean): string {
  const nw = g.nw;
  const trim = s.trim ?? s.color;
  const tips = s.tipping ?? [];
  // nested strokes along the outer edge → parallel tipping stripes just inside it
  const tipping = (edge: string) => {
    if (!tips.length) return '';
    const ws = tips.length > 1 ? [40, 28, 20, 10] : [30, 16];
    const cs = tips.length > 1 ? [tips[0], trim, tips[1], trim] : [tips[0], trim];
    return ws.map((w, i) => strokePath(edge, cs[i], w, 1)).join('');
  };
  const leaf = (d: string, edge: string, l0: P, l1: P) =>
    `<path d="${d}" fill="#000" opacity=".34" transform="translate(4 8)" filter="url(#${doc.blur(5)})"/>` +
    part(doc, { d, fill: trim, content: tipping(edge), shade: `<rect x="-700" y="-400" width="1400" height="1700" fill="url(#${doc.lin(l0, l1, [[0, '#fff', 0.1], [0.45, '#fff', 0.02], [1, '#000', 0.24]])})"/>`, grain: 0.06, rim: 0.18, outline: edgeOn(trim) });
  if (back) {
    // fold line just above the neck seam; the fall wraps forward over the shoulders at the ends
    const top = -6;
    const end: P = [nw + 46, 34];
    const edge = `M${pt(end)} C${pt([nw * 0.7, 60])} ${pt([nw * 0.35, 68])} ${pt([0, 68])} C${pt([-nw * 0.35, 68])} ${pt([-nw * 0.7, 60])} ${pt(mx(end))}`;
    const d = `M${pt([-nw + 6, top])} C${pt([-nw * 0.45, top - 5])} ${pt([nw * 0.45, top - 5])} ${pt([nw - 6, top])} C${pt([nw + 14, top + 4])} ${pt([nw + 34, 16])} ${pt(end)} ${edge.slice(edge.indexOf('C'))} C${pt([-nw - 34, 16])} ${pt([-nw - 14, top + 4])} ${pt([-nw + 6, top])}Z`;
    return leaf(d, edge, [0, top], [0, 68]) + fold(doc, `M${pt([-nw + 4, top + 5])} C${pt([-nw * 0.45, top - 2])} ${pt([nw * 0.45, top - 2])} ${pt([nw - 4, top + 5])}`, '#fff', 8, isDark(trim) ? 0.14 : 0.3, 3);
  }
  const pTop = g.fd + 6;
  const nb = s.buttons ?? 2;
  const pLen = nb >= 3 ? 210 : 150;
  const bc = isDark(s.color) ? shade(s.color, 0.14) : shade(s.color, -0.06);
  let o = part(doc, { d: `M-27,${pTop - 16} H27 V${pTop + pLen} H-27Z`, fill: s.color, shade: stitch(`M-21,${pTop} V${pTop + pLen - 6} H21 V${pTop}`, stitchOn(s.color), 0.6, 1.6, '5 4'), rim: 0.15, outline: edgeOn(s.color) });
  for (let i = 0; i < nb; i++) o += `<circle cx="0" cy="${f(pTop + 34 + i * ((pLen - 70) / Math.max(1, nb - 1)))}" r="10.5" fill="${bc}" stroke="${shade(bc, -0.3)}" stroke-width="1.4"/>`;
  // inside of the back, then the two leaves (right one built, left mirrored)
  o += part(doc, { d: `M${pt([-nw + 14, -30])} C${pt([-nw + 2, 20])} ${pt([-40, pTop - 10])} ${pt([0, pTop - 2])} C${pt([40, pTop - 10])} ${pt([nw - 2, 20])} ${pt([nw - 14, -30])} C${pt([nw * 0.5, -40])} ${pt([-nw * 0.5, -40])} ${pt([-nw + 14, -30])}Z`, fill: interior(s.color), rim: 0.5 });
  const edge = `M${pt([nw - 14, -30])} C${pt([nw + 16, -28])} ${pt([nw + 40, 24])} ${pt([nw + 36, 74])} C${pt([nw + 32, 100])} ${pt([nw + 4, 128])} ${pt([nw - 34, 150])} L${pt([40, pTop + 34])} L${pt([3, pTop - 4])}`;
  const d = `${edge} C${pt([40, pTop - 14])} ${pt([nw - 2, 22])} ${pt([nw - 14, -30])}Z`;
  return o + leaf(d, edge, [nw * 0.4, 0], [nw + 50, 150]) + leaf(mirrorPath(d), mirrorPath(edge), [-nw * 0.4, 0], [-nw - 50, 150]);
}

/* ------------------------------------------------------------------ main */
export function renderShirt(doc: Doc, s: GarmentSpec, view: GarmentView, print?: GarmentPrint): string {
  const g = geoFor(s);
  const back = view === 'back';
  const bodyD = bodyPath(g, s, back);
  const slR = sleevePath(g);
  const slL = mirrorPath(slR);
  const base = (s.pattern === 'stripes' || s.pattern === 'hoops') && s.colors?.length ? s.colors[0] : s.color;
  const sleeveFill = s.sleeveColor ?? base;
  const soft = lum(base) > 0.5 ? 0.7 : 1;
  const e = axis(g);
  const hy = g.H[1];

  // soft drop shadow + tighter contact shadow of the whole silhouette
  let sil = `<path d="${bodyD}"/><path d="${slR}"/><path d="${slL}"/>`;
  if (g.cuff) {
    const c = `M${pt(g.To)} L${pt(add(g.To, mul(e, g.cuff)))} L${pt(add(g.Ti, mul(e, g.cuff)))} L${pt(g.Ti)}Z`;
    sil += `<path d="${c}"/><path d="${mirrorPath(c)}"/>`;
  }
  let out = `<g opacity=".32" transform="translate(16 26)" filter="url(#${doc.blur(22)})">${sil}</g><g opacity=".28" transform="translate(4 7)" filter="url(#${doc.blur(5)})">${sil}</g>`;

  // body: pattern, fabric and the print (under the shading so folds pass over it), hem + shoulder seams
  const pr = back && print ? printMarkup(doc, print, s.printColor, s.printOutline, { nameY: 200, numTop: 262, numBottom: 532, width: 2 * g.A[0] - 150 }) : '';
  out += part(doc, {
    d: bodyD,
    fill: base,
    content: bodyPattern(g, s) + surface(doc, s, base) + pr,
    shade:
      bodyShade(doc, g, back, soft) +
      stitch(`M${pt([-g.H[0] - 10, hy - 22])} C${pt([-g.H[0] * 0.45, hy - 22 + g.dip])} ${pt([g.H[0] * 0.45, hy - 22 + g.dip])} ${pt([g.H[0] + 10, hy - 22])}`, stitchOn(base)) +
      strokePath(`M${pt([-g.nw, 0])} L${pt(mx(g.S))} M${pt([g.nw, 0])} L${pt(g.S)}`, seamOn(base), 1.8, 0.4),
    grain: 0.07,
    rim: 0.2 * soft,
    outline: edgeOn(base),
  });

  // sleeves (stripes follow the sleeve), casting a soft shadow onto the body
  out += `<g clip-path="url(#${doc.clip(bodyD)})"><g opacity=".3" filter="url(#${doc.blur(10)})" transform="translate(10 12)"><path d="${slR}"/><path d="${slL}"/></g></g>`;
  const mid = lerp(g.S, g.A, 0.5);
  const stripes = (s.pattern === 'stripes' || s.pattern === 'pinstripes') && !s.sleeveColor
    ? `<g transform="translate(${f(mid[0])} ${f(mid[1])}) rotate(${f((Math.atan2(e[1], e[0]) * 180) / Math.PI - 90)})">${vStripes(s, g.A[0])}</g>`
    : '';
  for (const left of [true, false]) {
    const [inside, band] = sleeveEnd(doc, g, s, sleeveFill);
    const sl = part(doc, { d: slR, fill: sleeveFill, content: stripes + surface(doc, s, sleeveFill), shade: sleeveShade(doc, g, left, soft) + inside, grain: 0.07, rim: 0.2 * soft, outline: edgeOn(sleeveFill) });
    out += `<g${left ? ' transform="scale(-1 1)"' : ''}>${sl}${band}</g>`;
  }
  return out + (s.collar === 'polo' ? poloCollar(doc, g, s, back) : ribCollar(doc, g, s, back));
}
