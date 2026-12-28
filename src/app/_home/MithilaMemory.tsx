import { Fragment } from 'react';
import Water from '@/components/Water';
import { dorsalFin, finHatch, fishBody, fishScales, fishTail, tailHatch, ventralFin } from '@/lib/mithilaFish';
import s from './MithilaMemory.module.css';

type Props = {
  variant?: 'muted' | 'color';
  caption?: string;
};

// Mithila line work (kachni) draws every shape with two parallel lines.
// Each "double" path is stroked twice: a wide line in the motif's colour,
// then a thin line in the page colour on top, which leaves two lines.

const f = (n: number) => n.toFixed(1);

/** An almond shape (petal, leaf, ray) from `base`, pointing at angle `deg` (0 = up). */
function petal(bx: number, by: number, deg: number, length: number, width: number) {
  const a = (deg * Math.PI) / 180;
  const ax = Math.sin(a);
  const ay = -Math.cos(a);
  const p = (t: number, s: number) =>
    `${f(bx + ax * t * length + ay * -s * width)} ${f(by + ay * t * length + ax * s * width)}`;
  return {
    outline: `M${p(0, 0)}C${p(0.25, 1)} ${p(0.7, 0.9)} ${p(1, 0)}C${p(0.7, -0.9)} ${p(0.25, -1)} ${p(0, 0)}Z`,
    rib: `M${p(0.18, 0)}L${p(0.8, 0)}`,
  };
}

/** Triangles for one side of the border band, base on the outer edge. */
function borderTriangles(count: number, start: number, span: number, outer: number, inner: number) {
  const step = span / count;
  return Array.from({ length: count }, (_, i) => {
    const s0 = start + i * step + 1;
    const s1 = start + (i + 1) * step - 1;
    const mid = (s0 + s1) / 2;
    const cy = (outer * 2 + inner) / 3;
    const shrink = (s: number, o: number) => [mid + (s - mid) * 0.42, cy + (o - cy) * 0.42];
    const [a, b, c] = [shrink(s0, outer), shrink(s1, outer), shrink(mid, inner)];
    return {
      outer: [
        [s0, outer],
        [s1, outer],
        [mid, inner],
      ],
      inner: [a, b, c],
    };
  });
}

const toPath = (points: number[][], swap = false) =>
  'M' + points.map(([s, o]) => (swap ? `${f(o)} ${f(s)}` : `${f(s)} ${f(o)}`)).join('L') + 'Z';

const top = borderTriangles(20, 40, 340, 21, 37);
const bottom = borderTriangles(20, 40, 340, 539, 523);
const left = borderTriangles(28, 40, 480, 21, 37);
const right = borderTriangles(28, 40, 480, 399, 383);

const borderOuter = [
  ...top.map((t) => toPath(t.outer)),
  ...bottom.map((t) => toPath(t.outer)),
  ...left.map((t) => toPath(t.outer, true)),
  ...right.map((t) => toPath(t.outer, true)),
];
const borderInner = [
  ...top.map((t) => toPath(t.inner)),
  ...bottom.map((t) => toPath(t.inner)),
  ...left.map((t) => toPath(t.inner, true)),
  ...right.map((t) => toPath(t.inner, true)),
];
const corners = [
  [29, 29],
  [391, 29],
  [29, 531],
  [391, 531],
];

// Sun
const sun = { x: 210, y: 116 };
// Every ray points up and is then turned into place, so that it can stretch along its own length.
const sunRays = Array.from({ length: 16 }, (_, i) => ({
  turn: `rotate(${i * 22.5} ${sun.x} ${sun.y})`,
  outline: petal(sun.x, sun.y - 35, 0, i % 2 ? 15 : 22, 4.2).outline,
}));
// A streak of light that shoots out between two rays. It only shows while the sun is moving.
const sunLight = `M${sun.x} ${sun.y - 58}v-9`;
const sunDots = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  return [sun.x + Math.cos(a) * 15, sun.y + Math.sin(a) * 15];
});

