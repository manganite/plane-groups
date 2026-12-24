// Die 17 Ebenengruppen nach International Tables for Crystallography, Vol. A (2006), Part 6
// (Ebenengruppe Nr. n auf S. 91 + n, Nr. 17 auf S. 108–109): Nummer, Namen, Kristallsystem, Gitter, Seite, Ursprung
// und die Ungleichungen der asymmetrischen Einheit. Operationen, Erzeugende, Wyckoff-Lagen und die Ecken der
// asymmetrischen Einheit kommen aus symcrys (gruppe() in js/symmetrie.js); die Abschrift der App dazu liegt als
// unabhängige Gegenprobe in tests/ita2006.mjs. Die „Reflection conditions“ der ITA fehlen: Sie gehören zur Beugung
// (crystallography-common#73).

/** @import { Vec2 } from '../lib/common/js/typen.js' */
/** @typedef {'schiefwinklig' | 'rechteckig' | 'quadratisch' | 'hexagonal'} System */
/** Wyckoff-Lage (aus symcrys): Buchstabe, Zähligkeit, orientierte Lagesymmetrie, Koordinaten. @typedef {{ b: string, n: number, sym: string, koord: string[] }} Wyckoff */
/**
 * Angaben zu einer Ebenengruppe aus ITA; ae.text sind die Ungleichungen der asymmetrischen Einheit.
 * @typedef {object} Ebenengruppe
 * @property {number} nr
 * @property {string} symbol
 * @property {string} lang
 * @property {string} punktgruppe
 * @property {System} system
 * @property {string} bravais
 * @property {number} seite
 * @property {string} ursprung
 * @property {{ text: string }} ae
 */

/** Kristallsysteme der Ebene (ITA Tab. 2.2.4.1, Ebene). @type {Record<System, { name: string, ita: string }>} */
export const SYSTEME = {
  schiefwinklig: { name: 'schiefwinklig', ita: 'oblique' },
  rechteckig: { name: 'rechteckig', ita: 'rectangular' },
  quadratisch: { name: 'quadratisch', ita: 'square' },
  hexagonal: { name: 'hexagonal', ita: 'hexagonal' },
};

/**
 * Symmetrierichtungen der Gitter (ITA Tab. 2.2.4.1): je Position im Symbol die Menge
 * gleichwertiger Richtungen. Position 1 ist der Drehpunkt; Spiegellinien gehören zur Position,
 * in deren Menge ihre Normale liegt.
 * @type {Record<System, Vec2[][]>}
 */
export const SYMMETRIERICHTUNGEN = {
  schiefwinklig: [],
  rechteckig: [[[1, 0]], [[0, 1]]],
  quadratisch: [[[1, 0], [0, 1]], [[1, -1], [1, 1]]],
  hexagonal: [[[1, 0], [0, 1], [-1, -1]], [[1, -1], [1, 2], [-2, -1]]],
};

/** Bravais-Gitter der Ebene: Symbol wie im Feld bravais (mp, op, …) → Name. @type {Record<string, string>} */
export const BRAVAIS = { mp: 'schiefwinklig primitiv', op: 'rechteckig primitiv', oc: 'rechteckig zentriert', tp: 'quadratisch primitiv', hp: 'hexagonal primitiv' };

/** Lage des Ursprungs, soweit sie nicht eine Wyckoff-Lage ist (Feld ursprung; main.js setzt die Symbole m und g kursiv). @type {Record<string, string>} */
export const URSPRUNG = { beliebig: 'beliebig', '21g': 'auf 2 1 g', '41g': 'auf 4 1 g' };

