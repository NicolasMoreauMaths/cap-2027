/* suite.js : lit les leçons écrites dans lecons1 et lecons2 et les range comme celles de traits.js */
import { T1 } from './lecons1.js';
import { T2, SUITE } from './lecons2.js';
export const MODELES = {}, EXOS = {}, SOUCIS = {};
const trace = s => s[0] !== 'o' ? s : (([x, y, a, b = a]) => `M${x - a} ${y}A${a} ${b} 0 1 1 ${x + a} ${y}A${a} ${b} 0 1 1 ${x - a} ${y}`)(s.slice(1).split(',').map(Number));
let L, id, F;
for (const l of (T1 + T2).split('\n')) {
  if (!l.trim()) continue; const c = l[0], p = l.slice(2).split('|');
  if (c === 'F' || c === 'X') { F = c === 'F'; id = p[0]; L = [p[1], p[2], [], '', []]; (F ? MODELES : EXOS)[id] = L; if (F) SOUCIS[id] = []; }
  else if (c === '-') L[2].push(F ? [p[0], p[1], ...p[2].split(';').map(trace)] : [p[0], p[1], +p[2]]);
  else if (c === '!') SOUCIS[id].push([p[0], p[1], +p[2]]);
  else if (c === '>') { L[3] = p[0]; L[4] = p.slice(1); }
}
export const PROGRAMME = Object.fromEntries(Object.entries(SUITE).map(([n, s]) => [n, s.split(' ')]));
