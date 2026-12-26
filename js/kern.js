// Ebenengruppen aus dem Rechenkern symcrys (lib/kern/, Rust mit WebAssembly, crystallography-common#99 und #171).
// Hier steht nur, was die App daraus macht: die Formen, mit denen sie rechnet ({ R, t }, Punkte als Zahlenpaare), und
// die deutschen Namen. Die Daten der ITA (6. Aufl., 2016, Kap. 2.2) liegen in symcrys und werden dort gegen den Druck
// geprüft; die Abschrift der App (ITA 2006, tests/ita2006.mjs) und ihre frühere Rechnung (tests/bisher.mjs) bleiben in
// den Tests als unabhängige Gegenprobe.

import { PlaneGroup, Rational, SymOp } from '../lib/kern/index.js';

/** @import { Vec2 } from '../lib/common/js/typen.js' */
/** @import { AffineOp, AffineOperationDescription, Coordinates, Setting } from '../lib/kern/index.js' */
/** @import { Op, Art } from './symmetrie.js' */
/** @import { Bedingung } from './asymmetrie.js' */
/** @import { Wyckoff } from './ebenengruppen.js' */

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
const alsVektor = (v) => [v[0].toNumber() + 0, v[1].toNumber() + 0]; // −0 vermeiden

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
 * Lage eines Punktes: die Wyckoff-Lage, auf die symcrys ihn innerhalb der Toleranz tol setzt (die mit der kleinsten
 * Zähligkeit, unter gleichen die nächste), Buchstabe, Zähligkeit, orientiertes Symbol und Zahl der freien Parameter,
 * dazu der gesetzte Punkt in [0, 1)². symcrys verlangt 0 < tol < ½.
 * @param {string} symbol @param {Vec2} p @param {number} tol
 * @returns {{ buchstabe: string, zaehligkeit: number, symbol: string, freiheitsgrade: number, punkt: Vec2 }}
 */
export function kernLage(symbol, p, tol) {
  const { aufstellung } = von(symbol);
  const optionen = { tolerance: Math.min(tol, 0.49) };
  const w = aufstellung.wyckoffPosition(p, optionen);
  // Das erste Bild der Bahn ist das der Identität, also der gesetzte Punkt
  const [erstes] = aufstellung.orbit(p, optionen);
  const L = w.coordinates()[0].linear;
  const rang = L[0][0] * L[1][1] - L[0][1] * L[1][0] !== 0 ? 2 : (L.some((z) => z.some((v) => v !== 0)) ? 1 : 0);
  return {
    buchstabe: w.letter(), zaehligkeit: w.multiplicity(), symbol: w.siteSymmetrySymbol(), freiheitsgrade: rang,
    punkt: [erstes.image[0], erstes.image[1]],
  };
}

/**
 * Wyckoff-Lagen einer Ebenengruppe in der Reihenfolge der ITA (allgemeine zuerst), mit den Koordinaten in ihrer
 * Schreibweise („-x+1/2,x“; bei c-Gruppen nur der (0,0)+ Satz).
 * @param {string} symbol
 * @returns {Wyckoff[]}
 */
export function kernWyckoffLagen(symbol) {
  return von(symbol).aufstellung.wyckoffPositions().map((w) => ({
    b: w.letter(), n: w.multiplicity(), sym: w.siteSymmetrySymbol(), koord: w.coordinates().map(String),
  }));
}

/** Erste Koordinaten jeder Wyckoff-Lage, je Symbol einmal gelesen. @type {Map<string, Map<string, Coordinates>>} */
const koordinaten = new Map();

/**
 * Punkt auf einer Wyckoff-Lage: ihre ersten Koordinaten („x,x“, „1/4,y“) mit den Werten für x und y. Er kann auch auf
 * einer spezielleren Lage liegen und ausserhalb von [0, 1)².
 * @param {string} symbol @param {string} b Buchstabe einer Lage der Gruppe @param {Vec2} werte
 * @returns {Vec2}
 */
