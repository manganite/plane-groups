// Zustand der App und seine Link-Adresse (#m=eg&g=p4gm&x=0.12&y=0.31 …).
// Die Link-Adressen sind eine Schnittstelle (Skript, Quiz, andere Apps): Format im README, durch
// tests/zustand.test.mjs abgesichert; in der Entwicklung darf es sich ändern (Leitfaden Abschn. 8). Geschrieben wird nur, was vom Startzustand
// abweicht; ein Link stellt genau diese Ansicht her.

import { EBENENGRUPPEN } from './ebenengruppen.js';
import { VORGABEN, vorgabe } from './vorgaben.js';
import { MOTIVE, chiral, hatFuge } from './motive.js';
import { grad, STRICH_GRENZE } from './zeichnung.js';
import { gruppe } from './symmetrie.js';

/** @import { Vec2 } from '../lib/common/js/typen.js' */
/** @import { Gitter } from './zeichnung.js' */
/** @import { Basiseintrag, Strich } from './motive.js' */
/** @import { System } from './ebenengruppen.js' */
/**
 * Struktur im Modus „Gitter und Basis“ mit den Schaltern ihrer Tafeln: alle Motive der Basis.
 * @typedef {Gitter & { vorgabe: string, basis: Basiseintrag[], elemente: boolean, zelle: boolean, ae: boolean, bindungen: boolean }} StrukturZustand
 */
/**
 * Entwurf im Modus „Muster entwerfen“ (#136): die Ebenengruppe (immer fest; ein eigenes Feld, nicht `gruppe` von
 * „Ebenengruppen“), das Gitter im System der Gruppe und je Bahn ein Vertreter (bahnen.js); elemente und ae sind
 * die Anzeigen von Tafel A.
 * @typedef {Gitter & { gruppe: string, basis: Basiseintrag[], striche: Strich[], elemente: boolean, ae: boolean, bindungen: boolean }} EntwurfZustand
 */
/**
 * Zustand der App (Felder siehe startzustand()).
 * @typedef {object} Zustand
 * @property {'eg' | 'struktur' | 'entwurf'} modus
 * @property {string} gruppe
 * @property {Vec2} punkt
 * @property {boolean} elemente
 * @property {boolean} objekt
 * @property {boolean} ae
 * @property {number} zellen
 * @property {string} form
 * @property {boolean} tapete
 * @property {number} zoomB
 * @property {number} objGroesse
 * @property {boolean} farben
 * @property {boolean} einrasten
 * @property {number} zoomA
 * @property {Ausschnitt} ausschnitt
 * @property {boolean} orbit
 * @property {boolean} musterElemente
 * @property {boolean} herkunft
 * @property {string | null} erkl
 * @property {number} aufbau
 * @property {boolean} aeFuell
 * @property {number} schritt
 * @property {number[]} aeTeile
 * @property {Record<System, Gitter>} gitter
 * @property {StrukturZustand} struktur
 * @property {EntwurfZustand} entwurf
 */
/** Schalter des Zustands (Wahrheitswerte in der Adresse). @typedef {'elemente' | 'objekt' | 'ae' | 'farben' | 'einrasten' | 'musterElemente' | 'orbit' | 'aeFuell' | 'tapete'} Schalterfeld */
/**
 * Mitte des Ausschnitts von Tafel A je Modus (Bruchkoordinaten der Zelle des Modus), nur im Speicher, nicht im Link
 * (Thomas, 13.11.2026, #162); null: um das Objekt bzw. das gewählte Motiv, sonst die Mitte der Zelle.
 * @typedef {{ eg: Vec2 | null, struktur: Vec2 | null, entwurf: Vec2 | null }} Ausschnitt
 */
/** @typedef {'elemente' | 'zelle' | 'ae' | 'bindungen'} StrukturSchalterfeld */


/** Formen des Objekts (wie FORMEN in zeichnung.js; tests/zustand.test.mjs prüft die Übereinstimmung). */
export const FORMEN = ['fahne', 'komma'];

/** Gittermetrik je Kristallsystem: b/a und γ (Grad). Frei nur, wo das System es erlaubt. @type {Record<System, Gitter>} */
export const GITTER_START = /** @type {Record<System, Gitter>} */ ({
  schiefwinklig: { ba: 1.25, gamma: 105 },
  rechteckig: { ba: 1.35, gamma: 90 },
  quadratisch: { ba: 1, gamma: 90 },
  hexagonal: { ba: 1, gamma: 120 },
});
/**
 * Bereich der Gitterregler in allen Modi (eigene Festlegung der App, Konzept „Muster entwerfen“, Entscheidung 12):
 * alle Metriken ausser fast entarteten. Er schliesst höhere Metrik nicht aus (b/a = 1 oder γ = 90° sind einstellbar);
 * zufällige Zusatzsymmetrie ist hier gewollt und zeigt sich in den Kenndaten. @type {Record<'ba' | 'gamma', [number, number]>}
 */
export const GITTER_BEREICH = {
  ba: [0.5, 2],
  gamma: [60, 150],
};
/** Freie Gitterparameter je System. @type {Record<System, ('ba' | 'gamma')[]>} */
export const FREI = {
  schiefwinklig: ['ba', 'gamma'],
  rechteckig: ['ba'],
  quadratisch: [],
  hexagonal: [],
};

/** Bereiche der Regler im Modus „Gitter und Basis“: die Gitterbereiche (GITTER_BEREICH) und die Grösse der Motive. @type {Record<'ba' | 'gamma' | 'groesse', [number, number]>} */
export const STRUKTUR_BEREICH = { ...GITTER_BEREICH, groesse: [0.02, 1] };

