// Asymmetrische Einheit aus ihren Bedingungen (z. B. „0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1/2; x ≤ y“, aus symcrys): der Bereich in der
// Zelle, in dem eine Bedingung oder mehrere zusammen erfüllt sind. Ohne DOM, damit es sich testen lässt.

/** @import { Vec2 } from '../lib/common/js/typen.js' */
/** Halbebene [cx, cy, c0]: cx·x + cy·y + c0 (≥ 0). @typedef {[number, number, number]} Linear */

/**
 * Bedingung der asymmetrischen Einheit (kernBedingungen in js/kern.js): ihr Text und die Halbebenen, die zusammen gelten
 * („0 ≤ x ≤ 1/2“ und „y ≤ min(1 - x, 2x)“ haben je zwei).
 * @typedef {{ text: string, halbebenen: Linear[] }} Bedingung
 */

/** Polygon (Bruchkoordinaten) auf die Halbebene h beschneiden (Sutherland-Hodgman). @param {readonly Vec2[]} poly @param {Linear} h */
function beschneiden(poly, h) {
  /** @param {Vec2} p */
  const wert = (p) => h[0] * p[0] + h[1] * p[1] + h[2];
  /** @type {Vec2[]} */
  const aus = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]; const q = poly[(i + 1) % poly.length];
    const a = wert(p); const b = wert(q);
    if (a >= -1e-12) aus.push(p);
    if ((a >= -1e-12) !== (b >= -1e-12)) {
      const u = a / (a - b);
      aus.push([p[0] + u * (q[0] - p[0]), p[1] + u * (q[1] - p[1])]);
    }
  }
  return aus;
}

/**
 * Bereich, in dem alle Halbebenen erfüllt sind, innerhalb des Rechtecks [x0, x1] × [y0, y1].
 * @param {readonly Linear[]} halbebenen
 * @param {[number, number, number, number]} [rechteck] x0, y0, x1, y1
 */
export function bereich(halbebenen, [x0, y0, x1, y1] = [0, 0, 1, 1]) {
  /** @type {Vec2[]} */
  let poly = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  for (const h of halbebenen) { poly = beschneiden(poly, h); if (!poly.length) break; }
  return poly;
}

/** Fläche eines Polygons in Bruchkoordinaten (Anteil an der Zellfläche). @param {readonly Vec2[]} poly */
export function flaeche(poly) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]; const q = poly[(i + 1) % poly.length];
    s += p[0] * q[1] - q[0] * p[1];
  }
  return Math.abs(s) / 2;
}
