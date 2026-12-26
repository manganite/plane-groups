// Zeichnung: Metrik, Ansicht, Zuordnung der Linien zu den Blickrichtungen, Tafeln ohne Fehler.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EBENENGRUPPEN } from '../js/ebenengruppen.js';
import { gruppe } from '../js/symmetrie.js';
import {
  metrik, kart, bruchVon, kartMatrix, ansicht, blickrichtung, elementeImBereich, tafelA, tafelB, bilder, objektMassstab, erklaerend, schrittWirkt,
  grad,
} from '../js/zeichnung.js';
import { startzustand, GITTER_START } from '../js/zustand.js';
import { da } from './hilfen.mjs';
import { ita2006 } from './ita2006.mjs';

/** @import { Vec2 } from '../lib/common/js/typen.js' */
/** @import { Farben } from '../js/zeichnung.js' */
/** @import { Zustand } from '../js/zustand.js' */

/** Farben ohne fc3, fc4 (die Tafeln brauchen sie nur in Erklärungen). @type {Farben} */
const FARBEN = /** @type {Farben} */ ({
  paper: '#fff', ink: '#000', muted: '#666', line: '#ccc', accent: '#00f', accent2: '#f60', upper: '#036', crystal: '#9cf',
  dir: ['#a0a', '#0a0', '#aa0'],
});
/** @param {number} a @param {number} b @param {number} [tol] */
const nahe = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;

test('Metrik: Länge von b ist b/a, Winkel zwischen a und b ist γ; b zeigt nach rechts', () => {
  for (const g of /** @type {import('../js/zeichnung.js').Gitter[]} */ ([{ ba: 1, gamma: 90 }, { ba: 1.3, gamma: 90 }, { ba: 1, gamma: 120 }, { ba: 1.25, gamma: 105 }])) {
    const M = metrik(g);
    assert.ok(nahe(Math.hypot(...M.a), 1));
    assert.ok(nahe(Math.hypot(...M.b), g.ba));
    const cos = (M.a[0] * M.b[0] + M.a[1] * M.b[1]) / g.ba;
    assert.ok(nahe(Math.acos(cos) * 180 / Math.PI, g.gamma));
    assert.ok(M.b[0] > 0 && M.b[1] === 0);
    assert.ok(M.a[1] > 0, 'a zeigt nach unten');
  }
});

test('Ansicht: Bruchkoordinaten ↔ Bildpunkte umkehrbar', () => {
  const M = metrik(/** @type {import('../js/zeichnung.js').Gitter} */ ({ ba: 1.25, gamma: 105 }));
  const A = ansicht(M, [-0.3, 0, 1.3, 1]);
  for (const p of /** @type {Vec2[]} */ ([[0, 0], [0.3, 0.7], [1, 1], [-0.2, 1.4]])) {
    const q = A.vonBild(A.zuBild(p));
    assert.ok(nahe(q[0], p[0]) && nahe(q[1], p[1]), String(p));
    const c = bruchVon(M, kart(M, p));
    assert.ok(nahe(c[0], p[0]) && nahe(c[1], p[1]));
  }
});

test('Operationen sind in der Metrik ihres Systems Isometrien (Objekte werden nicht verzerrt)', () => {
  for (const d of EBENENGRUPPEN) {
    const M = metrik(GITTER_START[d.system]);
    for (const op of gruppe(d.symbol).alle) {
      const C = kartMatrix(M, op.R);
      // CᵀC = I
      /** @param {number} i @param {number} j */
      const s = (i, j) => C[0][i] * C[0][j] + C[1][i] * C[1][j];
      assert.ok(nahe(s(0, 0), 1, 1e-9) && nahe(s(1, 1), 1, 1e-9) && nahe(s(0, 1), 0, 1e-9), `${d.symbol}`);
    }
  }
});

