// The checks of the layer in TypeScript (`crates/MAPPING.md`, decision 20): that an argument that
// is to be an object of the package is one, and the kind of an argument that a method takes in
// several kinds (rule S, decision 8: exact where every entry is a `Rational`, floating point
// otherwise, a mix refused); the arrays of numbers a caller passes are checked as `Input` of
// `flat.ts` writes them, and the native module checks the single numbers and texts. And the
// arrays of numbers that the values of the package hold, frozen; the results of the native module
// are read by `flat.ts`.
import * as native from '../pkg/symcrys_wasm.js';
import { call, within } from './errors.js';
import { Rational } from './rational.js';
import { describe, typed } from './values.js';
/**
 * The entries of the array `value` of a caller, read by index: a hole, an index at which the caller
 * wrote no entry, is `undefined`, and is refused wherever that entry is checked, as `undefined`
 * is. The iterating methods of arrays (`map`, `every`, `some`, `forEach`) skip holes, so that the
 * layer checks every list of a caller through here or by index (`Input` of `flat.ts`).
 */
export function entriesOf(value) {
    return Array.from({ length: value.length }, (_, i) => value[i]);
}
/** Whether an array holds an entry that `test` holds of, at some depth. */
function holds(value, test) {
    return entriesOf(value).some((x) => test(x) || (Array.isArray(x) && holds(x, test)));
}
/**
 * The kind of the array `name` of `operation` where the crate takes exact or floating-point
 * entries: `exact` where it holds a `Rational` and no number, `float` where it holds no
 * `Rational`, for `Input` of `flat.ts` to check its entries as it writes them, an entry of
 * another type or a hole refused there; a `TypeError` for a mix of `Rational`s and numbers.
 */
export function exactness(value, name, operation) {
    if (!Array.isArray(value) || !holds(value, (x) => x instanceof Rational))
        return 'float';
    if (!holds(value, (x) => typeof x === 'number'))
        return 'exact';
    throw new TypeError(`${operation}: ${name} is exact where every entry is a Rational and in floating point where ` +
        'every entry is a number, not a mix of both');
}
/** The object of the fields, `name`, of which a constructor of `operation` makes a value: a
 * `TypeError` for a value that is no object; its fields are checked where they are read. */
export function fields(value, name, operation) {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        throw new TypeError(`${operation}: ${name} must be an object, not ${describe(value)}`);
    }
    return value;
}
/** The options object of `operation`, whose options are `names`: a `TypeError` for a value that
 * is no plain object (an array, a `Map`, an instance of a class, an object whose options would be
 * inherited through its prototype) and for an option of another name, which `operation` does not
 * take. Every function of the package with options reads them here, the query of `settingWith`
 * included. */
export function options(value, operation, names) {
    if (value === undefined)
        return {};
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        throw new TypeError(`${operation}: the options must be an object, not ${describe(value)}`);
    }
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
        const what = describe(value);
        throw new TypeError(`${operation}: the options must be a plain object of their own properties, not ` +
            (what === 'an object' ? 'an object with a prototype of its own' : what));
    }
    for (const name of Object.keys(value)) {
        if (!names.includes(name)) {
            throw new TypeError(`${operation}: the options have no option ${name}: the options are ${names.join(', ')}`);
        }
    }
    return value;
}
/** A row of numbers, frozen. */
export function numbers(values) {
    return Object.freeze([...values]);
}
/** The rows of numbers, frozen. */
export function rows(values) {
    return Object.freeze(values.map(numbers));
}
/** What a count or an index is below where it is below `least`, in the one text of every count
 * and index, the native module's included (`src/boundary.rs`): below 0 every count and index, below
 * 1 every number counted from 1 (a multiplicity, a position of a symbol). */
const BELOW = { 0: 'every count and index', 1: 'every number counted from 1' };
// The readers of the JSON forms (`crates/MAPPING.md`, decision 22). A refusal names a field as the
// JSON form writes it (`linear`), an entry of a list as `entry 1 of operations` and a row of a
// matrix as `row 0 of basis`; an error of a value read by its own reader says after its text in
// which field or entry the value stands (`; in entry 1 of operations`).
/** The part `name` of a JSON form that `operation` reads, a value that `read` reads by a reader of
 * its own, whose errors name `operation` and, after their text, the part. Every value of the
 * package in a JSON form is read here. */
export function jsonPart(value, name, operation, read) {
    return within(operation, () => read(value), name);
}
/** The part `name` of a JSON form that `operation` reads, a value whose own JSON form is a text (a
 * key, a setting), that `read` reads: a `TypeError` for a value that is no string, named as every
 * field is; the errors of `read` as those of {@link jsonPart}. */