// Fish, drawn facing right; the right-hand fish is the same drawing mirrored.
// Its shapes are in src/lib/mithilaFish.ts, which the music page's pond uses too.

// Vines up the sides, drawn on the left and mirrored to the right.
const vineStem = 'M62 452C70 384 54 302 64 188';
const vineLeaves = Array.from({ length: 11 }, (_, i) => {
  const y = 198 + i * 24;
  return [petal(62, y + 4, -52, 20, 5.5), petal(63, y + 16, 44, 15, 4.5)];
}).flat();

// Lotus
const lotusBase = { x: 210, y: 436 };
const lotusPetals = [
  petal(lotusBase.x, lotusBase.y, 0, 82, 12),
  petal(lotusBase.x, lotusBase.y, -30, 72, 11),
  petal(lotusBase.x, lotusBase.y, 30, 72, 11),
  petal(lotusBase.x, lotusBase.y, -60, 58, 10),
  petal(lotusBase.x, lotusBase.y, 60, 58, 10),
];
const lotusBowl = 'M164 438Q210 462 256 438';
const lotusDots = Array.from({ length: 11 }, (_, i) => [170 + i * 8, 458 + (i % 2) * 4]);

// Small flowers fill the open ground, as Mithila painting leaves little empty space.
const flowers = [
  [98, 96],
  [322, 96],
  [128, 196],
  [292, 196],
  [110, 360],
  [310, 360],
].map(([x, y]) => ({ x, y, petals: [0, 90, 180, 270].map((deg) => petal(x, y, deg, 9, 3.6).outline) }));

const water = [
  { y: 484, from: 52, count: 16 },
  { y: 498, from: 62, count: 15 },
  { y: 512, from: 52, count: 16 },
].map(({ y, from, count }) => ({
  // One wave more than fits. The clip hides it until the row flows along.
  waves: Array.from({ length: count + 1 }, (_, i) => `M${from + i * 20} ${y}q10 -10 20 0`),
  clip: { x: from - 1, y: y - 7, width: count * 20 + 2, height: 9 },
}));

/** A shape drawn twice: the wide coloured line, then the thin gap line on top. */
function Double({ d }: { d: string }) {
  return (
    <>
      <path className={s.line} d={d} />
      <path className={s.gap} d={d} />
    </>
  );
}