/** Schritte des Reglers für die Grösse der Motive: logarithmisch von STRUKTUR_BEREICH.groesse (Atome liegen meist zwischen 0,05 und 0,2); ein Schritt ändert die Grösse um 1,6 %, mehr als die Rundung auf drei Ziffern (höchstens 0,25 %), so läuft die Grösse im Zustand immer auf dieselbe Stellung zurück. */
export const GROESSE_SCHRITTE = 250;
/** Grösse zur Reglerstellung 0 … GROESSE_SCHRITTE, auf drei gültige Ziffern gerundet (kurze Adresse, Rücklauf stabil). @param {number} stellung */
export function groesseVonRegler(stellung) {
  const [lo, hi] = STRUKTUR_BEREICH.groesse;
  return Number((lo * (hi / lo) ** (Math.min(Math.max(stellung, 0), GROESSE_SCHRITTE) / GROESSE_SCHRITTE)).toPrecision(3));
}
/** Reglerstellung (ganzzahlig) zur Grösse. @param {number} groesse */
export function reglerVonGroesse(groesse) {
  const [lo, hi] = STRUKTUR_BEREICH.groesse;
  return Math.round(GROESSE_SCHRITTE * Math.log(Math.min(Math.max(groesse, lo), hi) / lo) / Math.log(hi / lo));
}
/** Höchste Nummer im Ablauf „Schritt für Schritt“ in Link und Speicher (die Anzeige begrenzt auf die Gruppe). */
export const SCHRITT_GRENZE = 25;
/** Höchstzahl der Motive in der Basis. */
export const BASIS_GRENZE = 48;
/** Bereiche des Zooms von Muster (Tafel B) und Tafel A und der Grösse des Objekts (#162). @type {[number, number]} */
export const ZOOM_BEREICH = [0.5, 3];
/** @type {[number, number]} */
export const ZOOM_A_BEREICH = [1, 8];
/** @type {[number, number]} */
export const OBJ_BEREICH = [0.5, 3];
export const STRUKTUR_START = 'dreieck1';
/** @template T @param {T} x @returns {T} */
const kopie = (x) => JSON.parse(JSON.stringify(x));

/** Struktur im Modus „Gitter und Basis“ aus einer Vorgabe (vorgaben.js). @param {string} [id] @returns {StrukturZustand} */
export function strukturStart(id = STRUKTUR_START) {
  const v = /** @type {import('./vorgaben.js').Vorgabe} */ (vorgabe(id) ?? vorgabe(STRUKTUR_START)); // STRUKTUR_START gibt es
  return { vorgabe: v.id, ba: v.gitter.ba, gamma: v.gitter.gamma, basis: kopie(v.basis), elemente: true, zelle: true, ae: false, bindungen: true };
}

/** Gruppe des leeren Entwurfs. */
export const ENTWURF_START = 'p4mm';
/** Entwurf im Modus „Muster entwerfen“: leer, in der Gruppe ENTWURF_START mit dem Startgitter ihres Systems. @param {string} [sym] @returns {EntwurfZustand} */
export function entwurfStart(sym = ENTWURF_START) {
  const gi = GITTER_START[systemVon(sym)];
  return { gruppe: sym, ba: gi.ba, gamma: gi.gamma, basis: [], striche: [], elemente: true, ae: false, bindungen: true };
}

/**
 * Gewicht eines Vertreters im Entwurf für BASIS_GRENZE: die Zähligkeit der allgemeinen Lage der Gruppe, wo der Vertreter
 * auch liegt (GUIDE.md, „Muster entwerfen“, Grenze).
 * @param {string} sym
 */
export const bahnGewicht = (sym) => gruppe(sym).ordnung;

/**
 * Gitter passend zum System einer Gruppe: mit den exakten Werten des Systems, oder null, wenn es
 * nicht passt. „Passt“ heisst innerhalb der Genauigkeit des Links (b/a auf 0,0005, γ auf 0,005°).
 * @param {number} ba @param {number} gamma @param {string} symbol
 * @returns {Gitter | null}
 */
export function gitterZurGruppe(ba, gamma, symbol) {
  const sys = systemVon(symbol);
  /** @type {(x: number, y: number, t: number) => boolean} */
  const nah = (x, y, t) => Math.abs(x - y) <= t;
  if (sys === 'schiefwinklig') return { ba, gamma: grad(gamma) };
  if (!nah(gamma, sys === 'hexagonal' ? 120 : 90, 0.005)) return null;
  if (sys === 'rechteckig') return { ba, gamma: grad(90) };
  if (!nah(ba, 1, 0.0005)) return null;
  return { ba: 1, gamma: grad(sys === 'hexagonal' ? 120 : 90) };
}
/** Gleicht die Struktur (Gitter und Basis) noch ihrer Vorgabe? @param {StrukturZustand} st */
export function wieVorgabe(st) {
  const v = vorgabe(st.vorgabe);
  if (!v || Math.abs(v.gitter.ba - st.ba) > 1e-9 || Math.abs(v.gitter.gamma - st.gamma) > 1e-9 || v.basis.length !== st.basis.length) return false;
  return v.basis.every((e, i) => {
    const f = st.basis[i];
    return e.motiv === f.motiv && (e.farbe ?? 0) === (f.farbe ?? 0) && Math.abs(e.p[0] - f.p[0]) < 1e-9 && Math.abs(e.p[1] - f.p[1]) < 1e-9
      && Boolean(e.spiegel) === Boolean(f.spiegel) && Boolean(e.fuge) === Boolean(f.fuge)
      && Math.abs((e.winkel ?? 0) - (f.winkel ?? 0)) < 1e-9 && Math.abs((e.groesse ?? MOTIVE[e.motiv].groesse) - (f.groesse ?? MOTIVE[f.motiv].groesse)) < 1e-9;
  });
}

/**
 * Gesehene Erste Schritte aus dem gespeicherten Wert von `ebenen-intro`: Modi, durch Komma getrennt.
 * @param {string | null | undefined} wert
 * @returns {Set<string>}
 */
export const introGesehen = (wert) => new Set(String(wert ?? '').split(',').filter(Boolean));

