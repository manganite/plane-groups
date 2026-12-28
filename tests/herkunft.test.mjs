// Herkunft der Symmetrieelemente aus den Erzeugenden: „Aufbau“ und „Herkunft der Elemente“.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EBENENGRUPPEN } from '../js/ebenengruppen.js';
import { gruppe, verknuepfen, beschreibe, erzeugende } from '../js/symmetrie.js';
import { herkunft, herleitung, herkunftVon, schrittVon, elementSchluessel, elementVonOp, vorbild } from '../js/herkunft.js';
import { elementeImBereich, aufbauElemente, erklaerungsDaten, metrik, tafelA } from '../js/zeichnung.js';
import { erklaerungHTML, regel, vektorText } from '../js/herkunft-text.js';
import { startzustand, hashVon, hashAnwenden, GITTER_START } from '../js/zustand.js';
import { translation } from '../js/symmetrie.js';
import { artBisher } from './bisher.mjs';
import { da, gitterperiode, liesOp } from './hilfen.mjs';

/** @import { Vec2 } from '../lib/common/js/typen.js' */
/** @import { Op } from '../js/symmetrie.js' */
/** @import { Ebenengruppe } from '../js/ebenengruppen.js' */
/** @import { Farben } from '../js/zeichnung.js' */

const ALLE = EBENENGRUPPEN.map((d) => d.symbol);
/** @param {Op} a @param {Op} b */
const gleich = (a, b) => a.R.every((r, i) => r.every((v, j) => v === b.R[i][j])) && a.t.every((v, i) => Math.abs(v - b.t[i]) < 1e-9);

for (const id of ALLE) {
  test(`${id}: jedes Element in 2 × 2 Zellen hat eine Herkunft; die Herleitung rechnet sich nach`, () => {
    const g = gruppe(id);
    const erz = erzeugende(g);
    const e = elementeImBereich(g, 2);
    for (const el of [...e.drehpunkte, ...e.linien]) {
      const h = da(herkunftVon(g, el));
      assert.ok(h, `${id}: ${elementSchluessel(el)}`);
      // das Element der Operation ist das gezeichnete Element
      assert.equal(elementSchluessel(da(elementVonOp(g, h.op))), elementSchluessel(el));
      assert.ok(da(schrittVon(g, el)) >= 1);
      const kette = herleitung(g, h.schluessel);
      assert.equal(kette.length, h.tiefe);
      for (const s of kette) assert.ok(gleich(verknuepfen(s.a, s.b), s.c), `${id}: ${beschreibe(s.c)} = ${beschreibe(s.a)} ∘ ${beschreibe(s.b)}`);
      // der erste Schritt verknüpft eine Erzeugende nach ITA mit der Identität
      const letzt = kette[kette.length - 1];
      assert.ok(erz.some((x) => gleich(x, letzt.c)) || letzt.aTranslation, `${id}: Kette endet bei einer Erzeugenden`);
    }
  });

  test(`${id}: Aufbau: der letzte Schritt zeigt alle Elemente, jeder Schritt mindestens die früheren`, () => {
    const g = gruppe(id);
    const max = herkunft(g).maxTiefe;
    const voll = elementeImBereich(g, 1);
    const ende = aufbauElemente(g, 1, max);
    assert.equal(ende.linien.length, voll.linien.length);
    assert.deepEqual(ende.drehpunkte.map((d) => Math.max(...d.ordnungen)).sort(), voll.drehpunkte.map((d) => d.n).sort());
    let vorher = 0;
    for (let s = 1; s <= max; s++) {
      const a = aufbauElemente(g, 1, s);
      const zahl = a.linien.length + a.drehpunkte.length;
      assert.ok(zahl >= vorher, `${id}: Schritt ${s}`);
      vorher = zahl;
    }
  });

  test(`${id}: Erklärung jedes Elements ohne Lücken (HTML und Zeichnung)`, () => {
    const g = gruppe(id);
    const d = da(EBENENGRUPPEN.find((x) => x.symbol === id));
    const M = metrik(GITTER_START[d.system]);
    const e = elementeImBereich(g, 1);
    for (const el of [...e.drehpunkte, ...e.linien]) {
      const k = elementSchluessel(el);
      const daten = erklaerungsDaten(g, k, [0.12, 0.31], 1, M);
      assert.ok(daten, `${id}: ${k}`);
      for (const phase of [0, 3]) {
        const html = erklaerungHTML(g, daten, M, phase);
        assert.ok(!/undefined|NaN|null/.test(html), `${id}: ${k}`);
      }
      const z = { ...startzustand(), gruppe: id, herkunft: true, erkl: k };
      for (const phase of [0, 1, 2, 3]) assert.ok(!/NaN|undefined/.test(tafelA(id, z, FARBEN, { phase }).svg), `${id}: ${k} Phase ${phase}`);
    }
  });
}