export function jsonText(value, name, operation, read) {
    const text = typed(value, 'string', name, operation);
    return within(operation, () => read(text), name);
}
/** The optional field `value` of a JSON form, read by `read`: none where it is absent. */
export function jsonOptional(value, read) {
    return value === undefined ? undefined : read(value);
}
/** The list `name` of a JSON form that `operation` reads, frozen, each entry read by `entry` with
 * its name, `<of> i of name`: a `TypeError` for a value that is no array. Every list of a JSON
 * form that the layer reads is read here. */
export function jsonList(value, name, operation, entry, of = 'entry') {
    const xs = entriesOf(typed(value, 'array', name, operation));
    return Object.freeze(xs.map((x, i) => entry(x, `${of} ${i} of ${name}`)));
}
/** The list `name` of values of a JSON form that `operation` reads, each read by `read`, a reader
 * of its own ({@link jsonPart}). */
export function jsonParts(value, name, operation, read) {
    return jsonList(value, name, operation, (x, entry) => jsonPart(x, entry, operation, read));
}
/** The list `name` of a JSON form that `operation` reads, which holds at least one entry wherever
 * the crate gives it: a `RangeError` for an empty one. */
export function jsonFilled(list, name, operation) {
    if (list.length === 0)
        throw new RangeError(`${operation}: ${name} holds at least one entry`);
    return list;
}
/** The number `name` of a JSON form that `operation` reads: a `TypeError` for a value of another
 * type, a `RangeError` for a number that is not finite. */
export function jsonNumber(value, name, operation) {
    const x = typed(value, 'number', name, operation);
    if (!Number.isFinite(x))
        throw new RangeError(`${operation}: ${name} is not finite`);
    return x;
}
// `crates/MAPPING.md`, rule N.
/**
 * The integer `name` of a JSON form that the reader `operation` reads, checked by the native module
 * as the integers of a caller are: a `TypeError` for a value that is no integer, a
 * `SymcrysError` of the kind `Overflow` beyond ±(2⁵³ − 1); and a `RangeError` below `least`, a
 * count or an index (0) or a number counted from 1 (1).
 */
export function jsonInteger(value, name, operation, least) {
    const n = within(operation, () => call(() => native.checked_integer(value, name)));
    if (least !== undefined && n < least) {
        throw new RangeError(`${operation}: ${name} is ${n}, below ${BELOW[least]}`);
    }
    return n;
}
/**
 * The integer `name` of a JSON form of a field that the crate holds as an unsigned integer of 8
 * bits (the n of a symmetry element, the orders of the rotations of `DirectionElements`), checked
 * by the one function of the native module for every such field: a `TypeError` for a value that is
 * no integer, a `SymcrysError` of the kind `Overflow` beyond ±(2⁵³ − 1), a `RangeError` beyond 0
 * to 255. A reader checks the type of a field, never values of the domain.
 */
export function jsonByte(value, name, operation) {
    return within(operation, () => call(() => native.checked_byte(value, name)));
}
/** The list `name` of integers of a JSON form, each read by {@link jsonInteger}. */
export function jsonIntegers(value, name, operation) {
    return jsonList(value, name, operation, (x, entry) => jsonInteger(x, entry, operation));
}
/** The 0-based index `name` of a JSON form into a list of `count` entries: a `RangeError` for one
 * not below it. */
export function jsonIndex(value, name, count, operation) {
    const n = jsonInteger(value, name, operation, 0);
    if (n >= count) {
        throw new RangeError(`${operation}: ${name} must be below ${count}, the number of the entries it indexes, not ${n}`);
    }
    return n;
}
/** The list `name` of 0-based indices of a JSON form into a list of `count` entries, each read by
 * {@link jsonIndex}. */
export function jsonIndices(value, name, count, operation) {
    return jsonList(value, name, operation, (x, entry) => jsonIndex(x, entry, count, operation));
}
/** Checks the components of a direction that a JSON form gives in its field `name` (a lattice
 * direction, a face, an axis, a Cartesian direction): a `RangeError` for the zero vector, which
 * the crate never gives as a direction. Every reader of a direction in a JSON form checks it here,
 * but that of an `OperationDescription`, whose axis the crate reads from the symbol of the
 * fields. */
export function jsonDirection(components, name, operation) {
    if (components.every((x) => x === 0)) {
        throw new RangeError(`${operation}: ${name} is the zero vector, which is no direction`);
    }
}
/** The list `name` of 0-based indices of a JSON form where the crate gives them ascending, each
 * once (the operations of a site symmetry, of an entry of an orbit, of a Wyckoff position and of
 * the face symmetry of a crystal form, the vertices of a facet), into a list of `count` entries
 * where the form holds that list: a `RangeError` for indices not ascending. Every reader of such a
 * list reads it here. */
export function jsonAscending(value, name, operation, count = Infinity) {
    const indices = jsonIndices(value, name, count, operation);
    if (indices.some((i, k) => k > 0 && i <= indices[k - 1])) {
        throw new RangeError(`${operation}: ${name} must be ascending, each index once`);
    }
    return indices;
}
/** Checks that the `correspondence` of a JSON form that `operation` reads maps onto each of the
 * `order` operations of `group`, as the crate does, `images` the indices of those it maps onto: a
 * `RangeError` for an operation that it does not map onto. */