/** Startzustand. @returns {Zustand} */
export function startzustand() {
  return {
    modus: 'eg',
    gruppe: 'p2mg',
    punkt: [0.12, 0.31], // Objekt in allgemeiner Lage, Bruchkoordinaten
    elemente: true, // Symmetrieelemente in Tafel A
    objekt: true, // Objekt mit allen Bildern
    ae: false, // asymmetrische Einheit
    zellen: 1, // 1 oder 2 (2 × 2 Zellen) in Tafel A
    form: 'fahne', // eine der FORMEN: Fähnchen oder Kreis mit Komma (ITA)
    tapete: false, // Muster (Tafel B) als Tapete: ohne Zelle und Elemente, einfarbig
    zoomB: 1, // Vergrösserung des Musters (Tafel B): kleinerer Ausschnitt, alles grösser (ZOOM_BEREICH)
    objGroesse: 1, // Grösse des Objekts (Fähnchen, Komma) in beiden Tafeln (OBJ_BEREICH)
    farben: true, // nach Blickrichtung färben
    einrasten: true,
    zoomA: 1, // Zoom von Tafel A in allen Modi (ZOOM_A_BEREICH, zoomAusschnitt in zeichnung.js; vorher die Lupe)
    ausschnitt: { eg: null, struktur: null, entwurf: null }, // Mitte des Ausschnitts von Tafel A je Modus, nur im Speicher
    orbit: false, // Bilder rund um die Zelle (wie in ITA), Rand ORBIT_RAND in zeichnung.js
    musterElemente: false, // Symmetrieelemente in Tafel B
    herkunft: false, // „Herkunft der Elemente“: ein gewähltes Element zeigt, woher es kommt
    erkl: null, // gewähltes Element (Schlüssel aus herkunft.js, z. B. „m;1/4,0;0,1“)
    aufbau: 0, // Aufbau aus Erzeugenden: 0 aus, sonst Schritt 1, 2, …
    aeFuell: false, // asymmetrische Einheit gefüllt und vervielfältigt
    schritt: 0, // Schritt für Schritt: 0 aus, sonst Operation 1 … N der ITA-Liste, N + 1 Gittertranslationen
    aeTeile: [], // angetippte Bedingungen der asymmetrischen Einheit (Nummern ab 0, aufsteigend)
    gitter: JSON.parse(JSON.stringify(GITTER_START)),
    struktur: strukturStart(), // Modus „Gitter und Basis“
    entwurf: entwurfStart(), // Modus „Muster entwerfen“
  };
}

const SYMBOLE = new Set(EBENENGRUPPEN.map((g) => g.symbol));
/** @param {boolean} v */
const B = (v) => (v ? '1' : '0');
/** @param {string | null} s */
const an = (s) => s === '1' || s === 'ja' || s === 'true';
/**
 * Zahl aus der Adresse („0.25“ oder Bruch „1/3“); fehlend, leer oder ausserhalb [lo, hi]: null. Für
 * Auswahlen (schritt, aufbau, Farbe) und Schutzgrenzen (Koordinaten); Regler: zahlBegrenzt.
 * @param {string | null | undefined} s @param {number} lo @param {number} hi
 * @returns {number | null}
 */
function zahl(s, lo, hi) {
  if (s === null || s === undefined || String(s).trim() === '') return null;
  const m = String(s).trim().match(/^(-?\d+)\/(\d+)$/);
  const v = m ? Number(m[1]) / Number(m[2]) : Number(s);
  return Number.isFinite(v) && v >= lo && v <= hi ? v : null;
}
/**
 * Zahl aus der Adresse wie zahl(), aber ausserhalb [lo, hi] auf den nächsten gültigen Wert gesetzt (Leitfaden
 * Abschn. 5.2); fehlend, leer oder keine Zahl: null. Für Werte auf einer stetigen Skala (Regler).
 * @param {string | null | undefined} s @param {number} lo @param {number} hi
 * @returns {number | null}
 */
function zahlBegrenzt(s, lo, hi) {
  const v = zahl(s, -Infinity, Infinity);
  return v === null ? null : Math.min(hi, Math.max(lo, v));
}
/** @param {number} v @param {number} [n] */
const kurz = (v, n = 4) => String(Number(v.toFixed(n)));
/**
 * Koordinate für die Adresse: exakt als Bruch, wenn sie einer mit kleinem Nenner ist (spezielle
 * Lagen wie 1/3 bleiben so beim Neuladen speziell), sonst mit sechs Stellen.
 * @param {number} v
 */
export function koordText(v) {
  for (let n = 1; n <= 12; n++) {
    const z = Math.round(v * n);
    if (Math.abs(v - z / n) < 1e-9) return n === 1 ? String(z) : `${z}/${n}`;
  }
  return kurz(v, 6);
}
/** System einer Ebenengruppe (id ist eines der 17 Symbole). @param {string} id */
const systemVon = (id) => /** @type {import('./ebenengruppen.js').Ebenengruppe} */ (EBENENGRUPPEN.find((g) => g.symbol === id)).system;

/** Schlüssel eines erklärten Elements (herkunft.js), z. B. „4;1/2,1/2“ oder „m;1/4,0;0,1“. */
export const ERKL_MUSTER = /^([2346];-?[\d/]+,-?[\d/]+|[mg];-?[\d/]+,-?[\d/]+;-?\d+,-?\d+)$/;

/** Grenze für Koordinaten des Objekts und gezeichneter Striche (wie in der Link-Adresse). */
const KOORD_GRENZE = 1e6;
/** @param {unknown} p */
const imFeld = (p) => zahlenpaar(p) && /** @type {number[]} */ (p).every((v) => Math.abs(v) <= KOORD_GRENZE);

