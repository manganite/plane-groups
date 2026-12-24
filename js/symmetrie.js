// Ebenengruppen, wie die App mit ihnen rechnet: Operationen, Verknüpfung, Symmetrieelemente, Lagen. Was die
// Kristallographie dahinter ist (Art der Operationen, Elemente, Wyckoff-Lagen), rechnet symcrys (js/kern.js).
//
// Eine Operation ist { R, t } mit der Matrix R (2×2, ganzzahlig) und der Translation t, beide in
// Bruchkoordinaten: x' = R·x + t. Verknüpfung „a ∘ b“ heisst: zuerst b, dann a.
// Begriffe und Konventionen nach ITA Vol. A (2006): Symmetrierichtungen Tab. 2.2.4.1, Beschreibung
// der Operationen Abschn. 11.1.2, orientierte Lagesymmetrie Abschn. 2.2.12.

import { ebenengruppe } from './ebenengruppen.js';
import {
  kernArt, kernAsymmetrischeEinheit, kernBahn, kernElemente, kernErzeugende, kernLage, kernLagesymmetrie, kernOperationen,
  kernWyckoffLagen,
} from './kern.js';

/** @import { Vec2, Mat2 } from '../lib/common/js/typen.js' */
/** @import { Ebenengruppe, Wyckoff } from './ebenengruppen.js' */
/** Operation x' = R·x + t (Bruchkoordinaten). @typedef {{ R: Mat2, t: Vec2 }} Op */
/**
 * Art einer Operation (art()).
 * @typedef {{ art: '1' }
 *   | { art: 't', t: Vec2 }
 *   | { art: 'dreh', n: number, sinn: '+' | '-' | '', punkt: Vec2 }
 *   | { art: 'spiegel' | 'gleit', richtung: Vec2, normale: Vec2, punkt: Vec2, gleit: Vec2 }} Art
 */
/**
 * Ebenengruppe als Rechenobjekt (gruppe()).
 * @typedef {{ daten: Ebenengruppe, ops: Op[], zentr: Vec2[], alle: Op[], ordnung: number, ae: Vec2[], wyckoff: Wyckoff[],
 *   opsText: string[], zentrText: string[] | null, erzeugendeNr: number[] }} Gruppe
 */
/** Drehpunkt in der Zelle mit der höchsten Zähligkeit an diesem Punkt. @typedef {{ punkt: Vec2, n: number }} Drehpunkt */
/**
 * Spiegel- oder Gleitspiegellinie in der Zelle: punkt (Mitte des Abschnitts), richtung und normale
 * (ganzzahlig), gleit (Gleitkomponente, bei Spiegellinien [0, 0]), strecke (Abschnitt in der Zelle).
 * @typedef {{ punkt: Vec2, richtung: Vec2, normale: Vec2, strecke: [Vec2, Vec2], art: 'spiegel' | 'gleit', gleit: Vec2 }} Linie
 */
/**
 * Lage eines Punktes (lage()).
 * @typedef {{ punkt: Vec2, wyckoff: Wyckoff, buchstabe: string, zaehligkeit: number, symbol: string, freiheitsgrade: number, allgemein: boolean }} Lage
 */

const EPS = 1e-9;
/** @param {number} a @param {number} b */
const nahe = (a, b, tol = 1e-6) => Math.abs(a - b) < tol;
/** @param {number} v */
const ganz = (v, tol = 1e-6) => nahe(v, Math.round(v), tol);
/** Rest modulo 1 in [0, 1), Rundungsfehler an der Grenze zu 0 gezogen. @param {number} v */
export const mod1 = (v) => { const r = v - Math.floor(v); return r > 1 - EPS ? 0 : (r < EPS ? 0 : r); };

// ---------------------------------------------------------------------------------------------
// Schreibweise
// ---------------------------------------------------------------------------------------------

/** Zahl als Bruch mit kleinem Nenner („1/4“, „-2/3“, „0“). @param {number} v */
export function bruch(v) {
  for (let n = 1; n <= 12; n++) {
    const z = Math.round(v * n);
    if (nahe(v, z / n)) {
      if (z === 0) return '0';
      return n === 1 ? `${z}` : `${z}/${n}`;
    }
  }
  return String(v);
}