export function jsonOnto(images, order, group, operation) {
    const reached = new Set(images);
    for (let i = 0; i < order; i++) {
        if (!reached.has(i)) {
            throw new RangeError(`${operation}: correspondence must map onto each of the ${order} operations of ${group}, and maps none onto operation ${i}`);
        }
    }
}
// `crates/MAPPING.md`, decision 8.
/**
 * The point `name` of a JSON form that `operation` reads: exact where its coordinates are JSON
 * forms of `Rational`s, in floating point where they are numbers. A `TypeError` for a
 * value that is no array or a mix of both, a `RangeError` for another number of coordinates than
 * 1, 2 or 3 or a number that is not finite. Every reader of a point in a JSON form reads it here.
 */
export function jsonPoint(value, name, operation) {
    const coordinates = entriesOf(typed(value, 'array', name, operation));
    jsonDimension(coordinates.length, name, operation);
    if (coordinates.every((x) => typeof x === 'number')) {
        return jsonList(coordinates, name, operation, (x, entry) => jsonNumber(x, entry, operation));
    }
    if (coordinates.every((x) => typeof x === 'object' && x !== null && !Array.isArray(x))) {
        return jsonParts(coordinates, name, operation, Rational.fromJSON);
    }
    throw new TypeError(`${operation}: the coordinates of ${name} must be all numbers or all JSON forms of Rationals`);
}
/** The vector `name` of `Rational`s of a JSON form that `operation` reads, of the dimension of
 * `of`: a `TypeError` for a value that is no array, a `RangeError` for another length; the errors
 * of `Rational.fromJSON`. Every reader of such a vector reads it here. */
export function jsonVector(value, name, dimension, of, operation) {
    jsonOfDimension(typed(value, 'array', name, operation).length, name, dimension, of, operation);
    return jsonParts(value, name, operation, Rational.fromJSON);
}
/** The dimension of the part `name` of a JSON form that `operation` reads, `n` its entries, one
 * per axis: a `RangeError` for any but 1, 2 and 3, in the text of the native module for an array
 * of a caller (`dimension` of `src/arrays.rs`). Every reader of a JSON form checks the dimension
 * of a part that sets it here. */
export function jsonDimension(n, name, operation) {
    if (n < 1 || n > 3) {
        const entries = n === 1 ? `there is 1 entry in ${name}` : `there are ${n} entries in ${name}`;
        throw new RangeError(`${operation}: ${entries}, and symcrys computes in 1, 2 and 3 dimensions: pass 1, 2 or 3 entries, one per axis`);
    }
    return n;
}
/** Checks that the part `name` of a JSON form that `operation` reads, of `n` entries, one per axis,
 * is of the dimension `dimension` of `of`, another part of the form: a `RangeError` for parts of
 * different dimensions, which the crate never gives together. Every reader of a
 * JSON form checks the dimensions of its parts against each other here, in one text. */
export function jsonOfDimension(n, name, dimension, of, operation) {
    if (n !== dimension) {
        throw new RangeError(`${operation}: ${name} is not of the dimension ${dimension} of ${of}`);
    }
}
/** The fields of a JSON form that its kind decides, each with its name, its value
 * and whether `what`, the value of the kind read, has it: a `RangeError` for a field missing that
 * it has, or given that it has not. Every reader of a value whose kind decides its fields checks
 * them here, but that of an `OperationDescription`, which the crate reads from the symbol of its
 * fields. */
export function jsonFieldsOfKind(fields, what, operation) {
    for (const [name, value, expected] of fields) {
        if ((value !== undefined) !== expected) {
            throw new RangeError(expected ? `${operation}: ${name} is missing: ${what} has one` : `${operation}: ${name} is given, but ${what} has none`);
        }
    }
}
/** The rows `name` of finite numbers of a JSON form that `operation` reads, frozen: a `TypeError`
 * for a value that is no array of arrays of numbers, a `RangeError` for a number that is not
 * finite; the reader checks the lengths that its value asks. */
export function jsonRows(value, name, operation) {
    const row = (xs, of) => jsonList(xs, of, operation, (x, entry) => jsonNumber(x, entry, operation));
    return jsonList(value, name, operation, row, 'row');
}
/** The string of one character `name` of a JSON form: a `TypeError` for a value that is no string,
 * a `RangeError` for a string of another length. */
export function jsonLetter(value, name, operation) {
    const letter = typed(value, 'string', name, operation);
    const length = [...letter].length;
    if (length !== 1) {
        throw new RangeError(`${operation}: ${name} must be one character, not '${letter}' of ${length}`);
    }
    return letter;
}
