// Abschrift der International Tables, Vol. A (2006), Part 6 (Ebenengruppe Nr. n auf S. 91 + n, Nr. 17 auf
// S. 108–109), bis crystallography-common#171 Teil der Tabelle der App (js/ebenengruppen.js). Sie ist die unabhängige
// Gegenprobe zu symcrys (dort eigene Transkription der ITA 2016, Kap. 2.2) in tests/kern.test.mjs; die App selbst nutzt
// sie nicht.
//
// Koordinaten in Bruchteilen der Gittervektoren, a nach unten, b nach rechts (ITA Abschn. 2.2.6.1).
// Schreibweise wie in ITA, mit „-x“ statt Querstrich:
//   ops         Koordinaten der allgemeinen Lage, Reihenfolge und Nummern (1), (2) … wie in ITA
//   opsText     ITA „Symmetry operations“ zu ops, in derselben Reihenfolge
//   aeText      ITA „Asymmetric unit“: die Ungleichungen
//   zentrText   bei c-Gruppen: ITA „Symmetry operations“ für den (1/2,1/2)+ Satz
//   erzeugende  ITA „Generators selected“ ohne (1) und die Gittertranslationen (Nummern in ops)
//   ecken       Ecken des Polygons der asymmetrischen Einheit, im Gegenuhrzeigersinn ab der untersten
//   wyckoff     Buchstabe, Zähligkeit, orientierte Lagesymmetrie, Koordinaten (nur der (0,0)+ Satz)

/** @import { Vec2 } from '../lib/common/js/typen.js' */
/** @import { Wyckoff } from '../js/ebenengruppen.js' */
/**
 * @typedef {object} Abschrift
 * @property {string} symbol
 * @property {string[]} ops
 * @property {string} aeText
 * @property {string[]} opsText
 * @property {string[]} [zentrText]
 * @property {Vec2[]} [zentrierung]
 * @property {number[]} erzeugende
 * @property {Vec2[]} ecken
 * @property {Wyckoff[]} wyckoff
 */

/** @type {Vec2[]} */
const ZENTRIERUNG_C = [[0, 0], [1 / 2, 1 / 2]];