export function kernPunktAufLage(symbol, b, werte) {
  let lagen = koordinaten.get(symbol);
  if (!lagen) {
    lagen = new Map(von(symbol).aufstellung.wyckoffPositions().map((w) => [w.letter(), w.coordinates()[0]]));
    koordinaten.set(symbol, lagen);
  }
  const c = lagen.get(b);
  if (!c) throw new Error(`keine Wyckoff-Lage ${b} in ${symbol}`);
  const [x, y] = c.substitute(werte);
  return [x, y];
}

/**
 * Zahl als Bruch: Die Translationen der Operationen der Ebenengruppen, ihrer Verknüpfungen und ihrer Kopien im Gitter und
 * die Punkte auf ihren Linien haben Vielfache von 1/12. @param {number} v
 */
function alsBruch(v) {
  const z = Math.round(v * 12);
  if (Math.abs(v * 12 - z) > 1e-6) throw new Error(`${v} ist kein Vielfaches von 1/12`);
  return new Rational(z, 12);
}

/** Beschreibung einer beliebigen Operation der Ebene in symcrys. @param {Op} op */
const beschreibung = (op) => /** @type {AffineOperationDescription} */ (new SymOp(op.R, [alsBruch(op.t[0]), alsBruch(op.t[1])]).describe());

/**
 * Symbol einer beliebigen Operation der Ebene, wie die ITA es unter „Symmetry operations“ druckt: „2 0,0“, „4+ 0,0“,
 * „m 1/4,y“, „a x,0“, „g(1/2,1/2) x,x“, „t(1/2,1/2)“. a und b stehen für genau die Hälfte des Basisvektors, jede andere
 * Gleitkomponente steht in Klammern („g(-1/2,0) x,0“).
 * @param {Op} op
 */
export const kernSymbol = (op) => beschreibung(op).symbol();

/**
 * Art einer beliebigen Operation der Ebene aus ihrer Beschreibung in symcrys (ITA Abschn. 11.1.2).
 * @param {Op} op
 * @returns {Art}
 */
export function kernArt(op) {
  const d = beschreibung(op);
  const punkt = () => alsVektor(/** @type {NonNullable<typeof d.location>} */ (d.location).constant);
  switch (d.kind) {
    case 'Identity': return { art: '1' };
    case 'Translation': return { art: 't', t: alsVektor(/** @type {readonly Rational[]} */ (d.translation)) };
    case 'Rotation': {
      const sinn = d.linear.sense === 'Plus' ? '+' : (d.linear.sense === 'Minus' ? '-' : '');
      return { art: 'dreh', n: d.linear.n, sinn, punkt: punkt() };
    }
    case 'Reflection': case 'GlideReflection': {
      const richtung = /** @type {NonNullable<ReturnType<typeof d.lineDirection>>} */ (d.lineDirection()).indices;
      const normale = /** @type {NonNullable<typeof d.linear.axis>} */ (d.linear.axis).indices;
      return {
        art: d.kind === 'Reflection' ? 'spiegel' : 'gleit', richtung: [richtung[0], richtung[1]], normale: [normale[0], normale[1]],
        punkt: punkt(), gleit: d.intrinsicTranslation ? alsVektor(d.intrinsicTranslation) : [0, 0],
      };
    }
    default: throw new Error(`keine Operation der Ebene: ${d.kind}`);
  }
}

/** Spiegel- und Gleitspiegellinien, je Symbol, Richtung und Lage einmal gelesen. @type {Map<string, { art: 'spiegel' | 'gleit', gleit: Vec2 }>} */
const linien = new Map();

/**
 * Element der Ebenengruppe auf einer Linie, die zu einer ihrer Spiegelungen oder Gleitspiegelungen gehört: Spiegellinie,
 * sobald eine Operation der Gruppe an ihr spiegelt, sonst Gleitspiegellinie mit der kürzesten Gleitkomponente, in
 * Richtung `richtung`. Eine Gleitspiegelung um eine Gittertranslation gehört damit zur Spiegellinie.
 * Das Ergebnis nicht verändern.
 * @param {string} symbol @param {Vec2} punkt Punkt auf der Linie @param {Vec2} richtung @param {Vec2} normale beide ganzzahlig wie bei kernArt
 * @returns {{ art: 'spiegel' | 'gleit', gleit: Vec2 }}
 */
