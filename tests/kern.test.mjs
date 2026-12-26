// Ebenengruppen aus dem Rechenkern symcrys (js/kern.js) gegen die Abschrift der App (tests/ita2006.mjs, ITA 2006,
// Part 6) und ihre frühere Rechnung (tests/bisher.mjs). Die Quellen sind unabhängig (symcrys: ITA 2016, Kap. 2.2,
// eigene Transkription).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EBENENGRUPPEN } from '../js/ebenengruppen.js';
import { kernErzeugende, kernOperationen, kernPunktAufLage } from '../js/kern.js';
import {
  anwenden, art, bahn, beschreibe, elemente, gruppe, lage, linieText, mod1, punktAufLage, reduziert, stabilisator, translation, verknuepfen,
} from '../js/symmetrie.js';
import { abstandZurLage, artBisher, bahnBisher, bedingungenBisher, beschreibeBisher, elementeBisher, lageRegel, lagesymbolBisher, stabilisatorBisher } from './bisher.mjs';
import { liesOp } from './hilfen.mjs';
import { ita2006 } from './ita2006.mjs';

/** @import { Op } from '../js/symmetrie.js' */

/** Die bisherige Rechnung der App: (0,0)+ Satz und Zentrierung aus der Abschrift der ITA 2006. @param {string} symbol */
function bisher(symbol) {
  const d = ita2006(symbol);
  const ops = d.ops.map(liesOp);
  const zentr = d.zentrierung ?? [[0, 0]];
  /** @type {Op[]} */
  const alle = [];
  for (const z of zentr) for (const op of ops) alle.push(reduziert(verknuepfen(translation(z), op)));
  const erz = [...d.erzeugende.map((i) => ops[i - 1]), ...zentr.filter((z) => z[0] !== 0 || z[1] !== 0).map(translation)];
  return { ops, alle, zentr, erz };
}


for (const d of EBENENGRUPPEN) {
  test(`${d.symbol}: Operationen, Zentrierung und Erzeugende aus symcrys wie bisher`, () => {
    const alt = bisher(d.symbol);
    const neu = kernOperationen(d.symbol);
    assert.deepEqual(neu.zentr, alt.zentr);
    assert.equal(neu.alle.length, alt.alle.length);
    assert.deepEqual(neu.alle, alt.alle);
    assert.deepEqual(neu.ops, alt.ops);
    assert.deepEqual(kernErzeugende(d.symbol), alt.erz);
  });
}

// Lagen und Bahnen: Bahn, Lagesymmetrie (Operationen), Zähligkeit und orientiertes Symbol aus symcrys gegen die frühere
// Rechnung der App (tests/bisher.mjs) an jedem gedruckten Punkt jeder Wyckoff-Lage (freie Parameter allgemein gewählt)
// und an einem allgemeinen Punkt; das Symbol zudem gegen die Abschrift der ITA 2006 (`sym`).
for (const d of EBENENGRUPPEN) {
  test(`${d.symbol}: Bahn, Lagesymmetrie, Zähligkeit und Symbol aus symcrys wie bisher`, () => {
    const g = gruppe(d.symbol);
    for (const w of ita2006(d.symbol).wyckoff) {
      for (const z of g.zentr) for (const k of w.koord) {
        const p = /** @type {[number, number]} */ (anwenden(liesOp(k), [0.137, 0.291]).map((v, i) => mod1(v + z[i])));
        const stab = stabilisator(g, p);
        assert.deepEqual(stab, stabilisatorBisher(g, p), `${w.b} ${k}: Lagesymmetrie`);
        const l = lage(g, p);
        assert.equal(l.buchstabe, w.b);
        assert.equal(l.zaehligkeit, g.ordnung / stabilisatorBisher(g, p).length, `${w.b}: Zähligkeit`);
        assert.equal(l.symbol, lagesymbolBisher(g, stab), `${w.b}: Symbol wie bisher berechnet`);
        assert.equal(l.symbol, w.sym, `${w.b}: Symbol wie ITA 2006`);
        const neu = bahn(g, p);
        const alt = bahnBisher(g, p);
        assert.equal(neu.length, alt.length, `${w.b}: Länge der Bahn`);
        neu.forEach((q, i) => assert.ok(Math.abs(q[0] - alt[i][0]) < 1e-12 && Math.abs(q[1] - alt[i][1]) < 1e-12, `${w.b}: Bild ${i + 1}`));
      }
    }
  });
}