/** @type {Abschrift[]} */
export const ITA2006 = [
  {
    symbol: 'p1',
    ecken: [[0, 0], [1, 0], [1, 1], [0, 1]],
    ops: ['x,y'],
    aeText: '0 ≤ x ≤ 1; 0 ≤ y ≤ 1',
    opsText: ['1'],
    erzeugende: [],
    wyckoff: [
      { b: 'a', n: 1, sym: '1', koord: ['x,y'] },
    ],
  },
  {
    symbol: 'p2',
    ecken: [[0, 0], [1 / 2, 0], [1 / 2, 1], [0, 1]],
    ops: ['x,y', '-x,-y'],
    aeText: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1',
    opsText: ['1', '2 0,0'],
    erzeugende: [2],
    wyckoff: [
      { b: 'e', n: 2, sym: '1', koord: ['x,y', '-x,-y'] },
      { b: 'd', n: 1, sym: '2', koord: ['1/2,1/2'] },
      { b: 'c', n: 1, sym: '2', koord: ['1/2,0'] },
      { b: 'b', n: 1, sym: '2', koord: ['0,1/2'] },
      { b: 'a', n: 1, sym: '2', koord: ['0,0'] },
    ],
  },
  {
    symbol: 'pm',
    ecken: [[0, 0], [1 / 2, 0], [1 / 2, 1], [0, 1]],
    ops: ['x,y', '-x,y'],
    aeText: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1',
    opsText: ['1', 'm 0,y'],
    erzeugende: [2],
    wyckoff: [
      { b: 'c', n: 2, sym: '1', koord: ['x,y', '-x,y'] },
      { b: 'b', n: 1, sym: '.m.', koord: ['1/2,y'] },
      { b: 'a', n: 1, sym: '.m.', koord: ['0,y'] },
    ],
  },
  {
    symbol: 'pg',
    ecken: [[0, 0], [1 / 2, 0], [1 / 2, 1], [0, 1]],
    ops: ['x,y', '-x,y+1/2'],
    aeText: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1',
    opsText: ['1', 'b 0,y'],
    erzeugende: [2],
    wyckoff: [
      { b: 'a', n: 2, sym: '1', koord: ['x,y', '-x,y+1/2'] },
    ],
  },
  {
    symbol: 'cm',
    zentrierung: ZENTRIERUNG_C,
    ecken: [[0, 0], [1 / 2, 0], [1 / 2, 1 / 2], [0, 1 / 2]],
    ops: ['x,y', '-x,y'],
    aeText: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1/2',
    opsText: ['1', 'm 0,y'],
    zentrText: ['t(1/2,1/2)', 'b 1/4,y'],
    erzeugende: [2],
    wyckoff: [
      { b: 'b', n: 4, sym: '1', koord: ['x,y', '-x,y'] },
      { b: 'a', n: 2, sym: '.m.', koord: ['0,y'] },
    ],
  },
  {
    symbol: 'p2mm',
    ecken: [[0, 0], [1 / 2, 0], [1 / 2, 1 / 2], [0, 1 / 2]],
    ops: ['x,y', '-x,-y', '-x,y', 'x,-y'],
    aeText: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1/2',
    opsText: ['1', '2 0,0', 'm 0,y', 'm x,0'],
    erzeugende: [2, 3],
    wyckoff: [
      { b: 'i', n: 4, sym: '1', koord: ['x,y', '-x,-y', '-x,y', 'x,-y'] },
      { b: 'h', n: 2, sym: '.m.', koord: ['1/2,y', '1/2,-y'] },
      { b: 'g', n: 2, sym: '.m.', koord: ['0,y', '0,-y'] },
      { b: 'f', n: 2, sym: '..m', koord: ['x,1/2', '-x,1/2'] },
      { b: 'e', n: 2, sym: '..m', koord: ['x,0', '-x,0'] },
      { b: 'd', n: 1, sym: '2mm', koord: ['1/2,1/2'] },
      { b: 'c', n: 1, sym: '2mm', koord: ['1/2,0'] },
      { b: 'b', n: 1, sym: '2mm', koord: ['0,1/2'] },
      { b: 'a', n: 1, sym: '2mm', koord: ['0,0'] },
    ],
  },
  {
    symbol: 'p2mg',
    ecken: [[0, 0], [1 / 4, 0], [1 / 4, 1], [0, 1]],
    ops: ['x,y', '-x,-y', '-x+1/2,y', 'x+1/2,-y'],
    aeText: '0 ≤ x ≤ 1/4; 0 ≤ y ≤ 1',
    opsText: ['1', '2 0,0', 'm 1/4,y', 'a x,0'],
    erzeugende: [2, 3],
    wyckoff: [
      { b: 'd', n: 4, sym: '1', koord: ['x,y', '-x,-y', '-x+1/2,y', 'x+1/2,-y'] },
      { b: 'c', n: 2, sym: '.m.', koord: ['1/4,y', '3/4,-y'] },
      { b: 'b', n: 2, sym: '2..', koord: ['0,1/2', '1/2,1/2'] },
      { b: 'a', n: 2, sym: '2..', koord: ['0,0', '1/2,0'] },
    ],
  },
  {
    symbol: 'p2gg',
    ecken: [[0, 0], [1 / 2, 0], [1 / 2, 1 / 2], [0, 1 / 2]],
    ops: ['x,y', '-x,-y', '-x+1/2,y+1/2', 'x+1/2,-y+1/2'],
    aeText: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1/2',
    opsText: ['1', '2 0,0', 'b 1/4,y', 'a x,1/4'],
    erzeugende: [2, 3],
    wyckoff: [
      { b: 'c', n: 4, sym: '1', koord: ['x,y', '-x,-y', '-x+1/2,y+1/2', 'x+1/2,-y+1/2'] },
      { b: 'b', n: 2, sym: '2..', koord: ['1/2,0', '0,1/2'] },
      { b: 'a', n: 2, sym: '2..', koord: ['0,0', '1/2,1/2'] },
    ],
  },
  {
    symbol: 'c2mm',
    zentrierung: ZENTRIERUNG_C,
    ecken: [[0, 0], [1 / 4, 0], [1 / 4, 1 / 2], [0, 1 / 2]],
    ops: ['x,y', '-x,-y', '-x,y', 'x,-y'],
    aeText: '0 ≤ x ≤ 1/4; 0 ≤ y ≤ 1/2',
    opsText: ['1', '2 0,0', 'm 0,y', 'm x,0'],
    zentrText: ['t(1/2,1/2)', '2 1/4,1/4', 'b 1/4,y', 'a x,1/4'],
    erzeugende: [2, 3],
    wyckoff: [
      { b: 'f', n: 8, sym: '1', koord: ['x,y', '-x,-y', '-x,y', 'x,-y'] },
      { b: 'e', n: 4, sym: '.m.', koord: ['0,y', '0,-y'] },
      { b: 'd', n: 4, sym: '..m', koord: ['x,0', '-x,0'] },
      { b: 'c', n: 4, sym: '2..', koord: ['1/4,1/4', '3/4,1/4'] },
      { b: 'b', n: 2, sym: '2mm', koord: ['0,1/2'] },
      { b: 'a', n: 2, sym: '2mm', koord: ['0,0'] },
    ],
  },
  {
    symbol: 'p4',
    ecken: [[0, 0], [1 / 2, 0], [1 / 2, 1 / 2], [0, 1 / 2]],
    ops: ['x,y', '-x,-y', '-y,x', 'y,-x'],
    aeText: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1/2',
    opsText: ['1', '2 0,0', '4+ 0,0', '4- 0,0'],
    erzeugende: [2, 3],
    wyckoff: [
      { b: 'd', n: 4, sym: '1', koord: ['x,y', '-x,-y', '-y,x', 'y,-x'] },
      { b: 'c', n: 2, sym: '2..', koord: ['1/2,0', '0,1/2'] },
      { b: 'b', n: 1, sym: '4..', koord: ['1/2,1/2'] },
      { b: 'a', n: 1, sym: '4..', koord: ['0,0'] },
    ],
  },
  {
    symbol: 'p4mm',
    ecken: [[0, 0], [1 / 2, 1 / 2], [0, 1 / 2]],
    ops: ['x,y', '-x,-y', '-y,x', 'y,-x', '-x,y', 'x,-y', 'y,x', '-y,-x'],
    aeText: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1/2; x ≤ y',
    opsText: ['1', '2 0,0', '4+ 0,0', '4- 0,0', 'm 0,y', 'm x,0', 'm x,x', 'm x,-x'],
    erzeugende: [2, 3, 5],
    wyckoff: [
      { b: 'g', n: 8, sym: '1', koord: ['x,y', '-x,-y', '-y,x', 'y,-x', '-x,y', 'x,-y', 'y,x', '-y,-x'] },
      { b: 'f', n: 4, sym: '..m', koord: ['x,x', '-x,-x', '-x,x', 'x,-x'] },
      { b: 'e', n: 4, sym: '.m.', koord: ['x,1/2', '-x,1/2', '1/2,x', '1/2,-x'] },
      { b: 'd', n: 4, sym: '.m.', koord: ['x,0', '-x,0', '0,x', '0,-x'] },
      { b: 'c', n: 2, sym: '2mm.', koord: ['1/2,0', '0,1/2'] },
      { b: 'b', n: 1, sym: '4mm', koord: ['1/2,1/2'] },
      { b: 'a', n: 1, sym: '4mm', koord: ['0,0'] },
    ],
  },
  {
    symbol: 'p4gm',
    ecken: [[0, 0], [1 / 2, 0], [0, 1 / 2]],
    ops: ['x,y', '-x,-y', '-y,x', 'y,-x', '-x+1/2,y+1/2', 'x+1/2,-y+1/2', 'y+1/2,x+1/2', '-y+1/2,-x+1/2'],
    aeText: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1/2; y ≤ 1/2 − x',
    opsText: ['1', '2 0,0', '4+ 0,0', '4- 0,0', 'b 1/4,y', 'a x,1/4', 'g(1/2,1/2) x,x', 'm x+1/2,-x'],
    erzeugende: [2, 3, 5],
    wyckoff: [
      { b: 'd', n: 8, sym: '1', koord: ['x,y', '-x,-y', '-y,x', 'y,-x', '-x+1/2,y+1/2', 'x+1/2,-y+1/2', 'y+1/2,x+1/2', '-y+1/2,-x+1/2'] },
      { b: 'c', n: 4, sym: '..m', koord: ['x,x+1/2', '-x,-x+1/2', '-x+1/2,x', 'x+1/2,-x'] },
      { b: 'b', n: 2, sym: '2.mm', koord: ['1/2,0', '0,1/2'] },
      { b: 'a', n: 2, sym: '4..', koord: ['0,0', '1/2,1/2'] },
    ],
  },
  {
    symbol: 'p3',
    ecken: [[0, 0], [1 / 2, 0], [2 / 3, 1 / 3], [1 / 3, 2 / 3], [0, 1 / 2]],
    ops: ['x,y', '-y,x-y', '-x+y,-x'],
    aeText: '0 ≤ x ≤ 2/3; 0 ≤ y ≤ 2/3; x ≤ (1 + y)/2; y ≤ min(1 − x, (1 + x)/2)',
    opsText: ['1', '3+ 0,0', '3- 0,0'],
    erzeugende: [2],
    wyckoff: [
      { b: 'd', n: 3, sym: '1', koord: ['x,y', '-y,x-y', '-x+y,-x'] },
      { b: 'c', n: 1, sym: '3..', koord: ['2/3,1/3'] },
      { b: 'b', n: 1, sym: '3..', koord: ['1/3,2/3'] },
      { b: 'a', n: 1, sym: '3..', koord: ['0,0'] },
    ],
  },
  {
    symbol: 'p3m1',
    ecken: [[0, 0], [2 / 3, 1 / 3], [1 / 3, 2 / 3]],
    ops: ['x,y', '-y,x-y', '-x+y,-x', '-y,-x', '-x+y,y', 'x,x-y'],
    aeText: '0 ≤ x ≤ 2/3; 0 ≤ y ≤ 2/3; x ≤ 2y; y ≤ min(1 − x, 2x)',
    opsText: ['1', '3+ 0,0', '3- 0,0', 'm x,-x', 'm x,2x', 'm 2x,x'],
    erzeugende: [2, 4],
    wyckoff: [
      { b: 'e', n: 6, sym: '1', koord: ['x,y', '-y,x-y', '-x+y,-x', '-y,-x', '-x+y,y', 'x,x-y'] },
      { b: 'd', n: 3, sym: '.m.', koord: ['x,-x', 'x,2x', '-2x,-x'] },
      { b: 'c', n: 1, sym: '3m.', koord: ['2/3,1/3'] },
      { b: 'b', n: 1, sym: '3m.', koord: ['1/3,2/3'] },
      { b: 'a', n: 1, sym: '3m.', koord: ['0,0'] },
    ],
  },
  {
    symbol: 'p31m',
    ecken: [[0, 0], [1 / 2, 0], [2 / 3, 1 / 3], [1 / 2, 1 / 2]],
    ops: ['x,y', '-y,x-y', '-x+y,-x', 'y,x', 'x-y,-y', '-x,-x+y'],
    aeText: '0 ≤ x ≤ 2/3; 0 ≤ y ≤ 1/2; x ≤ (1 + y)/2; y ≤ min(1 − x, x)',
    opsText: ['1', '3+ 0,0', '3- 0,0', 'm x,x', 'm x,0', 'm 0,y'],
    erzeugende: [2, 4],
    wyckoff: [
      { b: 'd', n: 6, sym: '1', koord: ['x,y', '-y,x-y', '-x+y,-x', 'y,x', 'x-y,-y', '-x,-x+y'] },
      { b: 'c', n: 3, sym: '..m', koord: ['x,0', '0,x', '-x,-x'] },
      { b: 'b', n: 2, sym: '3..', koord: ['1/3,2/3', '2/3,1/3'] },
      { b: 'a', n: 1, sym: '3.m', koord: ['0,0'] },
    ],
  },
  {
    symbol: 'p6',
    ecken: [[0, 0], [1 / 2, 0], [2 / 3, 1 / 3], [1 / 2, 1 / 2]],
    ops: ['x,y', '-y,x-y', '-x+y,-x', '-x,-y', 'y,-x+y', 'x-y,x'],
    aeText: '0 ≤ x ≤ 2/3; 0 ≤ y ≤ 1/2; x ≤ (1 + y)/2; y ≤ min(1 − x, x)',
    opsText: ['1', '3+ 0,0', '3- 0,0', '2 0,0', '6- 0,0', '6+ 0,0'],
    erzeugende: [2, 4],
    wyckoff: [
      { b: 'd', n: 6, sym: '1', koord: ['x,y', '-y,x-y', '-x+y,-x', '-x,-y', 'y,-x+y', 'x-y,x'] },
      { b: 'c', n: 3, sym: '2..', koord: ['1/2,0', '0,1/2', '1/2,1/2'] },
      { b: 'b', n: 2, sym: '3..', koord: ['1/3,2/3', '2/3,1/3'] },
      { b: 'a', n: 1, sym: '6..', koord: ['0,0'] },
    ],
  },
  {
    symbol: 'p6mm',
    ecken: [[0, 0], [1 / 2, 0], [2 / 3, 1 / 3]],
    ops: ['x,y', '-y,x-y', '-x+y,-x', '-x,-y', 'y,-x+y', 'x-y,x', '-y,-x', '-x+y,y', 'x,x-y', 'y,x', 'x-y,-y', '-x,-x+y'],
    aeText: '0 ≤ x ≤ 2/3; 0 ≤ y ≤ 1/3; x ≤ (1 + y)/2; y ≤ x/2',
    opsText: ['1', '3+ 0,0', '3- 0,0', '2 0,0', '6- 0,0', '6+ 0,0', 'm x,-x', 'm x,2x', 'm 2x,x', 'm x,x', 'm x,0', 'm 0,y'],
    erzeugende: [2, 4, 7],
    wyckoff: [
      { b: 'f', n: 12, sym: '1', koord: ['x,y', '-y,x-y', '-x+y,-x', '-x,-y', 'y,-x+y', 'x-y,x', '-y,-x', '-x+y,y', 'x,x-y', 'y,x', 'x-y,-y', '-x,-x+y'] },
      { b: 'e', n: 6, sym: '.m.', koord: ['x,-x', 'x,2x', '-2x,-x', '-x,x', '-x,-2x', '2x,x'] },
      { b: 'd', n: 6, sym: '..m', koord: ['x,0', '0,x', '-x,-x', '-x,0', '0,-x', 'x,x'] },
      { b: 'c', n: 3, sym: '2mm', koord: ['1/2,0', '0,1/2', '1/2,1/2'] },
      { b: 'b', n: 2, sym: '3m.', koord: ['1/3,2/3', '2/3,1/3'] },
      { b: 'a', n: 1, sym: '6mm', koord: ['0,0'] },
    ],
  },
];

/** Abschrift nach Symbol. @param {string} symbol */
export function ita2006(symbol) {
  const g = ITA2006.find((e) => e.symbol === symbol);
  if (!g) throw new Error(`keine Abschrift: ${symbol}`);
  return g;
}