test('Blickrichtungen: Linien an jeder Stelle passen zum vollständigen Hermann-Mauguin-Symbol', () => {
  // vollständiges Symbol: Zentrierung, Drehung, dann je eine Stelle für die 2. und 3. Blickrichtung
  for (const d of EBENENGRUPPEN) {
    if (d.system === 'schiefwinklig') continue;
    const zeichen = d.lang.slice(2).split('');
    const { linien } = elementeImBereich(gruppe(d.symbol), 1);
    for (const pos of [2, 3]) {
      const c = zeichen[pos - 2] ?? '1';
      const hier = linien.filter((l) => blickrichtung(d.system, l.normale) === pos);
      if (c === 'm') assert.ok(hier.some((l) => l.art === 'spiegel'), `${d.symbol}: Spiegellinie an Stelle ${pos}`);
      if (c === 'g') assert.ok(hier.length > 0 && hier.every((l) => l.art === 'gleit'), `${d.symbol}: nur Gleitspiegellinien an Stelle ${pos}`);
      if (c === '1') assert.equal(hier.length, 0, `${d.symbol}: keine Linie an Stelle ${pos}`);
    }
  }
});

test('Tafeln: für alle Gruppen und Optionen gültiges SVG ohne NaN', () => {
  for (const d of EBENENGRUPPEN) {
    for (const opt of [{}, { zellen: 2, ae: true, form: 'komma', musterElemente: true, farben: false }]) {
      /** @type {Zustand} */
      const z = { ...startzustand(), gruppe: d.symbol, ...opt };
      const a = tafelA(d.symbol, z, FARBEN).svg;
      const b = tafelB(d.symbol, z, FARBEN).svg;
      for (const s of [a, b]) {
        assert.ok(!/NaN|undefined|Infinity/.test(s), `${d.symbol}: ${JSON.stringify(opt)}`);
        assert.equal((s.match(/</g) || []).length > 5, true);
      }
      // so viele Objekte wie Bilder in der Zelle (mit Rand)
      const n = bilder(gruppe(d.symbol), z.punkt, 0, z.zellen).length;
      // Komma: Kreise in Papierfarbe in der Gruppe der Objekte (Radius je nach Massstab, objektMassstab)
      const gruppeObjekte = (a.match(/<g class="objekte">(.*?)<\/g>/) || ['', ''])[1];
      const objekte = z.form === 'komma' ? (gruppeObjekte.match(new RegExp(`<circle [^>]*fill="${FARBEN.paper}"`, 'g')) || []).length : (a.match(/<polygon [^>]*fill-opacity="0.85"/g) || []).length;
      assert.equal(objekte, n, `${d.symbol}: Objekte in Tafel A`);
    }
  }
});

test('Bilder: in der Zelle so viele wie die Zähligkeit der allgemeinen Lage', () => {
  for (const d of EBENENGRUPPEN) {
    const g = gruppe(d.symbol);
    const innen = bilder(g, [0.123, 0.317], 0, 1, 0).filter((b) => b.punkt.every((v) => v >= 0 && v < 1));
    assert.equal(innen.length, g.wyckoff[0].n, d.symbol);
  }
});

test('Ausgangsobjekt: Ring folgt dem Objekt auch in der zweiten Zelle (Review PR #2)', async () => {
  const { ausgangsstelle } = await import('../js/zeichnung.js');
  assert.deepEqual(ausgangsstelle([1.3, 0.4], 2), [1.3, 0.4]);
  const r = ausgangsstelle([1.3, 0.4], 1);
  assert.ok(Math.abs(r[0] - 0.3) < 1e-12 && r[1] === 0.4);
  /** @type {Zustand} */
  const z = { ...startzustand(), gruppe: 'p2', zellen: 2, punkt: [1.3, 0.4] };
  const { svg, ansicht: A } = tafelA('p2', z, FARBEN);
  const [x, y] = A.zuBild([1.3, 0.4]);
  const m = da(svg.match(/class="ausgang" cx="([\d.]+)" cy="([\d.]+)"/));
  assert.ok(Math.abs(Number(m[1]) - x) < 0.01 && Math.abs(Number(m[2]) - y) < 0.01);
});