/** @type {Farben} */
const FARBEN = {
  paper: '#fff', ink: '#000', muted: '#666', line: '#ccc', accent: '#00f', accent2: '#f60', upper: '#036', crystal: '#9cf',
  dir: ['#a0a', '#0a0', '#aa0'], fc3: '#0aa', fc4: '#e80',
};

test('p4mm: diagonale Gleitspiegellinie = Translation ∘ Spiegelung an x, x (Konzept §3.1)', () => {
  const g = gruppe('p4mm');
  const gl = elementeImBereich(g, 1).linien.filter((l) => l.art === 'gleit');
  assert.ok(gl.length > 0);
  for (const l of gl) {
    const [s] = herleitung(g, da(herkunftVon(g, l)).schluessel);
    assert.ok(s.aTranslation, 'A ist eine Translation');
    assert.match(beschreibe(s.b), /^m x,-?x$/);
    assert.match(da(regel(s.a, s.b, s.c, metrik(GITTER_START.quadratisch))), /schräg/);
  }
});

test('c2mm: Gleitspiegellinie b bei x = 1/4 = Zentrierungstranslation ∘ m 0,y (Konzept §3.1)', () => {
  const g = gruppe('c2mm');
  const l = da(elementeImBereich(g, 1).linien.find((x) => x.art === 'gleit' && x.richtung[0] === 0 && Math.abs(x.punkt[0] - 0.25) < 1e-9));
  const [s] = herleitung(g, da(herkunftVon(g, l)).schluessel);
  assert.equal(beschreibe(s.c), 'b 1/4,y');
  assert.equal(beschreibe(s.a), 't(1/2,1/2)');
  assert.equal(beschreibe(s.b), 'm 0,y');
});

test('p6: Schritt 1 zeigt am Ursprung die Erzeugenden 3 und 2, Schritt 2 die 6', () => {
  const g = gruppe('p6');
  /** @param {number} s */
  const urs = (s) => da(aufbauElemente(g, 1, s).drehpunkte.find((d) => d.punkt[0] === 0 && d.punkt[1] === 0));
  assert.deepEqual([...urs(1).ordnungen].sort(), [2, 3]);
  assert.deepEqual(urs(2).ordnungen, [6]);
});

test('Regeln: zwei Spiegelungen im Winkel α ergeben eine Drehung um 2α', () => {
  const M = metrik(GITTER_START.quadratisch);
  const r = da(regel(liesOp('y,x'), liesOp('-x,y'), liesOp('-y,x'), M));
  assert.match(r, /45° .*2 · 45° = 90°/);
  assert.match(da(regel(translation([1, 0]), liesOp('-x,-y'), liesOp('-x+1,-y'), M)), /Mitte der Translation/);
  assert.match(da(regel(translation([1, 0]), liesOp('-x,y'), liesOp('-x+1,y'), M)), /senkrecht/);
});