/** @type {Ebenengruppe[]} */
export const EBENENGRUPPEN = [
  {
    nr: 1, symbol: 'p1', lang: 'p1', punktgruppe: '1', system: 'schiefwinklig', bravais: 'mp', seite: 92,
    ursprung: 'beliebig',
    ae: { text: '0 ≤ x ≤ 1; 0 ≤ y ≤ 1' },
  },
  {
    nr: 2, symbol: 'p2', lang: 'p2', punktgruppe: '2', system: 'schiefwinklig', bravais: 'mp', seite: 93,
    ursprung: '2',
    ae: { text: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1' },
  },
  {
    nr: 3, symbol: 'pm', lang: 'p1m1', punktgruppe: 'm', system: 'rechteckig', bravais: 'op', seite: 94,
    ursprung: 'm',
    ae: { text: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1' },
  },
  {
    nr: 4, symbol: 'pg', lang: 'p1g1', punktgruppe: 'm', system: 'rechteckig', bravais: 'op', seite: 95,
    ursprung: 'g',
    ae: { text: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1' },
  },
  {
    nr: 5, symbol: 'cm', lang: 'c1m1', punktgruppe: 'm', system: 'rechteckig', bravais: 'oc', seite: 96,
    ursprung: 'm',
    ae: { text: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1/2' },
  },
  {
    nr: 6, symbol: 'p2mm', lang: 'p2mm', punktgruppe: '2mm', system: 'rechteckig', bravais: 'op', seite: 97,
    ursprung: '2mm',
    ae: { text: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1/2' },
  },
  {
    nr: 7, symbol: 'p2mg', lang: 'p2mg', punktgruppe: '2mm', system: 'rechteckig', bravais: 'op', seite: 98,
    ursprung: '21g',
    ae: { text: '0 ≤ x ≤ 1/4; 0 ≤ y ≤ 1' },
  },
  {
    nr: 8, symbol: 'p2gg', lang: 'p2gg', punktgruppe: '2mm', system: 'rechteckig', bravais: 'op', seite: 99,
    ursprung: '2',
    ae: { text: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1/2' },
  },
  {
    nr: 9, symbol: 'c2mm', lang: 'c2mm', punktgruppe: '2mm', system: 'rechteckig', bravais: 'oc', seite: 100,
    ursprung: '2mm',
    ae: { text: '0 ≤ x ≤ 1/4; 0 ≤ y ≤ 1/2' },
  },
  {
    nr: 10, symbol: 'p4', lang: 'p4', punktgruppe: '4', system: 'quadratisch', bravais: 'tp', seite: 101,
    ursprung: '4',
    ae: { text: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1/2' },
  },
  {
    nr: 11, symbol: 'p4mm', lang: 'p4mm', punktgruppe: '4mm', system: 'quadratisch', bravais: 'tp', seite: 102,
    ursprung: '4mm',
    ae: { text: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1/2; x ≤ y' },
  },
  {
    nr: 12, symbol: 'p4gm', lang: 'p4gm', punktgruppe: '4mm', system: 'quadratisch', bravais: 'tp', seite: 103,
    ursprung: '41g',
    ae: { text: '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1/2; y ≤ 1/2 − x' },
  },
  {
    nr: 13, symbol: 'p3', lang: 'p3', punktgruppe: '3', system: 'hexagonal', bravais: 'hp', seite: 104,
    ursprung: '3',
    ae: { text: '0 ≤ x ≤ 2/3; 0 ≤ y ≤ 2/3; x ≤ (1 + y)/2; y ≤ min(1 − x, (1 + x)/2)' },
  },
  {
    nr: 14, symbol: 'p3m1', lang: 'p3m1', punktgruppe: '3m', system: 'hexagonal', bravais: 'hp', seite: 105,
    ursprung: '3m1',
    ae: { text: '0 ≤ x ≤ 2/3; 0 ≤ y ≤ 2/3; x ≤ 2y; y ≤ min(1 − x, 2x)' },
  },
  {
    nr: 15, symbol: 'p31m', lang: 'p31m', punktgruppe: '3m', system: 'hexagonal', bravais: 'hp', seite: 106,
    ursprung: '31m',
    ae: { text: '0 ≤ x ≤ 2/3; 0 ≤ y ≤ 1/2; x ≤ (1 + y)/2; y ≤ min(1 − x, x)' },
  },
  {
    nr: 16, symbol: 'p6', lang: 'p6', punktgruppe: '6', system: 'hexagonal', bravais: 'hp', seite: 107,
    ursprung: '6',
    ae: { text: '0 ≤ x ≤ 2/3; 0 ≤ y ≤ 1/2; x ≤ (1 + y)/2; y ≤ min(1 − x, x)' },
  },
  {
    nr: 17, symbol: 'p6mm', lang: 'p6mm', punktgruppe: '6mm', system: 'hexagonal', bravais: 'hp', seite: 108,
    ursprung: '6mm',
    ae: { text: '0 ≤ x ≤ 2/3; 0 ≤ y ≤ 1/3; x ≤ (1 + y)/2; y ≤ x/2' },
  },
];

/** Ebenengruppe nach Symbol (z. B. 'p2mg') oder Nummer. @param {string | number} id */
export function ebenengruppe(id) {
  const g = EBENENGRUPPEN.find((e) => e.symbol === id || e.nr === id);
  if (!g) throw new Error(`unbekannte Ebenengruppe: ${id}`);
  return g;
}