export default function MithilaMemory({
  variant = 'muted',
  caption = 'A small nod to Madhubani, Bihar, and the Mithila paintings I grew up around through my mother and aunt.',
}: Props) {
  return (
    <figure className={`${s.memory} ${variant === 'color' ? s.color : ''}`}>
      <div className="relative w-full">
        <svg viewBox="0 0 420 560" role="img" aria-labelledby="mithila-title mithila-desc">
          <title id="mithila-title">Mithila-inspired painting from Madhubani, Bihar</title>
          <desc id="mithila-desc">
            A line illustration in the Mithila style: a sun at the top, two fish facing each other, a lotus rising from
            water, vines up both sides and a border of triangles.
          </desc>

          <defs>
            <clipPath id="mithila-fish-body">
              <path d={fishBody} />
            </clipPath>
            <clipPath id="mithila-water">
              {water.map(({ clip }) => (
                <rect key={clip.y} {...clip} />
              ))}
            </clipPath>
          </defs>

          <g className={s.frame}>
            <rect x="18" y="18" width="384" height="524" />
            <rect x="40" y="40" width="340" height="480" />
          </g>

          <g className={s.border}>
            {borderOuter.map((d, i) => (
              <path key={i} d={d} />
            ))}
            {borderInner.map((d, i) => (
              <path key={i} className={s.hatch} d={d} />
            ))}
          </g>

          <g className={s.corners}>
            {corners.map(([x, y], i) => (
              <Fragment key={i}>
                <circle className={s.line} cx={x} cy={y} r="6.5" />
                <circle className={s.gap} cx={x} cy={y} r="6.5" />
                <circle className={s.dot} cx={x} cy={y} r="2" />
              </Fragment>
            ))}
          </g>

          <g className={s.sun}>
            <g className={s.turning}>
              {sunRays.map((ray, i) => (
                <g key={i} transform={ray.turn} className={i % 2 ? s.late : undefined}>
                  <g className={s.ray}>
                    <Double d={ray.outline} />
                  </g>
                  <g transform={`rotate(11.25 ${sun.x} ${sun.y})`}>
                    <path className={s.light} d={sunLight} />
                  </g>
                </g>
              ))}
              {sunDots.map(([x, y], i) => (
                <circle key={i} className={s.dot} cx={x} cy={y} r="1.7" />
              ))}
            </g>
            <circle className={s.line} cx={sun.x} cy={sun.y} r="29" />
            <circle className={s.gap} cx={sun.x} cy={sun.y} r="29" />
            <circle className={s.hatch} cx={sun.x} cy={sun.y} r="21" />
            <circle className={`${s.dot} ${s.sunCore}`} cx={sun.x} cy={sun.y} r="7" />
          </g>

          {(['left', 'right'] as const).map((side) => (
            <g
              key={side}
              className={s.vine}
              transform={side === 'right' ? 'translate(420 0) scale(-1 1)' : undefined}
            >
              <Double d={vineStem} />
              {vineLeaves.map((leaf, i) => (
                <Fragment key={i}>
                  <Double d={leaf.outline} />
                  <path className={s.hatch} d={leaf.rib} />
                </Fragment>
              ))}
              <circle className={s.line} cx="64" cy="181" r="4" />
              <circle className={s.gap} cx="64" cy="181" r="4" />
            </g>
          ))}

          {(['left', 'right'] as const).map((side) => (
            <g
              key={side}
              className={side === 'left' ? s.fishLeft : s.fishRight}
              transform={side === 'right' ? 'translate(420 0) scale(-1 1)' : undefined}
            >
              <g clipPath="url(#mithila-fish-body)">
                {fishScales.map((d, i) => (
                  <path key={i} className={s.hatch} d={d} />
                ))}
              </g>
              {[dorsalFin, ventralFin, fishTail].map((d) => (
                <Double key={d} d={d} />
              ))}
              {[...finHatch, ...tailHatch].map((d) => (
                <path key={d} className={s.hatch} d={d} />
              ))}
              <Double d={fishBody} />
              <path d="M176 250Q166 272 176 294" />
              <circle className={s.line} cx="186" cy="266" r="5.5" />
              <circle className={s.gap} cx="186" cy="266" r="5.5" />
              <circle className={`${s.dot} ${s.eye}`} cx="187" cy="266" r="2.2" />
            </g>
          ))}

          <g className={s.meeting}>
            {[262, 272, 282].map((y) => (
              <circle key={y} className={s.dot} cx="210" cy={y} r="1.8" />
            ))}
          </g>

          <g className={s.flowers}>
            {flowers.map((flower, i) => (
              <Fragment key={i}>
                {flower.petals.map((d) => (
                  <path key={d} d={d} />
                ))}
                <circle className={s.dot} cx={flower.x} cy={flower.y} r="1.8" />
              </Fragment>
            ))}
          </g>

          <g className={s.lotus}>
            <g className={s.swaying}>
              {lotusPetals.map((p, i) => (
                <Fragment key={i}>
                  <Double d={p.outline} />
                  <path className={s.hatch} d={p.rib} />
                </Fragment>
              ))}
            </g>
            <Double d={lotusBowl} />
            {lotusDots.map(([x, y], i) => (
              <circle key={i} className={s.dot} cx={x} cy={y} r="1.6" />
            ))}
          </g>

          <g className={s.water} clipPath="url(#mithila-water)">
            <g className={s.flowing}>
              {water
                .flatMap(({ waves }) => waves)
                .map((d) => (
                  <path key={d} d={d} />
                ))}
            </g>
          </g>
        </svg>
        <Water label="Poke the water" className="top-[83.2%] left-[9.8%] h-[9.6%] w-[80.4%]" />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