test('Vektoren in a und b', () => {
  /** @param {number[]} v */
  const t = (v) => vektorText(v).replace(/<[^>]+>/g, '');
  assert.equal(t([1, 0]), 'a');
  assert.equal(t([0, -1]), '−b');
  assert.equal(t([1, 1]), 'a + b');
  assert.equal(t([0.5, 0.5]), '(a + b)/2');
  assert.equal(t([2, -1]), '2a − b');
});

test('Link-Adresse: Herkunft der Elemente und gewähltes Element hin und zurück; Aufbau getrennt', () => {
  const z = { ...startzustand(), gruppe: 'p4mm', herkunft: true, erkl: 'g;-1/2,0;1,1' };
  const h = hashVon(z);
  assert.match(h, /herkunft=1&erkl=g;-1\/2,0;1,1/);
  const z2 = startzustand();
  hashAnwenden(z2, h);
  assert.equal(z2.erkl, 'g;-1/2,0;1,1');
  assert.equal(z2.herkunft, true);
  hashAnwenden(z2, '#m=eg&g=p4mm&aufbau=2');
  assert.equal(z2.aufbau, 2);
  hashAnwenden(z2, '#m=eg&g=p4mm&erkl=<script>&aufbau=x');
  assert.equal(z2.erkl, null);
  assert.equal(z2.aufbau, 0);
});

test('2 × 2 Zellen: Linien in der zweiten Zelle haben ihren eigenen Schlüssel (Review PR #3)', async () => {
  const g = gruppe('pm');
  const l = da(elementeImBereich(g, 2).linien.find((x) => Math.abs(x.strecke[0][0] - 1.5) < 1e-9));
  assert.equal(elementSchluessel(l), 'm;3/2,0;0,1');
  assert.ok(herkunftVon(g, l));
  // alle Linien: der Schlüssel liegt auf der gezeichneten Strecke
  for (const id of ALLE) {
    const gg = gruppe(id);
    for (const x of elementeImBereich(gg, 2).linien) {
      const h = da(herkunftVon(gg, x));
      const el = /** @type {import('../js/herkunft.js').LinienElement} */ (h.element); const s = x.strecke[0];
      const e = [-el.richtung[1], el.richtung[0]];
      assert.ok(Math.abs(e[0] * (s[0] - el.punkt[0]) + e[1] * (s[1] - el.punkt[1])) < 1e-9, `${id}: ${elementSchluessel(x)}`);
    }
  }
});

test('Aufbau: Auswahl gilt der sichtbaren Zähligkeit (Review PR #3)', async () => {
  const { sichtbar } = await import('../js/zeichnung.js');
  const g = gruppe('p6');
  const urs = da(sichtbar(g, 1, 1).drehpunkte.find((d) => d.punkt[0] === 0 && d.punkt[1] === 0));
  assert.equal(urs.n, 3);
  assert.equal(elementSchluessel(urs), '3;0,0');
  assert.ok(herkunftVon(g, urs));
  assert.equal(da(sichtbar(g, 1, 2).drehpunkte.find((d) => d.punkt[0] === 0 && d.punkt[1] === 0)).n, 6);
  // im Aufbau unsichtbare Elemente sind nicht wählbar
  const g4 = gruppe('p4mm');
  assert.ok(sichtbar(g4, 1, 1).linien.length < elementeImBereich(g4, 1).linien.length);
});