/**
 * Die eine Prüfung für Link und Speicher (Leitfaden Abschn. 5.2, crystallography-common#63): alle Felder
 * mit ihren Abhängigkeiten. Zahlen auf einer stetigen Skala (Regler) ausserhalb ihres Bereichs werden auf den
 * nächsten gültigen Wert gesetzt; alles andere Ungültige wird zum Startwert, auch ganzzahlige Auswahlen
 * (schritt, aufbau) und Koordinaten jenseits der Schutzgrenze. ausSpeicher ruft sie für den
 * Speicher des Browsers, hashAnwenden nach dem Lesen der Link-Adresse. Ändert z und gibt es zurück.
 * @param {Zustand} z
 */
export function zustandPruefen(z) {
  const s = startzustand();
  if (!SYMBOLE.has(z.gruppe)) z.gruppe = s.gruppe;
  if (z.modus !== 'eg' && z.modus !== 'struktur' && z.modus !== 'entwurf') z.modus = s.modus;
  if (!imFeld(z.punkt)) z.punkt = s.punkt;
  for (const [, f] of SCHALTER) if (typeof z[f] !== 'boolean') z[f] = s[f];
  if (typeof z.herkunft !== 'boolean') z.herkunft = s.herkunft;
  if (!FORMEN.includes(z.form)) z.form = s.form;
  if (z.zellen !== 2) z.zellen = s.zellen;
  if (!(typeof z.erkl === 'string' && ERKL_MUSTER.test(z.erkl))) z.erkl = null;
  if (!Number.isInteger(z.aufbau) || z.aufbau < 0 || z.aufbau > 20) z.aufbau = s.aufbau;
  if (!Number.isInteger(z.schritt) || z.schritt < 0 || z.schritt > SCHRITT_GRENZE) z.schritt = s.schritt;
  // Ein gewähltes Element gibt es nur in „Herkunft der Elemente“ (Startwert, nicht umgedeutet)
  if (!z.herkunft) z.erkl = null;
  // „Schritt für Schritt“, Aufbau und „Herkunft der Elemente“ schliessen sich aus (eine Erklärung, Auswahl über Tafel A,
  // #162): zu zweit oder dritt ungültig, alle zum Startwert (Leitfaden Abschn. 5.2)
  if (Number(z.schritt > 0) + Number(z.aufbau > 0) + Number(z.herkunft) > 1) {
    z.schritt = s.schritt; z.aufbau = s.aufbau; z.herkunft = s.herkunft; z.erkl = s.erkl;
  }
  z.zoomB = begrenzt(z.zoomB, ZOOM_BEREICH) ?? s.zoomB;
  z.zoomA = begrenzt(z.zoomA, ZOOM_A_BEREICH) ?? s.zoomA;
  const aus = /** @type {Record<string, unknown>} */ (z.ausschnitt && typeof z.ausschnitt === 'object' ? z.ausschnitt : {});
  z.ausschnitt = { eg: null, struktur: null, entwurf: null };
  for (const m of /** @type {('eg' | 'struktur' | 'entwurf')[]} */ (['eg', 'struktur', 'entwurf'])) {
    const p = aus[m];
    if (imFeld(p)) z.ausschnitt[m] = /** @type {Vec2} */ (p);
  }
  z.objGroesse = begrenzt(z.objGroesse, OBJ_BEREICH) ?? s.objGroesse;
  // Bedingungen der asymmetrischen Einheit: Nummern der Gruppe, ohne Doppelte, aufsteigend
  const zahlTeile = /** @type {import('./ebenengruppen.js').Ebenengruppe} */ (EBENENGRUPPEN.find((d) => d.symbol === z.gruppe)).ae.text.split(';').length;
  z.aeTeile = Array.isArray(z.aeTeile) ? [...new Set(z.aeTeile.filter((i) => Number.isInteger(i) && i >= 0 && i < zahlTeile))].sort((x, y) => x - y) : [];
  z.gitter = gitterPruefen(z.gitter);
  z.struktur = pruefeStruktur(z.struktur) ?? strukturStart();
  z.entwurf = pruefeEntwurf(z.entwurf) ?? entwurfStart();
  return z;
}

/**
 * Gitter je System wie in der Link-Adresse: Die freien Parameter des Systems (FREI) in GITTER_BEREICH,
 * die übrigen auf den Startwert des Systems (Abhängigkeiten zwischen den Feldern, z. B. γ = 90° im
 * rechteckigen System). Werte ausserhalb des Bereichs: nächster gültiger Wert; keine Zahl oder fehlend:
 * Startwert (#96, Leitfaden Abschn. 5.2).
 * @param {unknown} g @returns {Record<System, Gitter>}
 */
export function gitterPruefen(g) {
  const roh = istObjekt(g) ? g : {};
  const aus = /** @type {Record<System, Gitter>} */ (kopie(GITTER_START));
  for (const sys of /** @type {System[]} */ (Object.keys(GITTER_START))) {
    const e = roh[sys];
    if (!istObjekt(e)) continue;
    const ba = begrenzt(e.ba, GITTER_BEREICH.ba); const gamma = begrenzt(e.gamma, GITTER_BEREICH.gamma);
    if (FREI[sys].includes('ba') && ba !== null) aus[sys].ba = ba;
    if (FREI[sys].includes('gamma') && gamma !== null) aus[sys].gamma = grad(gamma);
  }
  return aus;
}

/**
 * Zustand aus dem Speicher des Browsers (JSON.parse von { v: 3, z }), geprüft mit zustandPruefen wie die
 * Link-Adresse. Ohne gültigen Stand der Startzustand. Gegenstück: speicherStand.
 * @param {unknown} gespeichert @returns {Zustand}
 */
export function ausSpeicher(gespeichert) {
  const z = startzustand();
  if (!istObjekt(gespeichert) || gespeichert.v !== SPEICHER_VERSION || !istObjekt(gespeichert.z)) return z;
  // nur die Felder des Zustands (keine fremden Schlüssel, kein __proto__)
  const g = gespeichert.z;
  const ziel = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (z));
  for (const k of Object.keys(z)) if (Object.hasOwn(g, k)) ziel[k] = g[k];
  return zustandPruefen(z);
}

