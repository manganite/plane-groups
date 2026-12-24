// The errors of the package (`crates/MAPPING.md`, rule X): a value of the wrong type is a
// `TypeError`, one of the wrong shape, length, dimension or range a `RangeError`, and a value that
// the crate refuses, or an integer beyond the numbers of JavaScript, a `SymcrysError` of the
// crate's variant. The native module throws each as a `Refusal`, which `call` throws as its error.
import * as native from '../pkg/symcrys_wasm.js';
import { rationalOf } from './rational.js';
import { frozen } from './values.js';
/** The function of {@link GroupDefect}. */
export const GroupDefect = Object.freeze({
    format: (defect) => call(() => native.group_defect_format(defect)),
});
/** The function of {@link ToleranceDefect}. */
export const ToleranceDefect = Object.freeze({
    format: (defect) => call(() => native.tolerance_defect_format(defect)),
});
/** The function of {@link ConventionalDefect}. */
export const ConventionalDefect = Object.freeze({
    format: (defect) => call(() => native.conventional_defect_format(defect)),
});
/** The class of the errors, made by the package only. */
const SymcrysErrorClass = class SymcrysError extends RangeError {
    constructor(kind, data, message) {
        super(message);
        // Read-only at run time as in the declarations: enumerable, neither writable nor configurable.
        Object.defineProperty(this, 'kind', { value: kind, enumerable: true });
        Object.defineProperty(this, 'data', { value: data, enumerable: true });
    }
};
Object.defineProperty(SymcrysErrorClass.prototype, 'name', {
    value: 'SymcrysError',
    writable: true,
    configurable: true,
});
// The class holds `kind` and `data` of every kind; the declaration ties each `data` to its `kind`,
// as the constructor, called with what the crate writes, does.
/**
 * The class of the errors, for `instanceof`, after which a caught value is a {@link SymcrysError}
 * told apart by `kind`. Only the package makes its instances.
 *
 * Guide: {@link https://manganite.github.io/symcrys/numbers.html#errors | Errors}.
 *
 * @example
 * ```ts
 * import { Rational, SymcrysError } from 'symcrys';
 *
 * let caught: unknown;
 * try {
 *   Rational.from(2 ** 53);
 * } catch (e) {
 *   caught = e;
 * }
 * caught instanceof SymcrysError && caught.kind; // => 'Overflow'
 * ```
 */
export const SymcrysError = SymcrysErrorClass;
/** The error of a refusal of the native module; any other thrown value as it is. */
function errorOf(thrown) {
    if (typeof thrown !== 'object' || thrown === null || !('error' in thrown))
        return thrown;
    const refusal = thrown;
    switch (refusal.error) {
        case 'Error':
            return new Error(refusal.message);
        case 'TypeError':
            return new TypeError(refusal.message);
        case 'RangeError':
            return new RangeError(refusal.message);
        case 'SymcrysError': {
            const kind = refusal.kind;
            const data = kind === 'NotInteger'
                ? { ...refusal.data, entry: rationalOf(refusal.data['entry']) }
                : refusal.data;
            const fields = frozen(data);
            return new SymcrysErrorClass(kind, fields, refusal.message);
        }
        default:
            return thrown;
    }
}
/**
 * The result of a call of the native module, whose refusals are thrown as the errors of the
 * language.
 */
export function call(f) {
    try {
        return f();
    }
    catch (thrown) {
        throw errorOf(thrown);
    }
}
/** The prefix of a message that names its operation, `Class.method: `. */
const NAMED = /^([A-Z]\w*(?:\.\w+)?): /;
/** The errors whose message says already in which part of the input they lie, so that the part
 * that holds this one is written after it. */
const located = new WeakSet();
/** The error with `operation` as the name of its operation: the operation of a `SymcrysError`
 * and the prefix of its message, or the prefix of the message of a refusal of the boundary; and,
 * after the text, `part`, where the reading was of a part of the input: `; in direction of entry 1
 * of directions`. Any other value as it is. */
function renamed(thrown, operation, part) {
    if (!(thrown instanceof TypeError || thrown instanceof RangeError))
        return thrown;
    const isLocated = located.has(thrown);
    const where = part === undefined ? '' : `${isLocated ? ' of ' : '; in '}${part}`;
    const { message } = thrown;
    let error;
    if (thrown instanceof SymcrysErrorClass) {
        const { data } = thrown;
        const inner = `${data.operation}: `;
        const named = message.startsWith(inner) ? `${operation}: ${message.slice(inner.length)}` : message;
        const fields = Object.freeze({ ...data, operation });
        error = new SymcrysErrorClass(thrown.kind, fields, `${named}${where}`);
    }
    else {
        const prefix = NAMED.exec(message);
        if (prefix === null)
            return thrown;
        const named = `${operation}: ${message.slice(prefix[0].length)}${where}`;
        error = thrown instanceof TypeError ? new TypeError(named) : new RangeError(named);
    }
    if (isLocated || part !== undefined)
        located.add(error);
    return error;
}
// GUIDE.md §5, "Errors"; `crates/MAPPING.md`, decision 22.
/**
 * The result of `f`, a reading that calls other readers of the package (the `fromJSON` of a value
 * that holds values of the package), whose errors name `operation`, the reader the caller called;
 * where `f` reads the part `part` of the input, a field of a JSON form or an entry of a list in
 * one, they say after their text that they lie in it.
 */
export function within(operation, f, part) {
    try {
        return f();
    }
    catch (thrown) {
        throw renamed(thrown, operation, part);
    }
}