export function kernLinie(symbol, punkt, richtung, normale) {
  const p = [alsBruch(punkt[0]), alsBruch(punkt[1])]; // vor dem Nachschlagen: weist fremde Linien immer ab
  const abstand = Math.round((richtung[0] * punkt[1] - richtung[1] * punkt[0]) * 12);
  const kennung = `${symbol};${richtung};${abstand}`;
  let l = linien.get(kennung);
  if (!l) {
    const x = von(symbol).aufstellung.symmetryElementsIn(p, p)
      .find((e) => e.axis && e.axis.indices[0] * normale[1] === e.axis.indices[1] * normale[0]);
    if (!x) throw new Error(`keine Linie von ${symbol} durch ${punkt} in Richtung ${richtung}`);
    const w = x.intrinsicTranslation ? alsVektor(x.intrinsicTranslation) : /** @type {Vec2} */ ([0, 0]);
    const vz = w[0] * richtung[0] < 0 || w[1] * richtung[1] < 0 ? -1 : 1;
    l = { art: x.kind === 'Mirror' ? 'spiegel' : 'gleit', gleit: [vz * w[0] + 0, vz * w[1] + 0] };
    linien.set(kennung, l);
  }
  return l;
}

/** Gerade eines Spiegel- oder Gleitspiegelelements. @typedef {{ art: 'spiegel' | 'gleit', punkt: Vec2, richtung: Vec2, normale: Vec2, gleit: Vec2 }} Gerade */
/** @type {Map<string, { drehpunkte: { punkt: Vec2, n: number }[], geraden: Gerade[] }>} */
const elemente = new Map();

/**
 * Symmetrieelemente, die die Elementarzelle [0, 1]² treffen (Rand eingeschlossen), aus symcrys, je Symbol einmal:
 * jeder Drehpunkt mit seiner höchsten Zähligkeit, jede Linie als Spiegel- oder Gleitspiegelgerade (nicht auf die
 * Zelle beschnitten) mit ganzzahliger Richtung und Normale. Das Ergebnis nicht verändern.
 * @param {string} symbol
 */
export function kernElemente(symbol) {
  let e = elemente.get(symbol);
  if (e) return e;
  e = { drehpunkte: [], geraden: [] };
  for (const x of von(symbol).aufstellung.symmetryElementsIn([Rational.ZERO, Rational.ZERO], [Rational.ONE, Rational.ONE])) {
    const punkt = alsVektor(x.location.constant);
    if (x.kind === 'Rotation') { e.drehpunkte.push({ punkt, n: x.n }); continue; }
    if (x.kind !== 'Mirror' && x.kind !== 'Glide') throw new Error(`kein Element der Ebene: ${x.kind}`);
    const L = x.location.linear;
    const k = L[0][0] !== 0 || L[1][0] !== 0 ? 0 : 1; // die Spalte des freien Parameters
    const normale = /** @type {NonNullable<typeof x.axis>} */ (x.axis).indices;
    e.geraden.push({
      art: x.kind === 'Mirror' ? 'spiegel' : 'gleit', punkt, richtung: [L[0][k], L[1][k]], normale: [normale[0], normale[1]],
      gleit: x.intrinsicTranslation ? alsVektor(x.intrinsicTranslation) : [0, 0],
    });
  }
  elemente.set(symbol, e);
  return e;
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

/**
 * Bedingungen der asymmetrischen Einheit in der Reihenfolge der ITA, jede mit ihrem Text („0 ≤ x ≤ 1/2“,
 * „y ≤ min(1 - x, 2x)“) und ihren Halbebenen: aus a·x + b·y ≤ c wird -a·x - b·y + c ≥ 0.
 * @param {string} symbol
 * @returns {Bedingung[]}
 */
export function kernBedingungen(symbol) {
  return von(symbol).aufstellung.asymmetricUnit().conditions().map((k) => ({
    text: String(k),
    halbebenen: k.inequalities().map(({ coefficients: [a, b], bound }) => [0 - a, 0 - b, bound]),
  }));
}