/**
 * Version des Speicherformats (Leitfaden Abschn. 8): steigt, wenn sich das Format ändert; ein Stand mit anderer
 * Version wird verworfen (Startzustand). 2: Feld `warum` heisst `herkunft`, `brechen` und `frei` entfallen
 * (v1.x hatte 1; Entscheidung dazu in docs/entscheidungen-bis-2026-12.md). 3: neuer Modus „Muster entwerfen“ (Feld `entwurf`), die
 * Struktur hat kein `festeGruppe` mehr („Symmetrie festhalten“ zog in den neuen Modus). 4: Zoom statt Lupe in Tafel A
 * (`zoomA`, `ausschnitt` statt `lupe`; #162).
 */
export const SPEICHER_VERSION = 4;

/** Stand für den Speicher des Browsers (Gegenstück zu ausSpeicher). @param {Zustand} z */
export const speicherStand = (z) => ({ v: SPEICHER_VERSION, z });

/** Schalter in der Adresse: Schlüssel → Feld im Zustand. */
/** @type {[string, Schalterfeld][]} */
const SCHALTER = [['el', 'elemente'], ['obj', 'objekt'], ['ae', 'ae'], ['farb', 'farben'], ['rast', 'einrasten'], ['mel', 'musterElemente'], ['orbit', 'orbit'], ['fuell', 'aeFuell'], ['tap', 'tapete']];
/**
 * „Darstellung“ und Einrasten gelten in allen Modi (Konzept „Muster entwerfen“, Schritt 3): dieselben Felder des
 * Zustands und dieselben Schlüssel im Link; die übrigen Schalter von SCHALTER gehören nur zu „Ebenengruppen“.
 * @type {[string, Schalterfeld][]}
 */
const GEMEINSAME_SCHALTER = SCHALTER.filter(([k]) => ['farb', 'mel', 'tap', 'fuell', 'rast'].includes(k));

/**
 * Zoom beider Tafeln im Link, in allen Modi gleich (#162): `zoomA` (Tafel A), `zoomB` (Muster; vorher `zoom`, mit neuem
 * Namen, weil Tafel A jetzt auch einen Zoom hat). Die Mitte des Ausschnitts von Tafel A steht nur im Speicher.
 * @param {Zustand} z @param {URLSearchParams} q
 */
function zoomHash(z, q) {
  const s = startzustand();
  if (z.zoomA !== s.zoomA) q.set('zoomA', kurz(z.zoomA, 3));
  if (z.zoomB !== s.zoomB) q.set('zoomB', kurz(z.zoomB, 3));
}
/**
 * Zoom aus dem Link (Gegenstück zu zoomHash). Die Mitte des Ausschnitts bleibt die gespeicherte: Die App kann das
 * Öffnen eines Links nicht vom Neuladen unterscheiden, und beim Neuladen soll der Ausschnitt bleiben; zoomAusschnitt
 * hält sie in der ganzen Ansicht.
 * @param {Zustand} z @param {URLSearchParams} q
 */
function zoomLesen(z, q) {
  const s = startzustand();
  z.zoomA = zahlBegrenzt(q.get('zoomA'), ...ZOOM_A_BEREICH) ?? s.zoomA;
  z.zoomB = zahlBegrenzt(q.get('zoomB'), ...ZOOM_BEREICH) ?? s.zoomB;
}

/**
 * Basis als Text: Motive durch „;“ getrennt, je motiv,farbe,x,y,winkel[,grösse][,m][,f]; „m“: gespiegelt (nur bei
 * chiralen Motiven, sonst ohne Wirkung und weggelassen), „f“: mit Fuge (nur beim Ziegel).
 * @param {Basiseintrag[]} basis
 */
export function basisText(basis) {
  return basis.map((e) => {
    const teile = [e.motiv, String(e.farbe ?? 0), koordText(e.p[0]), koordText(e.p[1]), kurz(e.winkel ?? 0, 3)];
    if (e.groesse !== undefined && Math.abs(e.groesse - MOTIVE[e.motiv].groesse) > 1e-9) teile.push(kurz(e.groesse, 4));
    if (e.spiegel && chiral(e.motiv)) teile.push('m');
    if (e.fuge && hatFuge(e.motiv)) teile.push('f');
    return teile.join(',');
  }).join(';');
}
/** Umkehrung von basisText; ungültige Einträge fallen weg. @param {string} text */
export function liesBasis(text) {
  /** @type {Basiseintrag[]} */
  const out = [];
  for (const teil of String(text).split(';')) {
    const felder = teil.split(',');
    // letzte Felder „m“ (gespiegelt) und „f“ (mit Fuge); ohne sie nicht gespiegelt und ohne Fuge
    let gespiegelt = false; let fuge = false;
    while (felder.length > 5 && (felder[felder.length - 1] === 'm' || felder[felder.length - 1] === 'f')) {
      if (felder.pop() === 'm') gespiegelt = true; else fuge = true;
    }
    const [motiv, farbe, x, y, winkel, groesse] = felder;
    if (!Object.hasOwn(MOTIVE, motiv ?? '')) continue;
    const f = zahl(farbe, 0, 3); const px = zahl(x, -1e3, 1e3); const py = zahl(y, -1e3, 1e3);
    const w = umlauf(zahl(winkel ?? '0', -Infinity, Infinity) ?? 0); const gr = groesse === undefined ? null : zahlBegrenzt(groesse, ...STRUKTUR_BEREICH.groesse);
    if (f === null || !Number.isInteger(f) || px === null || py === null) continue;
    /** @type {Basiseintrag} */
    const e = { motiv, farbe: f, p: [px, py], winkel: grad(w) };
    if (gr !== null) e.groesse = gr;
    if (gespiegelt && chiral(motiv)) e.spiegel = true;
    if (fuge && hatFuge(motiv)) e.fuge = true;
    out.push(e);
    if (out.length >= BASIS_GRENZE) break;
  }
  return out;
}

