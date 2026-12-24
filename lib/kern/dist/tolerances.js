// The constants of the module `tolerances` of the crate and `EPSILON` (`crates/MAPPING.md`,
// "Tolerances", decision 13): read from the crate once, when the entry of the package has
// initialised the native module (`initialise`), into the frozen namespace `tolerances` and the
// constant `EPSILON`. A tolerance is a number, its kind given by the parameter that takes it.
import * as native from '../pkg/symcrys_wasm.js';
import { call } from './errors.js';
/**
 * The default of every tolerance, 10⁻⁵: operations written to 6 decimals form a group within it in
 * any orientation.
 *
 * @example
 * ```ts
 * import { EPSILON } from 'symcrys';
 *
 * EPSILON; // => 1e-5
 * ```
 */
// Assigned once, by `initialise`, before the import of the package resolves.
export let EPSILON;
/**
 * The numeric bounds behind the results and errors of the package.
 *
 * Numbers in floating point are compared within the `tolerance` that is passed to a call, or within
 * {@link EPSILON}, 10⁻⁵, where none is passed. The bounds here are fixed: which decimals are read
 * as fractions, when a cell is degenerate, when a group made of Cartesian matrices is exact, how
 * large a group or a list can be, and, as `<KIND>_TOLERANCE_BOUND`, the bound that a tolerance of
 * each kind must lie below; the conventions state their reasons. Frozen.
 *
 * Guide: {@link https://manganite.github.io/symcrys/numbers.html#tolerances | Tolerances}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#tolerances | Tolerances}, {@link https://manganite.github.io/symcrys/conventions.html#bounds | Bounds}, {@link https://manganite.github.io/symcrys/conventions.html#fractions-written-to-rounding | Fractions written to rounding}, {@link https://manganite.github.io/symcrys/conventions.html#translations-written-as-decimals | Translations written as decimals}.
 *
 * @example
 * ```ts
 * import { tolerances } from 'symcrys';
 *
 * tolerances.CRYSTAL_CLASS_ORDER; // => 48
 * Object.isFrozen(tolerances); // => true
 * ```
 */
export const tolerances = {};
/** Reads the constants of the crate once the native module is initialised; called by the entries
 * of the package, once or more. */
export function initialise() {
    if (Object.isFrozen(tolerances))
        return;
    const { EPSILON: epsilon, ...bounds } = call(() => native.tolerance_constants());
    EPSILON = epsilon;
    Object.assign(tolerances, bounds);
    Object.freeze(tolerances);
}