test('Asymmetrische Einheit: alle Bedingungen zusammen ergeben genau die Fläche der ITA (alle 17 Gruppen)', async () => {
  const { bereich, flaeche } = await import('../js/asymmetrie.js');
  const { EBENENGRUPPEN } = await import('../js/ebenengruppen.js');
  const { gruppe } = await import('../js/symmetrie.js');
  for (const d of EBENENGRUPPEN) {
    const b = gruppe(d.symbol).aeBedingungen;
    const poly = bereich(b.flatMap((x) => x.halbebenen));
    // Fläche = Zellfläche / Zahl der Operationen je Zelle, und gleich der Fläche der Ecken
    assert.ok(Math.abs(flaeche(poly) - 1 / gruppe(d.symbol).ordnung) < 1e-9, `${d.symbol}: ${flaeche(poly)}`);
    assert.ok(Math.abs(flaeche(poly) - flaeche(ita2006(d.symbol).ecken)) < 1e-9, d.symbol);
    // jede Ecke der ITA liegt auf dem berechneten Bereich und umgekehrt
    for (const e of ita2006(d.symbol).ecken) assert.ok(b.every((x) => x.halbebenen.every(([cx, cy, c0]) => cx * e[0] + cy * e[1] + c0 > -1e-9)), `${d.symbol}: Ecke ${e}`);
    // jede einzelne Bedingung lässt mehr zu als alle zusammen (sonst wäre sie allein schon die Einheit)
    if (b.length > 1) for (const x of b) assert.ok(flaeche(bereich(x.halbebenen, [-1, -1, 2, 2])) > flaeche(poly) + 1e-9, `${d.symbol}: ${x.text}`);
  }
});

test('Asymmetrische Einheit: gewählte Bedingungen in Tafel A und in der Link-Adresse', async () => {
  const { tafelA } = await import('../js/zeichnung.js');
  const { startzustand, hashVon, hashAnwenden, zustandPruefen } = await import('../js/zustand.js');
  /** @type {Farben} */
  const F = { paper: '#fff', ink: '#000', muted: '#666', line: '#ccc', accent: '#00f', accent2: '#f60', upper: '#036', crystal: '#9cf', dir: ['#a0a', '#0a0', '#aa0'], fc3: '#0aa', fc4: '#e80' };
  const z = { ...startzustand(), gruppe: 'p4mm', aeTeile: [2] };
  const svg = tafelA('p4mm', z, F).svg;
  assert.match(svg, /class="ae-teile"><polygon/);
  assert.equal((da(svg.match(/class="ae-teile-grenzen">.*?<\/g>/))[0].match(/<line/g) || []).length, 1, 'x ≤ y: eine Grenzlinie');
  assert.ok(svg.indexOf('ae-teile-grenzen') > svg.indexOf('class="elemente'), 'Grenzen über den Elementen');
  assert.match(hashVon(z), /aet=2/);
  const z2 = startzustand();
  hashAnwenden(z2, '#m=eg&g=p4mm&aet=2,0,9,2');
  assert.deepEqual(z2.aeTeile, [0, 2]);
  hashAnwenden(z2, '#m=eg&g=p4mm&aet=x');
  assert.deepEqual(z2.aeTeile, []);
  // Die Gruppe bestimmt, welche Nummern es gibt: p2mm hat zwei Bedingungen, p4mm drei, p3m1 vier
  for (const [g, zahl] of /** @type {[string, number][]} */ ([['p2mm', 2], ['p4mm', 3], ['p3m1', 4]])) {
    const link = startzustand();
    hashAnwenden(link, `#m=eg&g=${g}&aet=0,1,2,3,4`);
    assert.deepEqual(link.aeTeile, [0, 1, 2, 3].slice(0, zahl), `Link ${g}`);
    const speicher = zustandPruefen({ ...startzustand(), gruppe: g, aeTeile: [0, 1, 2, 3, 4] });
    assert.deepEqual(speicher.aeTeile, [0, 1, 2, 3].slice(0, zahl), `Speicher ${g}`);
  }
});

