// The Mithila fish, facing right. It fills the box from (84, 218) to (198, 326).
// Draw each outline twice, a wide line then a thin page-colored one on top, to get two parallel lines.
export const fishBody = 'M110 272C134 236 174 236 198 272C174 308 134 308 110 272Z';
export const fishTail = 'M110 272L84 245Q95 272 84 299Z';
export const dorsalFin = 'M140 249C146 227 166 220 181 228C172 234 168 242 168 252';
export const ventralFin = 'M140 295C146 317 166 324 181 316C172 310 168 302 168 292';
export const finHatch = [
  'M149 246L153 233',
  'M157 243L162 228',
  'M165 244L171 231',
  'M149 298L153 311',
  'M157 301L162 316',
  'M165 300L171 313',
];
export const tailHatch = ['M104 266L92 255', 'M104 272L91 272', 'M104 278L92 289'];
export const fishScales = Array.from({ length: 8 }, (_, row) =>
  Array.from({ length: 7 }, (_, col) => {
    const x = 112 + col * 10 + (row % 2) * 5;
    const y = 246 + row * 7.5;
    return `M${x.toFixed(1)} ${y.toFixed(1)}q5 6.5 10 0`;
  }),
).flat();