/** Affiner Ausdruck in einem Parameter: c·x + d, z. B. „x“, „-x“, „2x“, „x+1/2“, „1/4“. @param {number} c @param {number} d */
function affinText(c, d, v = 'x') {
  let s = '';
  if (!nahe(c, 0)) s = nahe(c, 1) ? v : nahe(c, -1) ? `-${v}` : `${bruch(c)}${v}`;
  if (!nahe(d, 0) || s === '') {
    const b = bruch(d);
    s = s === '' ? b : (b.startsWith('-') ? `${s}${b}` : `${s}+${b}`);
  }
  return s;
}

/**
 * Affinen Ausdruck in x, y lesen, z. B. „-x+y“, „2x“, „x+1/2“, „3/4“.
 * Ergebnis: [Koeffizient von x, Koeffizient von y, Konstante].
 * @param {string} s
 * @returns {[number, number, number]}
 */
function liesTerm(s) {
  /** @type {[number, number, number]} */
  const out = [0, 0, 0];
  const terme = s.replace(/\s/g, '').match(/[+-]?[^+-]+/g);
  if (!terme) throw new Error(`leerer Ausdruck: „${s}“`);
  for (const term of terme) {
    const m = term.match(/^([+-]?)(\d*(?:\/\d+)?)([xy]?)$/);
    if (!m || (m[2] === '' && m[3] === '')) throw new Error(`unbekannter Term „${term}“ in „${s}“`);
    const vz = m[1] === '-' ? -1 : 1;
    let zahl = 1;
    if (m[2] !== '') {
      const [z, n] = m[2].split('/').map(Number);
      zahl = n ? z / n : z;
    }
    if (m[3] === 'x') out[0] += vz * zahl;
    else if (m[3] === 'y') out[1] += vz * zahl;
    else out[2] += vz * zahl;
  }
  return out;
}

/** Koordinatenpaar wie in ITA („-x+1/2,y“) als affine Abbildung { R, t }. @param {string} text @returns {Op} */
export function liesOp(text) {
  const teile = text.split(',');
  if (teile.length !== 2) throw new Error(`kein Koordinatenpaar: „${text}“`);
  const [z1, z2] = teile.map(liesTerm);
  return { R: [[z1[0], z1[1]], [z2[0], z2[1]]], t: [z1[2], z2[2]] };
}

/** Operation als Koordinatenpaar in ITA-Schreibweise („-x+1/2,y“). @param {Op} op */
export function opText(op) {
  /** @param {Vec2} r @param {number} t */
  const zeile = (r, t) => {
    let s = '';
    /** @param {number} c @param {string} v */
    const teil = (c, v) => {
      if (nahe(c, 0)) return;
      const k = nahe(Math.abs(c), 1) ? v : `${bruch(Math.abs(c))}${v}`;
      s += c < 0 ? `-${k}` : (s ? `+${k}` : k);
    };
    teil(r[0], 'x');
    teil(r[1], 'y');
    if (!nahe(t, 0)) { const b = bruch(t); s += b.startsWith('-') ? b : (s ? `+${b}` : b); }
    return s || '0';
  };
  return `${zeile(op.R[0], op.t[0])},${zeile(op.R[1], op.t[1])}`;
}

// ---------------------------------------------------------------------------------------------
// Operationen
// ---------------------------------------------------------------------------------------------