// Asymmetrische Einheit: die Ecken aus symcrys (aus den gedruckten Ungleichungen der ITA 2016) gegen die Ecken der
// Abschrift der ITA 2006, der Reihe nach (dieselbe Folge, derselbe Anfang).
for (const d of EBENENGRUPPEN) {
  test(`${d.symbol}: Ecken der asymmetrischen Einheit aus symcrys wie in der Abschrift`, () => {
    const runden = (/** @type {readonly (readonly number[])[]} */ poly) => poly.map((p) => p.map((v) => Math.round(v * 1e9) / 1e9));
    assert.deepEqual(runden(gruppe(d.symbol).ae), runden(ita2006(d.symbol).ecken));
  });
}

// Ihre Bedingungen: Text, Zahl und Reihenfolge (Link und Speicher nennen sie nach ihrer Nummer) wie in der Abschrift der
// ITA 2006, die Halbebenen wie die der früheren Rechnung aus diesem Text (bis auf einen positiven Faktor).
for (const d of EBENENGRUPPEN) {
  test(`${d.symbol}: Bedingungen der asymmetrischen Einheit aus symcrys wie in der Abschrift`, () => {
    const { aeBedingungen } = gruppe(d.symbol);
    const { aeText } = ita2006(d.symbol);
    assert.equal(aeBedingungen.map((b) => b.text).join('; ').replace(/-/g, '−'), aeText);
    const normiert = (/** @type {import('../js/asymmetrie.js').Bedingung} */ b) => b.halbebenen.map((h) => zahlen(h.map((v) => v / Math.hypot(h[0], h[1]))));
    assert.deepEqual(aeBedingungen.map(normiert), bedingungenBisher(aeText).map(normiert));
  });
}

// Wyckoff-Lagen (Buchstaben, Zähligkeit, Symbol, Koordinaten in Schreibweise und Reihenfolge), Texte der Operationen
// und Erzeugende, wie die App sie zeigt, gegen die Abschrift der ITA 2006.
for (const d of EBENENGRUPPEN) {
  test(`${d.symbol}: Wyckoff-Lagen, Operationen und Erzeugende wie in der Abschrift`, () => {
    const g = gruppe(d.symbol);
    const ita = ita2006(d.symbol);
    assert.deepEqual(g.wyckoff, ita.wyckoff);
    assert.deepEqual(g.opsText, ita.opsText);
    assert.deepEqual(g.zentrText, ita.zentrText ?? null);
    assert.deepEqual(g.erzeugendeNr, ita.erzeugende);
  });
}

/** Zahlen auf 9 Stellen, ohne −0. @param {readonly number[]} v */
const zahlen = (v) => v.map((x) => Math.round(x * 1e9) / 1e9 + 0);

/** Art einer Operation in vergleichbarer Form: bei Linien zählt die Linie, nicht der Punkt auf ihr. @param {import('../js/symmetrie.js').Art} a */
function vergleichbar(a) {
  if (a.art === '1') return a;
  if (a.art === 't') return { art: a.art, t: zahlen(a.t) };
  if (a.art === 'dreh') return { art: a.art, n: a.n, sinn: a.sinn, punkt: zahlen(a.punkt) };
  return { art: a.art, richtung: zahlen(a.richtung), normale: zahlen(a.normale), gleit: zahlen(a.gleit), linie: linieText(a.punkt, a.richtung) };
}