test('Bilder rund um die Zelle (wie ITA): Gruppen um Ecken vollständig, Ansicht grösser', async () => {
  const { bilder, ORBIT_RAND, tafelA } = await import('../js/zeichnung.js');
  const { gruppe } = await import('../js/symmetrie.js');
  const { startzustand, hashVon, hashAnwenden } = await import('../js/zustand.js');
  const F = { paper: '#fff', ink: '#000', muted: '#666', line: '#ccc', accent: '#00f', accent2: '#f60', upper: '#036', crystal: '#9cf', dir: ['#a0a', '#0a0', '#aa0'], fc3: '#0aa', fc4: '#e80' };
  const g = gruppe('p4mm');
  const b = bilder(g, [0.12, 0.31], 0, 1, ORBIT_RAND).map((x) => x.punkt);
  // die 8 Bilder um den Ursprung (Lagesymmetrie 4mm der Ecke), auch die ausserhalb der Zelle
  for (const [x, y] of [[0.12, 0.31], [-0.12, 0.31], [0.12, -0.31], [-0.12, -0.31], [0.31, 0.12], [-0.31, 0.12], [0.31, -0.12], [-0.31, -0.12]]) {
    assert.ok(b.some((q) => Math.abs(q[0] - x) < 1e-9 && Math.abs(q[1] - y) < 1e-9), `(${x}, ${y})`);
  }
  /** @param {string} svg */
  const zahl = (svg) => (svg.match(/class="objekte">.*?<\/g>/s)?.[0].match(/<circle|<path|<polygon/g) || []).length;
  const aus = tafelA('p4mm', { ...startzustand(), gruppe: 'p4mm', form: 'komma' }, F);
  const an = tafelA('p4mm', { ...startzustand(), gruppe: 'p4mm', form: 'komma', orbit: true }, F);
  assert.ok(zahl(an.svg) > zahl(aus.svg), 'mehr Bilder');
  assert.ok(an.ansicht.s < aus.ansicht.s, 'Zelle kleiner gezeichnet');
  // Link-Adresse
  const z = { ...startzustand(), orbit: true };
  assert.match(hashVon(z), /orbit=1/);
  const z2 = startzustand(); hashAnwenden(z2, '#m=eg&g=p4mm&orbit=1');
  assert.equal(z2.orbit, true);
  assert.doesNotMatch(hashVon(startzustand()), /orbit/);
});

test('Muster als Tapete: gleicher Massstab und gleich grosse Objekte wie ohne Tapete', () => {
  const z = startzustand(); z.gruppe = 'p4gm';
  const ohne = tafelB('p4gm', z, FARBEN);
  const mit = tafelB('p4gm', { ...z, tapete: true }, FARBEN);
  assert.equal(mit.ansicht.s, ohne.ansicht.s);
  const zoom = tafelB('p4gm', { ...z, zoomB: 2 }, FARBEN);
  assert.ok(Math.abs(zoom.ansicht.s / ohne.ansicht.s - 2) < 1e-9);
});

/** Länge der Stange des ersten Fähnchens im SVG (Bildpunkte); in Tafel A in der Gruppe der Objekte. @param {string} svg */
function stange(svg) {
  const m = /<line x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/.exec(svg);
  assert.ok(m, 'Fähnchen gefunden');
  return Math.hypot(Number(m[3]) - Number(m[1]), Number(m[4]) - Number(m[2]));
}