/** @type {(A: Mat2, B: Mat2) => Mat2} */
const matMul = (A, B) => [
  [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
  [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
];
/** @type {(A: Mat2, v: Vec2) => Vec2} */
const matVec = (A, v) => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
/** @param {Mat2} A */
const det = (A) => A[0][0] * A[1][1] - A[0][1] * A[1][0];
/** @param {Mat2} A */
const spur = (A) => A[0][0] + A[1][1];
/** @param {Mat2} A @param {Mat2} B */
const matGleich = (A, B) => A.every((z, i) => z.every((v, j) => nahe(v, B[i][j])));
/** @type {Mat2} */
const IDENTITAET = [[1, 0], [0, 1]];

/** Bild des Punktes p unter der Operation. @type {(op: Op, p: Vec2) => Vec2} */
export const anwenden = (op, p) => { const q = matVec(op.R, p); return [q[0] + op.t[0], q[1] + op.t[1]]; };

/** Verknüpfung a ∘ b: zuerst b, dann a. @type {(a: Op, b: Op) => Op} */
export const verknuepfen = (a, b) => {
  const t = matVec(a.R, b.t);
  return { R: matMul(a.R, b.R), t: [t[0] + a.t[0], t[1] + a.t[1]] };
};

/** Inverse Operation. @param {Op} op @returns {Op} */
export function invers(op) {
  const d = det(op.R);
  /** @type {Mat2} */
  const Ri = [[op.R[1][1] / d, -op.R[0][1] / d], [-op.R[1][0] / d, op.R[0][0] / d]];
  const t = matVec(Ri, op.t);
  return { R: Ri, t: [-t[0], -t[1]] };
}

/** Translation t modulo 1 (Vertreter der Nebenklasse nach den ganzzahligen Translationen). */
/** @type {(op: Op) => Op} */
export const reduziert = (op) => ({ R: op.R, t: [mod1(op.t[0]), mod1(op.t[1])] });

/** Gleich bis auf eine ganzzahlige Gittertranslation. */
/** @param {Op} a @param {Op} b */
export const gleichModGitter = (a, b) =>
  matGleich(a.R, b.R) && ganz(a.t[0] - b.t[0]) && ganz(a.t[1] - b.t[1]);

/** Translation als Operation. @type {(v: Vec2) => Op} */
export const translation = (v) => ({ R: IDENTITAET, t: [v[0], v[1]] });

/**
 * Alle Operationen, die aus den Erzeugenden folgen, je eine pro Nebenklasse nach den ganzzahligen
 * Translationen (Translation in [0, 1)). Zentrierungstranslationen gehören als Erzeugende dazu.
 * @param {readonly Op[]} erzeugende
 */
export function abschluss(erzeugende) {
  const ops = [reduziert(translation([0, 0]))];
  /** @param {Op} op */
  const neu = (op) => !ops.some((o) => gleichModGitter(o, op));
  let wachstum = true;
  while (wachstum) {
    wachstum = false;
    for (const a of [...ops]) for (const e of erzeugende) {
      const c = reduziert(verknuepfen(e, a));
      if (neu(c)) { ops.push(c); wachstum = true; }
      if (ops.length > 48) throw new Error('Abschluss ist keine Ebenengruppe');
    }
  }
  return ops;
}

// ---------------------------------------------------------------------------------------------
// Die Ebenengruppe als Rechenobjekt
// ---------------------------------------------------------------------------------------------

/** @type {Map<number, Gruppe>} */
const cache = new Map();

/**
 * Ebenengruppe mit ihren Operationen aus symcrys (js/kern.js):
 *   ops        die Operationen der allgemeinen Lage in der Reihenfolge der ITA (nur (0,0)+ Satz)
 *   zentr      Zentrierungstranslationen (immer mit [0, 0])
 *   alle       alle Nebenklassen nach den ganzzahligen Translationen: ops × zentr, t in [0, 1)
 *   ae         Ecken der asymmetrischen Einheit (Gegenuhrzeigersinn, ab der untersten)
 *   wyckoff    Wyckoff-Lagen in der Reihenfolge der ITA; wyckoff[0].koord sind die Koordinaten zu ops
 *   opsText    ITA „Symmetry operations“ zu ops; zentrText bei c-Gruppen für den (½, ½)+ Satz, sonst null
 *   erzeugendeNr  Nummern (ab 1) der Erzeugenden in ops, ohne die Gittertranslationen
 * @param {string | number} id Symbol (z. B. 'p2mg') oder Nummer
 * @returns {Gruppe}
 */
export function gruppe(id) {
  const daten = ebenengruppe(id);
  const da = cache.get(daten.nr);
  if (da) return da;
  const { ops, alle, zentr } = kernOperationen(daten.symbol);
  const g = {
    daten, ops, zentr, alle, ordnung: alle.length, ae: kernAsymmetrischeEinheit(daten.symbol),
    wyckoff: kernWyckoffLagen(daten.symbol),
    opsText: ops.map(beschreibe),
    zentrText: zentr.length > 1 ? ops.map((op) => beschreibe(verknuepfen(translation(zentr[1]), op))) : null,
    erzeugendeNr: kernErzeugende(daten.symbol).filter((e) => !matGleich(e.R, IDENTITAET))
      .map((e) => ops.findIndex((op) => gleichModGitter(op, e)) + 1),
  };
  cache.set(daten.nr, g);
  return g;
}

/** Erzeugende nach ITA („Generators selected“) als Operationen, mit Zentrierung zuletzt (aus symcrys). @param {Gruppe} g */
export function erzeugende(g) {
  return kernErzeugende(g.daten.symbol);
}

/** Punktgruppe: die Matrizen der Operationen ohne Translation. @param {Gruppe} g */
export function punktgruppe(g) {
  /** @type {Mat2[]} */
  const mats = [];
  for (const op of g.alle) if (!mats.some((M) => matGleich(M, op.R))) mats.push(op.R);
  const dreh = Math.max(...mats.filter((M) => nahe(det(M), 1)).map(drehZaehligkeit));
  const spiegel = mats.some((M) => nahe(det(M), -1));
  let name = String(dreh);
  if (spiegel) name = dreh === 1 ? 'm' : dreh === 3 ? '3m' : `${dreh}mm`;
  return { name, ordnung: mats.length, matrizen: mats };
}

/**
 * Zähligkeit einer Drehung aus der Spur (gilt auch in schiefwinkligen Koordinaten).
 * @param {Mat2} R Matrix einer Drehung der Gruppe (Spur −2 … 2)
 * @returns {number}
 */
function drehZaehligkeit(R) {
  const s = Math.round(spur(R));
  return /** @type {Record<number, number>} */ ({ 2: 1, '-2': 2, '-1': 3, 0: 4, 1: 6 })[s];
}

// ---------------------------------------------------------------------------------------------
// Art und Lage einer Operation (ITA Abschn. 11.1.2)
// ---------------------------------------------------------------------------------------------

/**
 * Art der Operation (aus symcrys):
 *   { art: '1' }                                  Identität
 *   { art: 't', t }                               Translation
 *   { art: 'dreh', n, sinn: '+'|'-'|'', punkt }   Drehung um punkt (Sinn: + dreht a nach b)
 *   { art: 'spiegel'|'gleit', richtung, normale, punkt, gleit }
 *       Spiegel- bzw. Gleitspiegellinie durch punkt in Richtung richtung (ganzzahlig),
 *       normale ganzzahlig (wie in ITA Tab. 2.2.4.1), gleit = Gleitkomponente
 * @param {Op} op
 * @returns {Art}
 */
export function art(op) {
  return kernArt(op);
}

/** Linie (Punkt und Richtung) in ITA-Schreibweise: „0,y“, „x,1/4“, „x,-x“, „x+1/2,-x“, „2x,x“. @param {Vec2} punkt @param {Vec2} richtung */
export function linieText(punkt, richtung) {
  const [d0, d1] = richtung;
  if (d0 === 0) return `${bruch(punkt[0])},y`;
  if (d1 === 0) return `x,${bruch(punkt[1])}`;
  // Punkt mit zweiter Koordinate 0 wählen, Parameter x läuft in Richtung d
  const s = -punkt[1] / d1;
  const p0 = punkt[0] + s * d0;
  return `${affinText(d0, p0)},${affinText(d1, 0)}`;
}

/** Operation wie in ITA „Symmetry operations“: „2 0,0“, „4+ 0,0“, „m 1/4,y“, „a x,0“, „g(1/2,1/2) x,x“. @param {Op} op */
export function beschreibe(op) {
  const a = art(op);
  if (a.art === '1') return '1';
  if (a.art === 't') return `t(${bruch(a.t[0])},${bruch(a.t[1])})`;
  if (a.art === 'dreh') return `${a.n}${a.sinn} ${bruch(a.punkt[0])},${bruch(a.punkt[1])}`;
  const ort = linieText(a.punkt, a.richtung);
  if (a.art === 'spiegel') return `m ${ort}`;
  const [w0, w1] = a.gleit;
  if (nahe(w1, 0) && nahe(Math.abs(w0), 1 / 2)) return `a ${ort}`;
  if (nahe(w0, 0) && nahe(Math.abs(w1), 1 / 2)) return `b ${ort}`;
  return `g(${bruch(w0)},${bruch(w1)}) ${ort}`;
}

// ---------------------------------------------------------------------------------------------
// Symmetrieelemente in der Elementarzelle
// ---------------------------------------------------------------------------------------------

/** Kürzeste Gittertranslation (mit Zentrierung) entlang der ganzzahligen Richtung d. @param {Gruppe} g @param {Vec2} d */
export function gitterperiode(g, d) {
  let best = 1;
  for (const z of g.zentr) {
    for (const lam of [z[0] / (d[0] || Infinity), z[1] / (d[1] || Infinity)]) {
      if (!Number.isFinite(lam) || lam <= EPS || lam >= 1 - EPS) continue;
      if (nahe(z[0], lam * d[0]) && nahe(z[1], lam * d[1])) best = Math.min(best, lam);
    }
  }
  return best;
}

/**
 * Schnitt der Geraden p + s·d mit dem Rechteck [0, 1]² (Liang–Barsky); null, wenn keiner.
 * @param {Vec2} punkt
 * @param {Vec2} richtung
 * @param {[number, number, number, number]} [box] x0, y0, x1, y1
 * @returns {[Vec2, Vec2] | null}
 */
export function clipLinie(punkt, richtung, box = [0, 0, 1, 1]) {
  let s0 = -Infinity; let s1 = Infinity;
  for (const k of [0, 1]) {
    const lo = box[k]; const hi = box[k + 2];
    if (nahe(richtung[k], 0)) {
      if (punkt[k] < lo - 1e-9 || punkt[k] > hi + 1e-9) return null;
    } else {
      let a = (lo - punkt[k]) / richtung[k]; let b = (hi - punkt[k]) / richtung[k];
      if (a > b) [a, b] = [b, a];
      s0 = Math.max(s0, a); s1 = Math.min(s1, b);
    }
  }
  if (s1 < s0 - 1e-9) return null;
  /** @type {(s: number) => Vec2} */
  const P = (s) => [punkt[0] + s * richtung[0], punkt[1] + s * richtung[1]];
  return [P(s0), P(s1)];
}

/**
 * Alle Symmetrieelemente, die die Elementarzelle [0, 1]² treffen (Rand eingeschlossen), aus symcrys:
 *   drehpunkte: { punkt, n }        n = höchste Zähligkeit an diesem Punkt
 *   linien:     { art: 'spiegel'|'gleit', punkt, richtung, normale, gleit, strecke }
 * Jedes Element erscheint einmal; Kopien durch ganzzahlige Translationen innerhalb der Zelle
 * (z. B. Drehpunkte an allen vier Ecken) sind eigene Einträge, wie im Diagramm der ITA. Von den Linien bleiben die,
 * die in der Zelle mehr als einen Punkt haben; strecke ist der Abschnitt in der Zelle, punkt seine Mitte.
 * @param {Gruppe} g
 * @returns {{ drehpunkte: Drehpunkt[], linien: Linie[] }}
 */
export function elemente(g) {
  const { drehpunkte, geraden } = kernElemente(g.daten.symbol);
  /** @type {Linie[]} */
  const linien = [];
  for (const l of geraden) {
    const strecke = clipLinie(l.punkt, l.richtung);
    if (!strecke || (nahe(strecke[0][0], strecke[1][0]) && nahe(strecke[0][1], strecke[1][1]))) continue;
    linien.push({
      punkt: [(strecke[0][0] + strecke[1][0]) / 2, (strecke[0][1] + strecke[1][1]) / 2],
      richtung: [l.richtung[0], l.richtung[1]], normale: [l.normale[0], l.normale[1]], strecke, art: l.art, gleit: [l.gleit[0], l.gleit[1]],
    });
  }
  // Feste Reihenfolge, weil „Herkunft der Elemente“ die Elemente auflistet und je Klasse gleichwertiger das erste nennt:
  // parallele Linien beieinander (Richtungen wie bei symcrys), darin die ursprungsnächste zuerst
  const richtungen = [...new Set(linien.map((l) => String(l.richtung)))];
  /** @param {Linie} l Abstand vom Ursprung, in Einheiten der Koordinaten */
  const abstand = (l) => Math.abs(l.richtung[0] * l.punkt[1] - l.richtung[1] * l.punkt[0]);
  linien.sort((a, b) => richtungen.indexOf(String(a.richtung)) - richtungen.indexOf(String(b.richtung)) || abstand(a) - abstand(b));
  return {
    drehpunkte: drehpunkte.map((d) => ({ punkt: /** @type {Vec2} */ ([d.punkt[0], d.punkt[1]]), n: d.n }))
      .sort((a, b) => a.punkt[0] - b.punkt[0] || a.punkt[1] - b.punkt[1]),
    linien,
  };
}

// ---------------------------------------------------------------------------------------------
// Lagen: Lagesymmetrie, Zähligkeit, Wyckoff-Lage (ITA Abschn. 2.2.11–2.2.12)
// ---------------------------------------------------------------------------------------------

/**
 * Toleranz für das Einrasten auf eine spezielle Lage (in Bruchkoordinaten). Ein Punkt, der
 * näher an einer speziellen Lage liegt, gilt als auf ihr; lage() rastet ihn dorthin ein.
 */
export const TOL_LAGE = 1e-6;
/** Toleranz für exakte Vergleiche an bereits eingerasteten Punkten (nur Rundungsfehler). */
const TOL_EXAKT = 1e-9;

/**
 * Operationen der Gruppe, die p festhalten, jede mit der ganzzahligen Translation, die sie p festhalten lässt; welche,
 * sagt symcrys (js/kern.js). Gedacht für exakte Punkte; einen gezogenen oder gerundeten Punkt erst mit lage()
 * einrasten.
 * @param {Gruppe} g
 * @param {Vec2} p
 * @returns {Op[]}
 */
export function stabilisator(g, p, tol = TOL_EXAKT) {
  return kernLagesymmetrie(g.daten.symbol, p, tol).map((i) => {
    const op = g.alle[i];
    const q = anwenden(op, p);
    return { R: op.R, t: [op.t[0] - Math.round(q[0] - p[0]), op.t[1] - Math.round(q[1] - p[1])] };
  });
}

/**
 * Bahn von p: alle äquivalenten Punkte in [0, 1)², ohne Doppelte (modulo Gitter verglichen; aus symcrys). Koordinaten
 * näher als 10⁻⁹ an 1 werden wie in der ganzen App zu 0 (mod1). @param {Gruppe} g @param {Vec2} p
 */
export function bahn(g, p, tol = TOL_EXAKT) {
  return kernBahn(g.daten.symbol, p, tol).map((q) => /** @type {Vec2} */ ([mod1(q[0]), mod1(q[1])]));
}

/**
 * Lage des Punktes p. Der Punkt wird modulo Gitter reduziert und auf die speziellste
 * Wyckoff-Lage gesetzt, die näher als tol liegt (je Koordinate): die mit der kleinsten Zähligkeit (Punkte vor Linien
 * vor der allgemeinen Lage), unter gleichen die nächste, an der Kreuzung zweier Linien also die nähere. Das
 * Einrasten rechnet symcrys (js/kern.js). Stabilisator, Lagesymmetrie und Zähligkeit gelten für den gesetzten Punkt;
 * damit passen sie immer zur gefundenen Wyckoff-Lage. tol muss unter ½ bleiben (grössere Werte gelten als 0,49).
 * Ergebnis: { punkt (eingerastet, in [0, 1)²), wyckoff, buchstabe, zaehligkeit, symbol,
 *             freiheitsgrade, allgemein }
 * @param {Gruppe} g
 * @param {Vec2} p
 * @returns {Lage}
 */
export function lage(g, p, tol = TOL_LAGE) {
  const l = kernLage(g.daten.symbol, /** @type {Vec2} */ (p.map(mod1)), tol);
  const wyckoff = g.wyckoff.find((w) => w.b === l.buchstabe);
  if (!wyckoff) throw new Error(`keine Wyckoff-Lage ${l.buchstabe} in ${g.daten.symbol}`);
  return {
    punkt: /** @type {Vec2} */ (l.punkt.map(mod1)), wyckoff, buchstabe: l.buchstabe, zaehligkeit: l.zaehligkeit,
    symbol: l.symbol, freiheitsgrade: l.freiheitsgrade, allgemein: l.zaehligkeit === g.ordnung,
  };
}

/**
 * Punkt auf der Wyckoff-Lage mit dem Buchstaben b. Die freien Parameter kommen möglichst aus p
 * (so bleibt das Objekt in der Nähe); liegt das Ergebnis dann auf einer spezielleren Lage
 * (z. B. „x,x“ von (0, 0) aus), werden allgemeine Werte genommen.
 * @param {Gruppe} g
 * @param {string} b Buchstabe der Wyckoff-Lage
 * @param {Vec2} p
 * @returns {Vec2}
 */
export function punktAufLage(g, b, p) {
  const w = g.wyckoff.find((x) => x.b === b);
  if (!w) throw new Error(`keine Wyckoff-Lage ${b} in ${g.daten.symbol}`);
  const o = liesOp(w.koord[0]);
  /** @type {Vec2[]} */
  const versuche = [/** @type {Vec2} */ (p.map(mod1)), [0.137, 0.291], [0.213, 0.389], [0.371, 0.173], [0.083, 0.447]];
  for (const q of versuche) {
    const r = /** @type {Vec2} */ (anwenden(o, q).map(mod1));
    if (lage(g, r).buchstabe === b) return r;
  }
  throw new Error(`kein Punkt auf ${b} in ${g.daten.symbol} gefunden`);
}