/** Objekt mit beliebigen Feldern (Eingabe von aussen, Felder noch ungeprüft). @param {unknown} x @returns {x is Record<string, unknown>} */
export const istObjekt = (x) => typeof x === 'object' && x !== null;
/** Endliche Zahl im Bereich. @param {unknown} v @param {[number, number]} bereich @returns {v is number} */
export const imBereich = (v, [lo, hi]) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
/** Endliche Zahl auf den Bereich gesetzt (nächster gültiger Wert, Leitfaden Abschn. 5.2), sonst null. @param {unknown} v @param {[number, number]} bereich */
export const begrenzt = (v, [lo, hi]) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null);
/** Umlaufender Winkel in 0° bis unter 360° (Leitfaden Abschn. 5.2). @param {number} w */
export const umlauf = (w) => { const r = ((w % 360) + 360) % 360; return r >= 360 ? 0 : r; };
/** Paar endlicher Zahlen. @param {unknown} p @returns {p is Vec2} */
export const zahlenpaar = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);

/**
 * Basis aus dem Speicher des Browsers prüfen: gültige Kopien, höchstens BASIS_GRENZE (ein Eintrag zählt mit gewicht).
 * Anders als liesBasis() bleiben die Zahlen unverändert (keine Rundung).
 * @param {unknown[]} liste @param {number} gewicht @returns {Basiseintrag[]}
 */
function pruefeBasis(liste, gewicht) {
  /** @type {Basiseintrag[]} */
  const basis = [];
  for (const e of liste) {
    if ((basis.length + 1) * gewicht > BASIS_GRENZE) break;
    if (!istObjekt(e)) continue;
    const { motiv, p } = e, farbe = e.farbe ?? 0, winkel = e.winkel ?? 0;
    const groesse = e.groesse === undefined ? undefined : begrenzt(e.groesse, STRUKTUR_BEREICH.groesse);
    if (typeof motiv !== 'string' || !Object.hasOwn(MOTIVE, motiv) || !zahlenpaar(p)) continue;
    if (typeof farbe !== 'number' || ![0, 1, 2, 3].includes(farbe) || typeof winkel !== 'number' || !Number.isFinite(winkel)) continue;
    if (groesse === null) continue;
    // gespiegelt nur, wenn ausdrücklich true und das Motiv chiral ist (sonst ohne Wirkung)
    const spiegel = e.spiegel === true && chiral(motiv);
    const fuge = e.fuge === true && hatFuge(motiv);
    basis.push({ motiv, farbe, p: [p[0], p[1]], winkel: grad(umlauf(winkel)), ...(groesse === undefined ? {} : { groesse }), ...(spiegel ? { spiegel: true } : {}), ...(fuge ? { fuge: true } : {}) });
  }
  return basis;
}

/**
 * Struktur aus dem Speicher des Browsers prüfen: gültige Kopie oder null.
 * @param {unknown} st Eingabe aus dem Speicher des Browsers, unbekannten Aufbaus
 * @returns {StrukturZustand | null}
 */
export function pruefeStruktur(st) {
  if (!istObjekt(st) || !Array.isArray(st.basis)) return null;
  // wie im Link (hashLesen): fehlt ba oder γ oder ist keine Zahl, gilt 1 bzw. 90°
  const ba = begrenzt(st.ba, STRUKTUR_BEREICH.ba) ?? 1; const gamma = begrenzt(st.gamma, STRUKTUR_BEREICH.gamma) ?? 90;
  const { vorgabe } = st;
  const anzeige = { elemente: st.elemente !== false, zelle: st.zelle !== false, ae: st.ae === true, bindungen: st.bindungen !== false };
  const vonVorgabe = typeof vorgabe === 'string' && VORGABEN.some((v) => v.id === vorgabe) ? vorgabe : STRUKTUR_START;
  return { vorgabe: vonVorgabe, ba, gamma: grad(gamma), basis: pruefeBasis(st.basis, 1), ...anzeige };
}

/**
 * Striche aus dem Speicher prüfen (nicht im Link): Punktfolgen ab zwei Punkten, alle im Feld, Farbe eine der vier
 * Atomsorten (sonst die erste); höchstens STRICH_GRENZE Punkte, die ältesten Striche fallen zuerst weg.
 * @param {unknown} striche @returns {Strich[]}
 */
export function pruefeStriche(striche) {
  if (!Array.isArray(striche)) return [];
  /** @type {Strich[]} */
  const out = [];
  for (const st of striche) {
    if (!istObjekt(st) || !Array.isArray(st.punkte) || st.punkte.length < 2 || !st.punkte.every(imFeld)) continue;
    const farbe = Number(st.farbe);
    out.push({ punkte: st.punkte.map((p) => /** @type {Vec2} */ ([p[0], p[1]])), farbe: Number.isInteger(farbe) && farbe >= 0 && farbe < 4 ? farbe : 0 });
  }
  let n = out.reduce((s, st) => s + st.punkte.length, 0);
  while (n > STRICH_GRENZE) n -= /** @type {Strich} */ (out.shift()).punkte.length;
  return out;
}

/**
 * Entwurf aus Speicher oder Link prüfen: gültige Kopie oder null. Unbekannte Gruppe: null (der leere Startentwurf;
 * nicht umdeuten, Leitfaden Abschn. 5.2). Ein Gitter, das nicht zum System der Gruppe passt, wird das Startgitter des
 * Systems (gitterZurGruppe: innerhalb der Genauigkeit des Links gilt der exakte Wert des Systems). Die Vertreter
 * zählen mit der Zähligkeit der allgemeinen Lage; überzählige fallen am Ende weg.
 * @param {unknown} en @returns {EntwurfZustand | null}
 */