test('Wege von B, A und C wie die Operationen wirken; Stellen nummeriert, Operationen mit Buchstaben', () => {
  /** @param {string} id @param {string} k */
  const svgVon = (id, k) => tafelA(id, { ...startzustand(), gruppe: id, herkunft: true, erkl: k }, FARBEN, { phase: 3 }).svg;
  /** @param {string} svg @param {string} name */
  const weg = (svg, name) => { const i = svg.indexOf(`class="weg weg-${name}"`); return i < 0 ? '' : svg.slice(i, svg.indexOf('class="weg ', i + 10) > 0 ? svg.indexOf('class="weg ', i + 10) : undefined); };
  // p4gm, Gleitspiegellinie x, 1/4: B Drehung 180° (Bogen), A Gleitspiegelung (zwei Teile, Zwischenbild)
  const svg = svgVon('p4gm', 'g;0,1/4;1,0');
  const g = gruppe('p4gm');
  const [s] = herleitung(g, da(herkunftVon(g, da(elementeImBereich(g, 1).linien.find((x) => elementSchluessel(x) === 'g;0,1/4;1,0')))).schluessel);
  assert.equal(beschreibe(s.b), '2 0,0');
  assert.equal(beschreibe(s.a), 'b 1/4,y');
  const b = weg(svg, 'b'); const a = weg(svg, 'a'); const c = weg(svg, 'c');
  assert.ok(da(b.match(/<polyline points="([^"]+)"/))[1].split(' ').length > 10, 'B: Bogen');
  assert.equal((a.match(/<polyline/g) || []).length, 2, 'A: Spiegelung, dann Verschiebung');
  assert.match(a, /<g opacity="0.45">/, 'A: Zwischenbild');
  assert.equal((c.match(/<polyline/g) || []).length, 2, 'C: Spiegelung, dann Verschiebung');
  for (const [w, x] of [[b, 'B'], [a, 'A'], [c, 'C']]) assert.match(w, new RegExp(`>${x}</text>`), `Buchstabe ${x} am Weg`);
  for (const i of ['0', '1', '2']) assert.match(svg, new RegExp(`class="stelle">.*?>${i}</text>`), `Stelle ${i}`);
  // Text: Stellen mit Zahlen, Knöpfe ohne Nummern
  const M = metrik(GITTER_START.quadratisch);
  const html = erklaerungHTML(g, da(erklaerungsDaten(g, 'g;0,1/4;1,0', [0.12, 0.31], 1, M)), M, 3);
  assert.match(html, /dreht es um den Drehpunkt/);
  assert.match(html, /spiegelt es an der Gleitspiegellinie/);
  assert.match(html, />zuerst B</);
  assert.match(html, />dann A</);
  // die Ansicht enthält die ganzen Bögen
  for (const id of ALLE) {
    const gg = gruppe(id);
    const d = da(EBENENGRUPPEN.find((x) => x.symbol === id));
    for (const el of [...elementeImBereich(gg, 1).drehpunkte, ...elementeImBereich(gg, 1).linien]) {
      const z = { ...startzustand(), gruppe: id, herkunft: true, erkl: elementSchluessel(el) };
      const { erklaerung: e, ansicht: An } = tafelA(id, z, FARBEN, { phase: 3 });
      for (const w of Object.values(da(e).wege)) for (const p of w.teile.flat()) {
        const q = An.zuBild(p);
        assert.ok(q[0] > -1 && q[0] < 521 && q[1] > -1 && q[1] < 521, `${id} ${z.erkl} (${d.system})`);
      }
    }
  }
});

test('Gitterkopien: Elemente, die nur verschobene Kopien sind, werden über ihr Vorbild erklärt', () => {
  for (const id of ALLE) {
    const g = gruppe(id);
    const e = elementeImBereich(g, 2);
    for (const el of [...e.drehpunkte, ...e.linien]) {
      const v = vorbild(g, el);
      if (!v) continue;
      // t ist ein Gittervektor (mit Zentrierung), und t ∘ V ∘ t⁻¹ gehört zum Element
      assert.ok(g.zentr.some((z) => [0, 1].every((i) => Math.abs((v.t[i] - z[i]) - Math.round(v.t[i] - z[i])) < 1e-9)), `${id}: t`);
      const T = translation(v.t);
      const Tinv = translation([-v.t[0], -v.t[1]]);
      const konj = verknuepfen(T, verknuepfen(v.op, Tinv));
      assert.equal(elementSchluessel(da(elementVonOp(g, konj))), elementSchluessel(el), `${id}: ${elementSchluessel(el)}`);
      assert.equal(vorbild(g, v.element), null, `${id}: Vorbild ${v.schluessel} ist selbst keine Kopie`);
    }
  }
  /** @param {string} id @param {string} s */
  const k = (id, s) => { const g = gruppe(id); return vorbild(g, da(herkunft(g).elemente.get(s)).element); };
  assert.deepEqual([da(k('p4mm', '4;1,0')).schluessel, da(k('p4mm', '4;1,0')).t], ['4;0,0', [1, 0]]);
  assert.deepEqual([da(k('p4mm', 'm;0,1;1,0')).schluessel, da(k('p4mm', 'm;0,1;1,0')).t], ['m;0,0;1,0', [0, 1]]);
  assert.deepEqual([da(k('pg', 'g;1,0;0,1')).schluessel, da(k('pg', 'g;1,0;0,1')).t], ['g;0,0;0,1', [1, 0]]);
  assert.deepEqual([da(k('c2mm', '2;1/2,1/2')).schluessel, da(k('c2mm', '2;1/2,1/2')).t], ['2;0,0', [0.5, 0.5]], 'Zentrierung');
  assert.deepEqual(da(k('p4mm', 'm;1,0;1,-1')).schluessel, 'm;0,0;1,-1', 'x + 1, −x: Kopie der Diagonalen durch den Ursprung');
  // wirklich neue Elemente bleiben Verknüpfungen
  assert.equal(k('p4mm', '4;1/2,1/2'), null);
  assert.equal(k('p4mm', 'm;1/2,0;0,1'), null);
  assert.equal(k('p4gm', 'g;3/4,0;0,1'), null, 'x = 3/4: kein Vorbild in der Zelle');
  // Erklärung: Text und Zeichnung
  const g = gruppe('p4mm'); const M = metrik(GITTER_START.quadratisch);
  const d = da(erklaerungsDaten(g, '4;1,0', [0.12, 0.31], 1, M));
  assert.equal(d.art, 'kopie');
  const html = erklaerungHTML(g, d, M, 3);
  assert.match(html, /Darum ist er nur der 4-zählige Drehpunkt bei \(0, 0\), um <i>a<\/i> verschoben/);
  assert.match(html, /data-erkl="4;0,0"/);
  const svg = tafelA('p4mm', { ...startzustand(), gruppe: 'p4mm', herkunft: true, erkl: '4;1,0' }, FARBEN, { phase: 3 }).svg;
  for (const x of ['v', 't', 'c']) assert.match(svg, new RegExp(`class="weg weg-${x}"`));
  for (const i of ['0', '1', '2', '3']) assert.match(svg, new RegExp(`class="stelle">.*?>${i}</text>`));
});

test('Pronomen: der Drehpunkt „er“, die Spiegel- und die Gleitspiegellinie „sie“, für jedes Element der 17 Gruppen', () => {
  const gesehen = new Set();
  for (const d of EBENENGRUPPEN) {
    const g = gruppe(d.symbol); const M = metrik(GITTER_START[d.system]);
    for (const { op } of herkunft(g).knoten.values()) {
      const el = elementVonOp(g, op); if (!el) continue;
      const daten = erklaerungsDaten(g, elementSchluessel(el), [0.12, 0.31], 1, M); if (!daten) continue;
      const html = erklaerungHTML(g, daten, M, 3);
      const wort = /<p>(Er|Sie) gehört zur|Darum ist (er|sie) nur/.exec(html);
      assert.equal((wort?.[1] ?? wort?.[2])?.toLowerCase(), el.typ === 'dreh' ? 'er' : 'sie', `${d.symbol} ${elementSchluessel(el)}`);
      gesehen.add(`${el.typ} ${daten.art === 'kopie' ? 'Kopie' : daten.erzeugende ? 'Erzeugende' : 'hergeleitet'}`);
    }
  }
  for (const typ of ['dreh', 'spiegel', 'gleit']) for (const art of ['Erzeugende', 'hergeleitet']) assert.ok(gesehen.has(`${typ} ${art}`), `${typ} ${art} kommt vor`);
});

test('Erzeugende in der Erklärung benannt; „Woher kommt B?“ nur, wenn B hergeleitet ist', () => {
  const M = metrik(GITTER_START.quadratisch);
  /** @param {string} id @param {string} k */
  const html = (id, k) => { const g = gruppe(id); return erklaerungHTML(g, da(erklaerungsDaten(g, k, [0.12, 0.31], 1, M)), M, 3); };
  const a = html('p4gm', 'g;0,0;1,1');
  assert.match(a, /Erzeugende \(3\) nach ITA/);
  assert.match(a, /Erzeugende \(5\) nach ITA/);
  assert.doesNotMatch(a, /Woher kommt/, 'A und B sind Erzeugende');
  const b = html('p4mm', 'g;1/2,0;1,1');
  assert.match(b, /Gittertranslation/);
  assert.match(b, /Woher kommt/, 'B = m x, x ist hergeleitet');
});

test('elementVonOp (Linien aus symcrys) gleich der früheren Rechnung über die Gitterperiode, für alle Operationen der Suche', () => {
  let linien = 0, verschoben = 0;
  for (const d of EBENENGRUPPEN) {
    const g = gruppe(d.symbol);
    for (const { op } of herkunft(g).knoten.values()) {
      const el = elementVonOp(g, op); const a = artBisher(op);
      if (a.art !== 'spiegel' && a.art !== 'gleit') { assert.equal(el?.typ, a.art === 'dreh' ? 'dreh' : undefined); continue; }
      const r = a.richtung; const per = gitterperiode(g, r);
      const mu = (Math.abs(r[0]) > Math.abs(r[1]) ? a.gleit[0] / r[0] : a.gleit[1] / r[1]) / per;
      const spiegel = Math.abs(mu - Math.round(mu)) < 1e-7;
      assert.ok(el && el.typ !== 'dreh');
      assert.equal(el.typ, spiegel ? 'spiegel' : 'gleit', `${d.symbol}: ${beschreibe(op)}`);
      assert.deepEqual(el.gleit, spiegel ? [0, 0] : [(r[0] * per) / 2 + 0, (r[1] * per) / 2 + 0], `${d.symbol}: ${beschreibe(op)}`);
      assert.deepEqual([el.richtung, el.normale], [a.richtung, a.normale], `${d.symbol}: ${beschreibe(op)}`);
      el.gleitRoh.forEach((x, i) => assert.ok(Math.abs(x - a.gleit[i]) < 1e-9, `${d.symbol}: ${beschreibe(op)}`));
      // derselbe Punkt der Linie, unabhängig von der Operation: der Schnitt mit y = 0, bei Linien ∥ a der mit x = 0
      const s = r[1] !== 0 ? -a.punkt[1] / r[1] : -a.punkt[0] / r[0];
      el.punkt.forEach((x, i) => assert.ok(Math.abs(x - (a.punkt[i] + s * r[i])) < 1e-9, `${d.symbol}: ${beschreibe(op)}`));
      linien++;
      if (spiegel && a.art === 'gleit') verschoben++;
    }
  }
  assert.ok(linien > 3000 && verschoben > 500, `${linien} Linien, ${verschoben} Gleitspiegelungen auf Spiegellinien`);
});

test('elementVonOp weist eine Operation ab, deren Linie nicht zur Gruppe gehören kann, auch nach der Suche', () => {
  const g = gruppe('pm');
  herkunft(g);
  assert.throws(() => elementVonOp(g, liesOp('-x+1/12,y')), /kein Vielfaches von 1\/12/);
});