test('Objekt im Gitter: in Tafel A und B (Muster) im selben Verhältnis zur Zelle wie eine Zeichnung', () => {
  for (const [g, opt] of /** @type {[string, Partial<Zustand>][]} */ ([
    ['p4', {}], ['p2mm', {}], ['p1', {}], ['p6mm', {}], ['p31m', {}], ['p4', { zellen: 2 }], ['p4gm', { zoomB: 1.76, objGroesse: 1.6 }],
    ['p2', { objGroesse: 3 }], ['p4mm', { zoomA: 2 }], ['p2gg', { orbit: true }],
  ])) {
    const z = { ...startzustand(), gruppe: g, elemente: false, musterElemente: false, ...opt };
    const a = tafelA(g, z, FARBEN); const b = tafelB(g, z, FARBEN);
    const inA = stange((/<g class="objekte">(.*?)<\/g>/.exec(a.svg) || ['', ''])[1]) / a.ansicht.s;
    const inB = stange(b.svg) / b.ansicht.s;
    // Koordinaten auf 2 Stellen gerundet: Abweichung höchstens wenige Promille
    assert.ok(Math.abs(inA / inB - 1) < 5e-3, `${g} ${JSON.stringify(opt)}: A ${inA}, B ${inB}`);
  }
});

test('Objekt im Muster: 0,8 · k · Vergrösserung · Grösse Bildpunkte je Bildpunkt', () => {
  for (const g of ['p4', 'p2mm', 'p1', 'p6', 'p2gg']) for (const zoomB of [0.5, 1, 1.76]) for (const og of [0.5, 1, 2.65]) for (const k of [1, 1.15]) {
    const z = { ...startzustand(), gruppe: g, zoomB, objGroesse: og };
    // auch Gitter mit b/a < 1: die Gleichheit hängt an max(|a|, |b|) = max(1, b/a)
    if (g === 'p1') z.gitter = { ...z.gitter, schiefwinklig: { ba: 0.8, gamma: grad(75) } };
    if (g === 'p2mm') z.gitter = { ...z.gitter, rechteckig: { ba: 0.6, gamma: grad(90) } };
    const { ansicht: A } = tafelB(g, z, FARBEN, { k });
    const M = metrik(z.gitter[gruppe(g).daten.system]);
    assert.ok(nahe(objektMassstab(M, A, og, k), 0.8 * k * zoomB * og, 1e-9), `${g} zoom ${zoomB} og ${og} k ${k}`);
  }
});

test('Objekt in Tafel A: Rand reicht für ein Objekt mit dem Fuss auf dem Zellrand (alle Gruppen, Grösse bis 3)', () => {
  for (const d of EBENENGRUPPEN) for (const og of [0.5, 1, 2, 3]) for (const zellen of [1, 2]) {
    const z = { ...startzustand(), gruppe: d.symbol, objGroesse: og, zellen };
    const { ansicht: A } = tafelA(d.symbol, z, FARBEN);
    const M = metrik(z.gitter[gruppe(d.symbol).daten.system]);
    const ecken = /** @type {Vec2[]} */ ([[0, 0], [zellen, 0], [0, zellen], [zellen, zellen]]).map((p) => A.zuBild(p));
    const xs = ecken.map((q) => q[0]); const ys = ecken.map((q) => q[1]);
    const rand = Math.min(Math.min(...xs), 520 - Math.max(...xs), Math.min(...ys), 520 - Math.max(...ys));
    assert.ok(rand >= 30 * objektMassstab(M, A, og) - 1e-6, `${d.symbol} og ${og} zellen ${zellen}: Rand ${rand}`);
  }
});

test('Zoom: Tafel A genau zoom-mal so gross wie ohne, auch mit grossem Objekt (#162)', () => {
  for (const [g, og] of /** @type {[string, number][]} */ ([['p4', 1], ['p6', 1], ['p2mm', 3], ['p31m', 0.5]])) {
    for (const zoomA of [2, 5]) {
      const z = { ...startzustand(), gruppe: g, objGroesse: og };
      const ohne = tafelA(g, z, FARBEN).ansicht.s; const mit = tafelA(g, { ...z, zoomA }, FARBEN).ansicht.s;
      assert.ok(nahe(mit / ohne, zoomA, 1e-9), `${g} og ${og}: ${mit / ohne}`);
    }
  }
  // Mitte: ohne Angabe das Objekt, sonst die angegebene (im Innern der ganzen Ansicht)
  const z = { ...startzustand(), gruppe: 'p4', zoomA: 4 };
  const q = tafelA('p4', z, FARBEN, { mitte: [0.5, 0.5] }).ansicht.zuBild([0.5, 0.5]);
  assert.ok(nahe(q[0], 260, 1e-6) && nahe(q[1], 260, 1e-6), `${q}`);
});