export function pruefeEntwurf(en) {
  if (!istObjekt(en) || !Array.isArray(en.basis)) return null;
  const sym = en.gruppe;
  if (typeof sym !== 'string' || !SYMBOLE.has(sym)) return null;
  const start = GITTER_START[systemVon(sym)];
  const ba = begrenzt(en.ba, STRUKTUR_BEREICH.ba) ?? start.ba; const gamma = begrenzt(en.gamma, STRUKTUR_BEREICH.gamma) ?? start.gamma;
  const gi = gitterZurGruppe(ba, gamma, sym) ?? start;
  return { gruppe: sym, ba: gi.ba, gamma: grad(gi.gamma), basis: pruefeBasis(en.basis, bahnGewicht(sym)), striche: pruefeStriche(en.striche), elemente: en.elemente !== false, ae: en.ae === true, bindungen: en.bindungen !== false };
}

/** @type {[string, StrukturSchalterfeld][]} */
const STRUKTUR_SCHALTER = [['sel', 'elemente'], ['szelle', 'zelle'], ['sae', 'ae'], ['sbind', 'bindungen']];

/**
 * Link-Adresse im Modus „Gitter und Basis“: immer die Vorgabe (v=…), damit „Zurücksetzen“ nach dem Öffnen des
 * Links zur richtigen Vorgabe führt; weicht die Struktur ab, dazu Gitter und Basis ausgeschrieben.
 * @param {Zustand} z @param {URLSearchParams} q
 */
function strukturHash(z, q) {
  const st = z.struktur; const s0 = strukturStart();
  q.set('v', st.vorgabe);
  if (!wieVorgabe(st)) {
    q.set('ba', kurz(st.ba, 3));
    q.set('gamma', kurz(st.gamma, 2));
    q.set('basis', basisText(st.basis));
  }
  for (const [k, f] of STRUKTUR_SCHALTER) if (st[f] !== s0[f]) q.set(k, B(st[f]));
  const s = startzustand();
  for (const [k, f] of GEMEINSAME_SCHALTER) if (z[f] !== s[f]) q.set(k, B(z[f]));
  zoomHash(z, q);
}

/**
 * Link-Adresse im Modus „Muster entwerfen“: Gruppe (g), Gitter (ba, gamma nur, wo das System sie freigibt und sie vom
 * Startgitter abweichen), Vertreter (basis, wenn es welche gibt), Anzeigen (el, ae, bind) und „Darstellung“.
 * @param {Zustand} z @param {URLSearchParams} q
 */
function entwurfHash(z, q) {
  const en = z.entwurf; const s0 = entwurfStart(); const sys = systemVon(en.gruppe); const start = GITTER_START[sys];
  q.set('g', en.gruppe);
  for (const k of FREI[sys]) if (Math.abs(en[k] - start[k]) > 1e-9) q.set(k, kurz(en[k], k === 'ba' ? 3 : 2));
  if (en.basis.length) q.set('basis', basisText(en.basis));
  if (en.elemente !== s0.elemente) q.set('el', B(en.elemente));
  if (en.ae !== s0.ae) q.set('ae', B(en.ae));
  if (en.bindungen !== s0.bindungen) q.set('bind', B(en.bindungen));
  const s = startzustand();
  for (const [k, f] of GEMEINSAME_SCHALTER) if (z[f] !== s[f]) q.set(k, B(z[f]));
  zoomHash(z, q);
}

/** Link-Adresse (Hash) zum Zustand. @param {Zustand} z */
export function hashVon(z) {
  const s = startzustand();
  const q = new URLSearchParams();
  q.set('m', z.modus);
  if (z.modus === 'struktur' || z.modus === 'entwurf') {
    if (z.modus === 'struktur') strukturHash(z, q); else entwurfHash(z, q);
    return '#' + q.toString().replace(/%2F/g, '/').replace(/%3B/g, ';').replace(/%2C/g, ',');
  }
  q.set('g', z.gruppe);
  q.set('x', koordText(z.punkt[0]));
  q.set('y', koordText(z.punkt[1]));
  for (const [k, f] of SCHALTER) if (z[f] !== s[f]) q.set(k, B(z[f]));
  if (z.zellen !== s.zellen) q.set('zellen', String(z.zellen));
  zoomHash(z, q);
  if (z.objGroesse !== s.objGroesse) q.set('og', kurz(z.objGroesse, 3));
  if (z.form !== s.form) q.set('form', z.form);
  if (z.herkunft) q.set('herkunft', '1');
  if (z.erkl) q.set('erkl', z.erkl);
  if (z.aufbau > 0) q.set('aufbau', String(z.aufbau));
  if (z.schritt > 0) q.set('schritt', String(z.schritt));
  if (z.aeTeile?.length) q.set('aet', z.aeTeile.join(','));
  const sys = systemVon(z.gruppe);
  for (const k of FREI[sys]) {
    const v = z.gitter[sys][k];
    if (Math.abs(v - GITTER_START[sys][k]) > 1e-9) q.set(k, kurz(v, 3));
  }
  // lesbar: Brüche (x=1/3) und Elementschlüssel (erkl=m;1/4,0;0,1)
  return '#' + q.toString().replace(/%2F/g, '/').replace(/%3B/g, ';').replace(/%2C/g, ',');
}

