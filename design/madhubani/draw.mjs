// Alternative Mithila designs for the homepage art, kept for later.
// The live art is src/components/MithilaMemory.astro.
// Run `node design/madhubani/draw.mjs` to redraw the SVGs next to this file.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.dirname(fileURLToPath(import.meta.url));
const BG = '#1a1a1a';
const C = {
  cream: '#d8c9a8', gold: '#e7b84d', border: '#d8b34a', red: '#d85d66', orange: '#ef6a3f',
  pink: '#e84f78', magenta: '#cc5b8d', green: '#69b36d', blue: '#6b83c4', yellow: '#f0bf3f',
};
const f = (n) => n.toFixed(1);
const rad = (d) => (d * Math.PI) / 180;

// ---------- primitives ----------
const line = (d, color, w = 1.3, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const hatch = (d, color) => line(d, color, 1, 'opacity="0.8"');
const dbl = (d, color) => line(d, color, 3.8) + line(d, BG, 1.5);
const dot = (x, y, r, color) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${color}"/>`;
const circle = (x, y, r) => `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** Almond from base, pointing at `deg` (0 = up). */
function petal(bx, by, deg, length, width) {
  const ax = Math.sin(rad(deg));
  const ay = -Math.cos(rad(deg));
  const p = (t, s) => `${f(bx + ax * t * length - ay * s * width)} ${f(by + ay * t * length + ax * s * width)}`;
  return {
    outline: `M${p(0, 0)}C${p(0.25, 1)} ${p(0.7, 0.9)} ${p(1, 0)}C${p(0.7, -0.9)} ${p(0.25, -1)} ${p(0, 0)}Z`,
    rib: `M${p(0.18, 0)}L${p(0.8, 0)}`,
    at: (t, s = 0) => p(t, s).split(' ').map(Number),
  };
}

/** Point and heading (deg, 0 = up) on a cubic Bezier. */
function bez([p0, p1, p2, p3], t) {
  const m = 1 - t;
  const x = m ** 3 * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t ** 3 * p3[0];
  const y = m ** 3 * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t ** 3 * p3[1];
  const dx = 3 * m * m * (p1[0] - p0[0]) + 6 * m * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const dy = 3 * m * m * (p1[1] - p0[1]) + 6 * m * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  return { x, y, deg: (Math.atan2(dx, -dy) * 180) / Math.PI };
}
const bezPath = ([a, b, c, d]) => `M${a.join(' ')}C${b.join(' ')} ${c.join(' ')} ${d.join(' ')}`;

function flower(x, y, color, n = 8, len = 9, w = 3.4) {
  let s = '';
  for (let i = 0; i < n; i++) s += line(petal(x, y, (i * 360) / n, len, w).outline, color);
  return s + dot(x, y, 1.9, C.yellow);
}

// ---------- frames ----------
function frame(kind) {
  let s = line('M18 18H402V542H18Z', C.cream) + line('M40 40H380V520H40Z', C.cream, 1.3, 'opacity="0.5"');
  // band is 18..40 on every side; `along` runs on each edge, `o` is the outer edge, `i` the inner one
  const edges = [
    { n: 20, start: 40, span: 340, o: 21, i: 37, swap: false },
    { n: 20, start: 40, span: 340, o: 539, i: 523, swap: false },
    { n: 28, start: 40, span: 480, o: 21, i: 37, swap: true },
    { n: 28, start: 40, span: 480, o: 399, i: 383, swap: true },
  ];
  const P = (a, b, swap) => (swap ? `${f(b)} ${f(a)}` : `${f(a)} ${f(b)}`);
  for (const e of edges) {
    const step = e.span / e.n;
    for (let k = 0; k < e.n; k++) {
      const a0 = e.start + k * step;
      const mid = a0 + step / 2;
      if (kind === 'petals') {
        // a small upright petal per cell, alternating colours
        const dir = e.i > e.o ? 1 : -1;
        const deg = e.swap ? (dir > 0 ? 90 : -90) : dir > 0 ? 180 : 0;
        const [bx, by] = e.swap ? [e.o + dir * 2, mid] : [mid, e.o + dir * 2];
        s += line(petal(bx, by, deg, 15, 4.6).outline, k % 2 ? C.red : C.border);
        s += dot(...(e.swap ? [e.i, a0] : [a0, e.i]), 1.3, C.border);
      } else if (kind === 'zigzag') {
        const zig = (o, i) => `M${P(a0, o, e.swap)}L${P(mid, i, e.swap)}L${P(a0 + step, o, e.swap)}`;
        s += line(zig(e.o, e.i), C.border) + line(zig(e.o + (e.i - e.o) * 0.35, e.i + (e.i - e.o) * 0.0), C.border, 1, 'opacity="0.55"');
        s += dot(...(e.swap ? [e.o + (e.i - e.o) * 0.75, a0 + step] : [a0 + step, e.o + (e.i - e.o) * 0.75]), 1.3, C.red);
      } else if (kind === 'scallops') {
        const dir = e.i > e.o ? 1 : -1;
        const base = e.o + dir * 3;
        const arc = (depth) => `M${P(a0 + 1, base, e.swap)}Q${P(mid, base + dir * depth, e.swap)} ${P(a0 + step - 1, base, e.swap)}`;
        s += line(arc(26), C.border) + line(arc(14), C.blue, 1);
        s += dot(...(e.swap ? [base + dir * 4, mid] : [mid, base + dir * 4]), 1.4, C.red);
      }
    }
  }
  for (const [x, y] of [[29, 29], [391, 29], [29, 531], [391, 531]]) {
    s += dbl(circle(x, y, 6.5), C.blue) + dot(x, y, 2, C.blue);
  }
  return s;
}

const svg = (body, title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 560" width="840" height="1120">
<title>${title}</title>
<rect width="420" height="560" fill="${BG}"/>
${body}
</svg>`;

// ---------- A: peacock ----------
function peacock() {
  let s = frame('petals');
  // sun in the top right
  const sx = 322, sy = 102;
  for (let i = 0; i < 12; i++) s += line(petal(sx + Math.sin(rad(i * 30)) * 24, sy - Math.cos(rad(i * 30)) * 24, i * 30, 13, 3.4).outline, C.gold);
  s += dbl(circle(sx, sy, 19), C.gold) + dot(sx, sy, 6, C.red);

  // tail feathers fan up and to the left from the rump
  const bx = 176, by = 346;
  const feathers = [
    [-6, 186], [-20, 186], [-34, 178], [-48, 166], [-62, 150], [-76, 134],
  ];
  for (const [deg, L] of feathers) {
    const tip = petal(bx, by, deg, L, 0);
    const [ex, ey] = tip.at(1);
    s += line(`M${bx} ${by}L${f(ex)} ${f(ey)}`, C.green);
    for (let t = 0.2; t < 0.74; t += 0.07) {
      const [px, py] = tip.at(t);
      s += line(petal(px, py, deg - 38, 11, 0).rib, C.green, 1);
      s += line(petal(px, py, deg + 38, 11, 0).rib, C.green, 1);
    }
    const [eyeX, eyeY] = tip.at(1 - 46 / L);
    const eye = petal(eyeX, eyeY, deg, 46, 15);
    s += dbl(eye.outline, C.blue);
    s += line(petal(...eye.at(0.24), deg, 26, 8).outline, C.green);
    s += dot(...eye.at(0.52), 3.4, C.gold);
  }

  // body, wing, neck and head
  const body = 'M168 350C168 316 214 298 246 316C262 326 268 344 258 362C240 386 188 386 168 350Z';
  s += dbl('M210 380L205 424M205 424l-9 6M205 424l3 8M205 424l10 4', C.gold);
  s += dbl('M232 380L237 424M237 424l-9 6M237 424l3 8M237 424l10 4', C.gold);
  s += dbl('M250 320C276 298 260 262 276 236M236 312C254 290 246 262 262 238', C.blue);
  const neckOut = [[250, 320], [276, 298], [260, 262], [276, 236]];
  const neckIn = [[236, 312], [254, 290], [246, 262], [262, 238]];
  for (let t = 0.12; t < 0.9; t += 0.1) {
    const a = bez(neckIn, t), b = bez(neckOut, t);
    s += hatch(`M${f(a.x + (b.x - a.x) * 0.25)} ${f(a.y + (b.y - a.y) * 0.25)}L${f(a.x + (b.x - a.x) * 0.75)} ${f(a.y + (b.y - a.y) * 0.75)}`, C.blue);
  }
  s += dbl(body, C.blue);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6 - r; c++) s += hatch(`M${f(186 + c * 12 + r * 6)} ${f(336 + r * 10)}q6 6 12 0`, C.blue);
  const wing = petal(190, 334, 104, 62, 13);
  s += dbl(wing.outline, C.magenta) + hatch(wing.rib, C.magenta);
  for (let t = 0.25; t < 0.85; t += 0.12) {
    const [x1, y1] = wing.at(t, -0.7);
    const [x2, y2] = wing.at(t + 0.08, 0.7);
    s += hatch(`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`, C.magenta);
  }
  s += dbl(circle(270, 228, 11), C.blue) + dot(273, 225, 2.6, C.yellow);
  s += dbl('M280 222L296 229L280 235', C.gold);
  for (const [x2, y2] of [[256, 198], [270, 194], [284, 198]]) {
    s += line(`M270 218L${x2} ${y2}`, C.gold, 1.2) + dot(x2, y2, 2.6, C.red);
  }

  // lotus pond and a few flowers to fill the ground
  for (let i = 0; i < 16; i++) s += line(`M${52 + i * 20} 492q10 -10 20 0`, C.blue, 1.3, 'opacity="0.6"');
  for (let i = 0; i < 15; i++) s += line(`M${62 + i * 20} 506q10 -10 20 0`, C.blue, 1.3, 'opacity="0.6"');
  for (const x of [296, 340]) {
    for (const deg of [-35, 0, 35]) s += dbl(petal(x, 476, deg, 26, 7).outline, C.magenta);
  }
  for (const [x, y] of [[300, 168], [330, 230], [338, 300], [300, 410], [112, 440], [70, 390], [250, 150]]) s += flower(x, y, C.red, 4);
  return svg(s, 'Peacock');
}

