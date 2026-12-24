// Ebenengruppen aus dem Rechenkern symcrys (lib/kern/, Rust mit WebAssembly, crystallography-common#99 und #171).
// Hier steht nur, was die App daraus macht: die Operationen in ihrer Form { R, t } und die Zentrierung mit [0, 0]
// vorne. Die Daten der ITA (6. Aufl., 2016, Kap. 2.2) liegen in symcrys und werden dort gegen den Druck geprüft; die
// bisherige Rechnung der App aus js/ebenengruppen.js bleibt in tests/bisher.mjs und tests/kern.test.mjs als
// unabhängige Gegenprobe.

import { PlaneGroup } from '../lib/kern/index.js';

/** @import { Vec2 } from '../lib/common/js/typen.js' */
/** @import { AffineOp, Rational, Setting } from '../lib/kern/index.js' */
/** @import { Op } from './symmetrie.js' */

/** @type {Map<string, { gruppe: PlaneGroup, aufstellung: Setting<PlaneGroup> }>} */
const gruppen = new Map();

/** Gruppe und ihre Aufstellung aus symcrys, je Symbol einmal. @param {string} symbol Kurzsymbol, z. B. 'p2mg' */
function von(symbol) {
  let g = gruppen.get(symbol);
  if (!g) {
    const gruppe = PlaneGroup.of(symbol);
    g = { gruppe, aufstellung: gruppe.standardSetting() };
    gruppen.set(symbol, g);
  }
  return g;
}

/** @param {readonly Rational[]} v @returns {Vec2} */
const alsVektor = (v) => [v[0].toNumber(), v[1].toNumber()];

/** @param {AffineOp} op @returns {Op} */
const alsOp = (op) => {
  const R = op.linearPart();
  return { R: [[R[0][0], R[0][1]], [R[1][0], R[1][1]]], t: alsVektor(op.translationPart()) };
};

/**
 * Operationen einer Ebenengruppe aus symcrys: `alle` je eine pro Nebenklasse nach den ganzzahligen Translationen
 * (t in [0, 1)), zuerst die allgemeine Lage in der Nummerierung der ITA, bei c-Gruppen danach derselbe Satz mit der
 * Zentrierung; `ops` der (0,0)+ Satz; `zentr` die Zentrierungstranslationen mit [0, 0] vorne.
 * @param {string} symbol
 * @returns {{ ops: Op[], alle: Op[], zentr: Vec2[] }}
 */
export function kernOperationen(symbol) {
  const { gruppe, aufstellung } = von(symbol);
  /** @type {Vec2[]} */
  const zentr = [[0, 0], ...gruppe.centringTranslations().map(alsVektor)];
  const alle = aufstellung.operations().map(alsOp);
  return { ops: alle.slice(0, alle.length / zentr.length), alle, zentr };
}

/**
 * Erzeugende nach ITA („Generators selected“) aus symcrys, in der Reihenfolge der App: zuerst die Operationen der
 * Punktgruppe, dann die Zentrierung (symcrys nennt sie wie die ITA zuerst).
 * @param {string} symbol
 * @returns {Op[]}
 */
export function kernErzeugende(symbol) {
  const erz = von(symbol).aufstellung.generators().map(alsOp);
  const istTranslation = (/** @type {Op} */ op) => op.R[0][0] === 1 && op.R[0][1] === 0 && op.R[1][0] === 0 && op.R[1][1] === 1;
  return [...erz.filter((op) => !istTranslation(op)), ...erz.filter(istTranslation)];
}

/**
 * Bahn eines Punktes: die verschiedenen Bilder in [0, 1)², in der Reihenfolge der Operationen, die sie zuerst
 * ergeben. symcrys setzt den Punkt zuerst auf die Lage, die innerhalb der Toleranz tol liegt (je Koordinate modulo
 * Gitter), und bildet die Bahn von dort.
 * @param {string} symbol @param {Vec2} p @param {number} tol
 * @returns {Vec2[]}
 */
export function kernBahn(symbol, p, tol) {
  return von(symbol).aufstellung.orbit(p, { tolerance: tol }).map((q) => /** @type {Vec2} */ ([q.image[0], q.image[1]]));
}

/**
 * Lagesymmetrie eines Punktes: die Nummern der Operationen (in `alle` von kernOperationen), die die Lage modulo
 * Gitter festhalten, auf die symcrys den Punkt innerhalb der Toleranz tol setzt.
 * @param {string} symbol @param {Vec2} p @param {number} tol
 * @returns {number[]}
 */
export function kernLagesymmetrie(symbol, p, tol) {
  return [...von(symbol).aufstellung.siteSymmetry(p, { tolerance: tol }).operations];
}

/**
 * Wyckoff-Lage eines Punktes, wie die ITA sie druckt: Buchstabe, Zähligkeit und orientiertes Symbol.
 * @param {string} symbol @param {Vec2} p @param {number} tol
 * @returns {{ buchstabe: string, zaehligkeit: number, symbol: string }}
 */
export function kernWyckoff(symbol, p, tol) {
  const w = von(symbol).aufstellung.wyckoffPosition(p, { tolerance: tol });
  return { buchstabe: w.letter(), zaehligkeit: w.multiplicity(), symbol: w.siteSymmetrySymbol() };
}

/**
 * Ecken der asymmetrischen Einheit, wie die ITA sie als Ungleichungen druckt, im Gegenuhrzeigersinn (von a nach b)
 * ab der untersten.
 * @param {string} symbol
 * @returns {Vec2[]}
 */
export function kernAsymmetrischeEinheit(symbol) {
  return von(symbol).aufstellung.asymmetricUnit().vertices().map(alsVektor);
}