test('Erklärungen im Symmetriegerüst: Objekt in fester Grösse, keine eigene Zeichnung, Zoom ruht', () => {
  const basis = { ...startzustand(), gruppe: 'p4', aeFuell: true, zoomA: 2 };
  for (const opt of /** @type {Partial<Zustand>[]} */ ([{ schritt: 2 }, { aufbau: 1 }, { herkunft: true }, { herkunft: true, erkl: '4;1/2,1/2' }])) {
    const z = { ...basis, ...opt };
    assert.ok(erklaerend(z), JSON.stringify(opt));
    const a = tafelA('p4', z, FARBEN, { k: 1.4 });
    // Zoom ruht: Ausschnitt wie ohne Zoom
    assert.equal(a.zoom, 1, JSON.stringify(opt));
    assert.ok(nahe(a.ansicht.s, tafelA('p4', { ...z, zoomA: 1 }, FARBEN, { k: 1.4 }).ansicht.s), JSON.stringify(opt));
    // Objekt in fester Grösse (k), eigene Zeichnung nicht im Gerüst, aber im Muster
    assert.equal(a.massObjekt, 1.4, JSON.stringify(opt));
    assert.ok(!a.svg.includes('class="zeichnung"'), `${JSON.stringify(opt)}: Zeichnung im Gerüst`);
  }
  assert.ok(tafelB('p4', { ...basis, schritt: 2 }, FARBEN).svg.includes('class="zeichnung"'), 'Zeichnung im Muster');
  // ohne Erklärung: Zeichnung da, Zoom wirkt, Objekt im Gitter
  const normal = tafelA('p4', basis, FARBEN);
  assert.ok(!erklaerend(basis) && normal.zoom === 2 && normal.massObjekt > 1.5 && normal.svg.includes('class="zeichnung"'));
  // „Herkunft der Elemente“ ohne Symmetrieelemente wirkt nicht
  assert.ok(!erklaerend({ ...basis, herkunft: true, elemente: false }));
  // unbekanntes Element: keine Erklärung; ein Element ohne „Herkunft der Elemente“ zeichnet Tafel A nicht
  assert.equal(tafelA('p4', { ...basis, herkunft: true, erkl: '4;1/3,0' }, FARBEN).erklaerung, null);
  const ohne = tafelA('p4', { ...basis, erkl: '4;1/2,1/2' }, FARBEN);
  assert.ok(ohne.erklaerung === null && ohne.zoom === 2 && ohne.svg.includes('class="zeichnung"'));
  // ohne Symmetrieelemente ruht „Herkunft der Elemente“: das gewählte Element wird nicht gezeichnet (Leitfaden 5.2)
  assert.equal(tafelA('p4', { ...basis, herkunft: true, erkl: '4;1/2,1/2', elemente: false }, FARBEN).erklaerung, null);
  assert.notEqual(tafelA('p4', { ...basis, herkunft: true, erkl: '4;1/2,1/2' }, FARBEN).erklaerung, null);
});

test('Schritt für Schritt: wirkt nur mit Objekt', () => {
  const z = { ...startzustand(), gruppe: 'p4mm', schritt: 2 };
  assert.ok(schrittWirkt(z));
  assert.ok(!schrittWirkt({ ...z, objekt: false }) && !schrittWirkt({ ...z, schritt: 0 }));
  assert.ok(tafelA('p4mm', z, FARBEN).svg.includes('class="schritte"'));
});