// ---------- B: tree of life in a pot, with two parrots ----------
function treeOfLife() {
  let s = frame('zigzag');
  const branches = [
    [[210, 318], [180, 290], [128, 292], [82, 252]],
    [[210, 318], [194, 258], [156, 206], [114, 158]],
    [[210, 318], [210, 240], [212, 174], [210, 96]],
  ];
  const all = branches.flatMap((b) => [b, b.map(([x, y]) => [420 - x, y])]);
  all.length = 5; // the centre branch only once

  // trunk
  s += dbl('M192 438C198 400 192 356 204 318M228 438C222 400 228 356 216 318', C.cream);
  for (let y = 330; y < 432; y += 11) s += hatch(`M200 ${y}l10 7l10 -7`, C.cream);

  for (const b of all) {
    s += dbl(bezPath(b), C.green);
    for (let t = 0.34; t <= 0.92; t += 0.11) {
      const p = bez(b, t);
      for (const side of [-1, 1]) {
        const leaf = petal(p.x, p.y, p.deg + side * 52, 22, 6);
        s += dbl(leaf.outline, C.green) + hatch(leaf.rib, C.green);
      }
    }
    const end = bez(b, 1);
    s += flower(end.x, end.y, C.red, 8, 12, 4);
  }

  // two parrots on the lower branches, facing the trunk
  const parrot = (mirror) => {
    const DY = 124;
    const g = (x) => (mirror ? 420 - x : x);
    const P = (pts) => pts.map(([x, y]) => `${f(g(x))} ${f(y + DY)}`);
    const body = `M${P([[120, 262]])}C${P([[124, 236], [148, 226], [162, 238]]).join(' ')}C${P([[172, 250], [164, 278], [140, 286]]).join(' ')}C${P([[128, 290], [118, 280], [120, 262]]).join(' ')}Z`;
    let p = '';
    for (const dx of [0, 7, 14]) p += dbl(`M${P([[126 + dx * 0.3, 282]])}C${P([[116 - dx, 300], [104 - dx, 318], [92 - dx, 340]]).join(' ')}`, C.blue);
    p += dbl(body, C.green);
    const wing = petal(g(158), 246 + DY, mirror ? 135 : 225, 40, 9);
    p += dbl(wing.outline, C.blue) + hatch(wing.rib, C.blue);
    p += dbl(`M${P([[202, 290]])}C${P([[176, 284], [150, 290], [118, 286]]).join(' ')}`, C.cream);
    p += dbl(petal(g(118), 410, mirror ? 60 : -60, 18, 5).outline, C.green);
    p += dbl(circle(g(162), 232 + DY, 10), C.green);
    p += dbl(`M${P([[170, 226]])}Q${P([[184, 228]])} ${P([[176, 242]])}`, C.red);
    p += dot(g(164), 229 + DY, 2.4, C.yellow);
    p += line(`M${P([[154, 240]])}Q${P([[162, 246]])} ${P([[170, 240]])}`, C.red, 1.2);
    return p;
  };
  s += parrot(false) + parrot(true);

  // pot (kalash)
  const pot = 'M186 446C156 458 158 500 190 512H230C262 500 264 458 234 446Z';
  s += dbl('M180 438H240', C.gold) + dbl('M188 438L186 446M232 438L234 446', C.gold);
  s += dbl(pot, C.gold);
  s += dbl('M170 470Q210 480 250 470', C.red);
  for (let i = 0; i < 9; i++) s += dot(178 + i * 8, 488 + (i % 2) * 4, 1.6, C.red);

  for (const [x, y] of [[86, 96], [334, 96], [80, 480], [340, 480], [140, 120], [280, 120]]) s += flower(x, y, C.magenta, 4);
  return svg(s, 'Tree of life');
}