for (const d of EBENENGRUPPEN) {
  test(`${d.symbol}: Art der Operationen und ihrer Kopien aus symcrys wie bisher`, () => {
    const g = gruppe(d.symbol);
    for (const op of g.alle) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
      const o = { R: op.R, t: /** @type {[number, number]} */ ([op.t[0] + i, op.t[1] + j]) };
      assert.deepEqual(vergleichbar(art(o)), vergleichbar(artBisher(o)), `${d.symbol} ${JSON.stringify(o)}`);
    }
  });

  test(`${d.symbol}: Schreibweise der Operationen und ihrer Kopien aus symcrys wie bisher`, () => {
    const g = gruppe(d.symbol);
    for (const op of g.alle) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
      const o = { R: op.R, t: /** @type {[number, number]} */ ([op.t[0] + i, op.t[1] + j]) };
      const a = art(o);
      // a und b stehen in symcrys nur für +½; die frühere Rechnung schrieb sie auch für −½
      const minus = a.art === 'gleit' && a.gleit.some((v) => v === -0.5) && a.gleit.some((v) => v === 0);
      const bisher = beschreibeBisher(o);
      assert.equal(beschreibe(o), minus ? bisher.replace(/^a /, 'g(-1/2,0) ').replace(/^b /, 'g(0,-1/2) ') : bisher);
    }
  });

  test(`${d.symbol}: Symmetrieelemente in der Zelle aus symcrys wie bisher`, () => {
    const g = gruppe(d.symbol);
    // als Menge: Die Reihenfolge ist die von symcrys
    const menge = (/** @type {ReturnType<typeof elemente>} */ e) => ({
      drehpunkte: e.drehpunkte.map((p) => `${zahlen(p.punkt)} ${p.n}`).sort(),
      linien: e.linien.map((l) => `${l.art} ${zahlen(l.richtung)} ${zahlen(l.normale)} ${zahlen(l.gleit)} ${zahlen(l.punkt)} ${zahlen(l.strecke[0])} ${zahlen(l.strecke[1])}`).sort(),
    });
    assert.deepEqual(menge(elemente(g)), menge(elementeBisher(g)));
  });
}

// Einrasten: symcrys setzt den Punkt nach der Regel in tests/bisher.mjs (lageRegel), hier unabhängig davon aus der
// Abschrift gerechnet, an Punkten in der Nähe aller Lagen und an verstreuten Punkten.
for (const d of EBENENGRUPPEN) {
  test(`${d.symbol}: Einrasten aus symcrys nach der Regel „kleinste Zähligkeit, dann die nächste Lage“`, () => {
    const g = gruppe(d.symbol);
    const ita = ita2006(d.symbol);
    let s = 7 * d.nr;
    const zufall = () => { s = (1664525 * s + 1013904223) >>> 0; return s / 2 ** 32; };
    const tol = 0.03;
    const punkte = [];
    for (let i = 0; i < 200; i++) punkte.push([zufall(), zufall()]);
    for (const w of ita.wyckoff) for (const k of w.koord) {
      for (let i = 0; i < 20; i++) {
        const q = anwenden(liesOp(k), [zufall(), zufall()]);
        punkte.push([mod1(q[0] + (zufall() - 0.5) * 3 * tol), mod1(q[1] + (zufall() - 0.5) * 3 * tol)]);
      }
    }
    for (const p of /** @type {[number, number][]} */ (punkte)) {
      const l = lage(g, p, tol);
      assert.ok(lageRegel(ita, p, tol).includes(l.buchstabe), `${d.symbol} (${p}): ${l.buchstabe}, Regel ${lageRegel(ita, p, tol)}`);
      // Der gesetzte Punkt liegt auf der Lage, höchstens tol vom Ausgangspunkt
      const w = ita.wyckoff.find((x) => x.b === l.buchstabe);
      const abstand = Math.min(.../** @type {NonNullable<typeof w>} */ (w).koord.flatMap((k) => g.zentr.map((z) => {
        const o = liesOp(k);
        return abstandZurLage(o.R, [o.t[0] + z[0], o.t[1] + z[1]], l.punkt);
      })));
      assert.ok(abstand < 1e-9, `${d.symbol} (${p}): gesetzter Punkt nicht auf ${l.buchstabe}`);
      const weg = Math.max(...[0, 1].map((k) => Math.abs(l.punkt[k] - p[k] - Math.round(l.punkt[k] - p[k]))));
      assert.ok(weg < tol + 1e-9, `${d.symbol} (${p}) → (${l.punkt})`);
      // … und zwar auf die nächste Stelle der Lage, nicht auf eine entferntere Linie oder Kopie
      const kuerzester = Math.min(.../** @type {NonNullable<typeof w>} */ (w).koord.flatMap((k) => g.zentr.map((z) => {
        const o = liesOp(k);
        return abstandZurLage(o.R, [o.t[0] + z[0], o.t[1] + z[1]], p);
      })));
      assert.ok(weg < kuerzester + 1e-9, `${d.symbol} (${p}) → (${l.punkt}): ${weg}, nächste Stelle ${kuerzester}`);
      // Freie Parameter: die Variablen der ersten Koordinate der Lage
      const frei = new Set(/** @type {NonNullable<typeof w>} */ (w).koord[0].match(/[xy]/g) ?? []).size;
      assert.equal(l.freiheitsgrade, frei, `${d.symbol} ${l.buchstabe}: freie Parameter`);
    }
  });
}