/** Liest die Link-Adresse in z (ohne die gemeinsame Prüfung). @param {Zustand} z @param {string} hash @returns {boolean} */
function hashLesen(z, hash) {
  const q = new URLSearchParams(String(hash).replace(/^#/, ''));
  if (!q.has('m')) return false;
  const s = startzustand();
  // Struktur und Entwurf bleiben beim Öffnen eines Links erhalten (der Link des anderen Modus ändert sie nicht); die
  // Striche des Entwurfs stehen nicht im Link und bleiben auch im Entwurf erhalten (unten)
  // ebenso der Ausschnitt von Tafel A (nicht im Link, zoomLesen)
  Object.assign(z, s, { gitter: JSON.parse(JSON.stringify(z.gitter ?? s.gitter)), struktur: z.struktur ?? s.struktur, entwurf: z.entwurf ?? s.entwurf, ausschnitt: z.ausschnitt ?? s.ausschnitt });
  if (q.get('m') === 'eg') z.modus = 'eg';
  if (q.get('m') === 'struktur') {
    // Modus „Gitter und Basis“: Vorgabe, darauf Gitter und Basis aus dem Link
    z.modus = 'struktur';
    const st = strukturStart(VORGABEN.some((v) => v.id === q.get('v')) ? /** @type {string} */ (q.get('v')) : STRUKTUR_START);
    if (q.has('basis')) {
      st.basis = liesBasis(/** @type {string} */ (q.get('basis')));
      st.ba = zahlBegrenzt(q.get('ba'), ...STRUKTUR_BEREICH.ba) ?? 1;
      st.gamma = grad(zahlBegrenzt(q.get('gamma'), ...STRUKTUR_BEREICH.gamma) ?? 90);
    }
    for (const [k, f] of STRUKTUR_SCHALTER) if (q.has(k)) st[f] = an(q.get(k));
    for (const [k, f] of GEMEINSAME_SCHALTER) if (q.has(k)) z[f] = an(q.get(k));
    z.struktur = st;
    zoomLesen(z, q);
    return true;
  }
  if (q.get('m') === 'entwurf') {
    // Modus „Muster entwerfen“: Gruppe, darauf Gitter und Vertreter aus dem Link; geprüft in pruefeEntwurf (über
    // zustandPruefen): unbekannte Gruppe oder ein Gitter, das nicht zum System passt, ergeben den Startwert
    z.modus = 'entwurf';
    const sym = q.get('g');
    const bekannt = sym !== null && SYMBOLE.has(sym);
    const en = entwurfStart(bekannt ? sym : ENTWURF_START);
    if (bekannt) { // unbekannte oder fehlende Gruppe: der leere Startentwurf, wie im Speicher (nicht umdeuten)
      en.ba = zahlBegrenzt(q.get('ba'), ...STRUKTUR_BEREICH.ba) ?? en.ba;
      en.gamma = grad(zahlBegrenzt(q.get('gamma'), ...STRUKTUR_BEREICH.gamma) ?? en.gamma);
      if (q.has('basis')) en.basis = liesBasis(/** @type {string} */ (q.get('basis'))).slice(0, Math.floor(BASIS_GRENZE / bahnGewicht(en.gruppe)));
      if (q.has('el')) en.elemente = an(q.get('el'));
      if (q.has('ae')) en.ae = an(q.get('ae'));
      if (q.has('bind')) en.bindungen = an(q.get('bind'));
    }
    for (const [k, f] of GEMEINSAME_SCHALTER) if (q.has(k)) z[f] = an(q.get(k));
    en.striche = pruefeStriche(z.entwurf?.striche);
    z.entwurf = en;
    zoomLesen(z, q);
    return true;
  }
  const g = q.get('g');
  if (g !== null && SYMBOLE.has(g)) z.gruppe = g;
  // Koordinaten einzeln: eine fehlende behält ihren Startwert
  const x = zahl(q.get('x'), -1e6, 1e6); const y = zahl(q.get('y'), -1e6, 1e6);
  z.punkt = [x ?? s.punkt[0], y ?? s.punkt[1]];
  for (const [k, f] of SCHALTER) if (q.has(k)) z[f] = an(q.get(k));
  if (q.get('zellen') === '2') z.zellen = 2;
  zoomLesen(z, q);
  z.objGroesse = zahlBegrenzt(q.get('og'), ...OBJ_BEREICH) ?? s.objGroesse;
  const form = q.get('form');
  if (form !== null && FORMEN.includes(form)) z.form = form;
  if (q.has('herkunft')) z.herkunft = an(q.get('herkunft'));
  const erkl = q.get('erkl');
  if (erkl && ERKL_MUSTER.test(erkl)) z.erkl = erkl;
  const aufbau = zahl(q.get('aufbau'), 0, 20);
  if (aufbau !== null && Number.isInteger(aufbau)) z.aufbau = aufbau;
  const schritt = zahl(q.get('schritt'), 0, SCHRITT_GRENZE);
  if (schritt !== null && Number.isInteger(schritt)) z.schritt = schritt;
  // Bedingungen der asymmetrischen Einheit: höchstens so viele, wie die Gruppe hat
  const aet = q.get('aet');
  if (aet && /^\d(,\d)*$/.test(aet)) {
    const zahlTeile = /** @type {import('./ebenengruppen.js').Ebenengruppe} */ (EBENENGRUPPEN.find((d) => d.symbol === z.gruppe)).ae.text.split(';').length;
    z.aeTeile = [...new Set(aet.split(',').map(Number))].filter((i) => i < zahlTeile).sort((a, b) => a - b);
  }
  const sys = systemVon(z.gruppe);
  z.gitter[sys] = { ...GITTER_START[sys] };
  for (const k of FREI[sys]) {
    const v = zahlBegrenzt(q.get(k), ...GITTER_BEREICH[k]);
    if (v !== null) z.gitter[sys][k] = grad(v); // ba oder gamma; grad() kennzeichnet nur
  }
  return true;
}

/**
 * Link-Adresse auf einen Zustand anwenden. Unbekannte oder ungültige Werte werden ignoriert
 * (der Startwert bleibt). Gibt false zurück, wenn der Hash keinen Modus enthält.
 * @param {Zustand} z
 * @param {string} hash
 */
export function hashAnwenden(z, hash) {
  if (!hashLesen(z, hash)) return false;
  zustandPruefen(z); // dieselbe Prüfung wie für den Speicher, auch für Abhängigkeiten zwischen Feldern
  return true;
}