// ---------- C: two fish chasing each other in a circle ----------
function fishMandala() {
  let s = frame('scallops');
  const cx = 210, cy = 282;

  // outer ring of petals
  for (let i = 0; i < 24; i++) {
    const a = i * 15;
    const p = petal(cx + Math.sin(rad(a)) * 128, cy - Math.cos(rad(a)) * 128, a, 22, 6);
    s += dbl(p.outline, i % 2 ? C.gold : C.red);
  }
  s += dbl(circle(cx, cy, 122), C.gold);

  // fish bodies follow the circle; half-thickness grows to the head and closes at the nose
  const R = 92;
  const fish = (a0, a1, color) => {
    const N = 48;
    const pt = (t, side) => {
      const a = rad(a0 + (a1 - a0) * t);
      const k = t < 0.62 ? (0.62 - t) / 0.62 : (t - 0.62) / 0.38;
      const h = 19 * (t < 0.62 ? 0.22 + 0.78 * Math.sqrt(1 - k * k) : Math.sqrt(Math.max(0, 1 - k * k)));
      const r = R + side * h;
      return [cx + Math.sin(a) * r, cy - Math.cos(a) * r];
    };
    const outer = Array.from({ length: N + 1 }, (_, i) => pt(i / N, 1));
    const inner = Array.from({ length: N + 1 }, (_, i) => pt(1 - i / N, -1));
    const body = 'M' + [...outer, ...inner].map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
    const id = `body${a0}`;
    let g = `<clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})">`;
    const polar = (r, deg) => `${f(cx + Math.sin(rad(deg)) * r)} ${f(cy - Math.cos(rad(deg)) * r)}`;
    [-9, 0, 9].forEach((off, row) => {
      for (let deg = a0 + 10 + (row % 2) * 3.5; deg < a0 + (a1 - a0) * 0.74; deg += 7) {
        g += hatch(`M${polar(R + off - 4.5, deg)}Q${polar(R + off, deg - 5.5)} ${polar(R + off + 4.5, deg)}`, color);
      }
    });
    g += '</g>';
    // tail fan at the start
    const a = rad(a0);
    const [tx, ty] = [cx + Math.sin(a) * R, cy - Math.cos(a) * R];
    const back = a0 - 90 - (a1 > a0 ? 0 : 180);
    const t1 = petal(tx, ty, back - 32, 28, 0).at(1);
    const t2 = petal(tx, ty, back + 32, 28, 0).at(1);
    const tm = petal(tx, ty, back, 16, 0).at(1);
    const tail = `M${f(tx)} ${f(ty)}L${f(t1[0])} ${f(t1[1])}Q${f(tm[0])} ${f(tm[1])} ${f(t2[0])} ${f(t2[1])}Z`;
    let out = dbl(tail, color);
    for (const k of [-16, 0, 16]) out += hatch(`M${f(tx)} ${f(ty)}L${petal(tx, ty, back + k, 16, 0).at(1).map(f).join(' ')}`, color);
    // fins
    const finAt = (t, side) => {
      const fa = a0 + (a1 - a0) * t;
      const [x, y] = pt(t, side);
      return petal(x, y, side > 0 ? fa - 45 : fa - 135, 18, 5);
    };
    for (const side of [1, -1]) out += dbl(finAt(0.55, side).outline, color);
    out += g + dbl(body, color);
    // gill and eye
    const gill = [pt(0.78, 1), pt(0.74, 0), pt(0.78, -1)];
    out += line(`M${gill[0].map(f).join(' ')}Q${gill[1].map(f).join(' ')} ${gill[2].map(f).join(' ')}`, color, 1.2);
    const ea = rad(a0 + (a1 - a0) * 0.87);
    const [ex, ey] = [cx + Math.sin(ea) * (R + 4), cy - Math.cos(ea) * (R + 4)];
    out += dbl(circle(ex, ey, 4.6), color) + dot(ex, ey, 2, C.yellow);
    return out;
  };
  s += fish(20, 160, C.orange) + fish(200, 340, C.pink);

  // lotus at the centre
  for (let i = 0; i < 8; i++) {
    const p = petal(cx, cy, i * 45, 44, 11);
    s += dbl(p.outline, C.magenta) + hatch(p.rib, C.magenta);
  }
  for (let i = 0; i < 8; i++) s += line(petal(cx, cy, i * 45 + 22.5, 26, 7).outline, C.gold);
  s += dbl(circle(cx, cy, 10), C.gold) + dot(cx, cy, 4, C.red);

  // sun and moon above, lotus buds below
  for (let i = 0; i < 12; i++) s += line(petal(92 + Math.sin(rad(i * 30)) * 20, 92 - Math.cos(rad(i * 30)) * 20, i * 30, 11, 3).outline, C.gold);
  s += dbl(circle(92, 92, 15), C.gold) + dot(92, 92, 5, C.red);
  s += dbl('M336 76A20 20 0 1 0 336 112A15 15 0 1 1 336 76Z', C.cream);
  for (const x of [90, 150, 210, 270, 330]) {
    s += line(`M${x} 506V476`, C.green);
    s += dbl(petal(x, 478, 0, 26, 8).outline, C.magenta);
    s += line(petal(x, 494, -55, 16, 5).outline, C.green) + line(petal(x, 494, 55, 16, 5).outline, C.green);
  }
  return svg(s, 'Fish mandala');
}

for (const [name, draw] of [['peacock', peacock], ['tree-of-life', treeOfLife], ['fish-mandala', fishMandala]]) {
  const out = draw();
  fs.writeFileSync(path.join(OUT, `${name}.svg`), out);
  console.log('wrote', name);
}