test('Reihenfolge der Elemente: Drehpunkte nach Koordinaten, parallele Linien beieinander, die ursprungsnächste zuerst', () => {
  for (const d of EBENENGRUPPEN) {
    const { drehpunkte, linien } = elemente(gruppe(d.symbol));
    for (let i = 1; i < drehpunkte.length; i++) {
      const [a, b] = [drehpunkte[i - 1].punkt, drehpunkte[i].punkt];
      assert.ok(a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]), `${d.symbol}: (${a}) vor (${b})`);
    }
    const richtungen = linien.map((l) => String(l.richtung));
    assert.equal(richtungen.filter((r, i) => r !== richtungen[i - 1]).length, new Set(richtungen).size, `${d.symbol}: Richtungen`);
    const abstand = linien.map((l) => Math.abs(l.richtung[0] * l.strecke[0][1] - l.richtung[1] * l.strecke[0][0]));
    for (let i = 1; i < linien.length; i++) {
      if (richtungen[i] === richtungen[i - 1]) assert.ok(abstand[i] > abstand[i - 1] - 1e-9, `${d.symbol}: Linie ${i}`);
    }
  }
});

test('Einrasten an einer Kreuzung: Die nähere Linie gewinnt', () => {
  // p4mm: 4f (x,x) und 4d (x,0) kreuzen sich nur in Punkten; zwischen beiden Linien zählt der Abstand, nicht die
  // Reihenfolge der Lagen
  const g = gruppe('p4mm');
  assert.equal(lage(g, [0.2, 0.012], 0.25).buchstabe, 'a'); // der Drehpunkt hat die kleinere Zähligkeit
  assert.equal(lage(g, [0.05, 0.012], 0.03).buchstabe, 'd');
  assert.equal(lage(g, [0.05, 0.04], 0.03).buchstabe, 'f');
});

// Am Rand der Zelle: Koordinaten nahe 1 werden in der Bahn wie bisher zu 0. symcrys setzt den Punkt innerhalb der
// Toleranz auf seine Lage und bildet die Bahn von dort, die bisherige Rechnung nicht; deshalb der Vergleich auf 9 Stellen.
test('Bahn am Rand der Zelle wie bisher', () => {
  const runden = (/** @type {readonly (readonly number[])[]} */ punkte) => punkte.map((p) => p.map((v) => Math.round(v * 1e9) / 1e9));
  for (const [sym, p] of /** @type {[string, [number, number]][]} */ ([['p2mm', [1 - 1e-12, 0.3]], ['p2', [1e-12, 0]], ['p4mm', [0.5, 1 - 1e-11]], ['p6mm', [1 - 1e-12, 1 - 1e-12]], ['c2mm', [0.25, 1 - 1e-12]]])) {
    assert.deepEqual(runden(bahn(gruppe(sym), p)), runden(bahnBisher(gruppe(sym), p)), sym);
  }
});

test('Punkt auf einer Wyckoff-Lage: die ersten Koordinaten der ITA 2006 mit den Werten für x und y', () => {
  for (const d of EBENENGRUPPEN) for (const w of ita2006(d.symbol).wyckoff) for (const p of /** @type {[number, number][]} */ ([[0.137, 0.291], [-1.25, 2.5], [0, 0]])) {
    const soll = anwenden(liesOp(w.koord[0]), p);
    kernPunktAufLage(d.symbol, w.b, p).forEach((v, i) => assert.ok(Math.abs(v - soll[i]) < 1e-12, `${d.symbol} ${w.b} (${p})`));
  }
  assert.throws(() => punktAufLage(gruppe('p2'), 'z', [0, 0]), /keine Wyckoff-Lage z in p2/);
  assert.throws(() => kernPunktAufLage('p2', 'z', [0, 0]), /keine Wyckoff-Lage z in p2/);
});
