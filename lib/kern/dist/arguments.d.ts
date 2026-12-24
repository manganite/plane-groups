import { Rational } from './rational.js';
/** The kinds of the coefficients of a vector, as the native module reads them. */
export type Kind = 'indices' | 'exact' | 'float';
/**
 * The entries of the array `value` of a caller, read by index: a hole, an index at which the caller
 * wrote no entry, is `undefined`, and is refused wherever that entry is checked, as `undefined`
 * is. The iterating methods of arrays (`map`, `every`, `some`, `forEach`) skip holes, so that the
 * layer checks every list of a caller through here or by index (`Input` of `flat.ts`).
 */
export declare function entriesOf(value: readonly unknown[]): unknown[];
/**
 * The kind of the array `name` of `operation` where the crate takes exact or floating-point
 * entries: `exact` where it holds a `Rational` and no number, `float` where it holds no
 * `Rational`, for `Input` of `flat.ts` to check its entries as it writes them, an entry of
 * another type or a hole refused there; a `TypeError` for a mix of `Rational`s and numbers.
 */
export declare function exactness(value: unknown, name: string, operation: string): 'exact' | 'float';
/** The object of the fields, `name`, of which a constructor of `operation` makes a value: a
 * `TypeError` for a value that is no object; its fields are checked where they are read. */
export declare function fields<T extends object>(value: unknown, name: string, operation: string): Partial<T>;
/** The options object of `operation`, whose options are `names`: a `TypeError` for a value that
 * is no plain object (an array, a `Map`, an instance of a class, an object whose options would be
 * inherited through its prototype) and for an option of another name, which `operation` does not
 * take. Every function of the package with options reads them here, the query of `settingWith`
 * included. */
export declare function options<T extends object>(value: T | undefined, operation: string, names: readonly (keyof T & string)[]): Partial<T>;
/** A row of numbers, frozen. */
export declare function numbers(values: readonly number[]): readonly number[];
/** The rows of numbers, frozen. */
export declare function rows(values: readonly (readonly number[])[]): readonly (readonly number[])[];
/** The part `name` of a JSON form that `operation` reads, a value that `read` reads by a reader of
 * its own, whose errors name `operation` and, after their text, the part. Every value of the
 * package in a JSON form is read here. */
export declare function jsonPart<T>(value: unknown, name: string, operation: string, read: (json: unknown) => T): T;
/** The part `name` of a JSON form that `operation` reads, a value whose own JSON form is a text (a
 * key, a setting), that `read` reads: a `TypeError` for a value that is no string, named as every
 * field is; the errors of `read` as those of {@link jsonPart}. */
export declare function jsonText<T>(value: unknown, name: string, operation: string, read: (text: string) => T): T;
/** The optional field `value` of a JSON form, read by `read`: none where it is absent. */
export declare function jsonOptional<T>(value: unknown, read: (value: unknown) => T): T | undefined;
/** The list `name` of a JSON form that `operation` reads, frozen, each entry read by `entry` with
 * its name, `<of> i of name`: a `TypeError` for a value that is no array. Every list of a JSON
 * form that the layer reads is read here. */
export declare function jsonList<T>(value: unknown, name: string, operation: string, entry: (x: unknown, name: string) => T, of?: string): readonly T[];
/** The list `name` of values of a JSON form that `operation` reads, each read by `read`, a reader
 * of its own ({@link jsonPart}). */
export declare function jsonParts<T>(value: unknown, name: string, operation: string, read: (json: unknown) => T): readonly T[];
/** The list `name` of a JSON form that `operation` reads, which holds at least one entry wherever
 * the crate gives it: a `RangeError` for an empty one. */
export declare function jsonFilled<T>(list: readonly T[], name: string, operation: string): readonly T[];
/** The number `name` of a JSON form that `operation` reads: a `TypeError` for a value of another
 * type, a `RangeError` for a number that is not finite. */
export declare function jsonNumber(value: unknown, name: string, operation: string): number;
/**
 * The integer `name` of a JSON form that the reader `operation` reads, checked by the native module
 * as the integers of a caller are: a `TypeError` for a value that is no integer, a
 * `SymcrysError` of the kind `Overflow` beyond ±(2⁵³ − 1); and a `RangeError` below `least`, a
 * count or an index (0) or a number counted from 1 (1).
 */
export declare function jsonInteger(value: unknown, name: string, operation: string, least?: 0 | 1): number;
/**
 * The integer `name` of a JSON form of a field that the crate holds as an unsigned integer of 8
 * bits (the n of a symmetry element, the orders of the rotations of `DirectionElements`), checked
 * by the one function of the native module for every such field: a `TypeError` for a value that is
 * no integer, a `SymcrysError` of the kind `Overflow` beyond ±(2⁵³ − 1), a `RangeError` beyond 0
 * to 255. A reader checks the type of a field, never values of the domain.
 */
export declare function jsonByte(value: unknown, name: string, operation: string): number;
/** The list `name` of integers of a JSON form, each read by {@link jsonInteger}. */
export declare function jsonIntegers(value: unknown, name: string, operation: string): readonly number[];
/** The 0-based index `name` of a JSON form into a list of `count` entries: a `RangeError` for one
 * not below it. */
export declare function jsonIndex(value: unknown, name: string, count: number, operation: string): number;
/** The list `name` of 0-based indices of a JSON form into a list of `count` entries, each read by
 * {@link jsonIndex}. */
export declare function jsonIndices(value: unknown, name: string, count: number, operation: string): readonly number[];
/** Checks the components of a direction that a JSON form gives in its field `name` (a lattice
 * direction, a face, an axis, a Cartesian direction): a `RangeError` for the zero vector, which
 * the crate never gives as a direction. Every reader of a direction in a JSON form checks it here,
 * but that of an `OperationDescription`, whose axis the crate reads from the symbol of the
 * fields. */
export declare function jsonDirection(components: readonly number[], name: string, operation: string): void;
/** The list `name` of 0-based indices of a JSON form where the crate gives them ascending, each
 * once (the operations of a site symmetry, of an entry of an orbit, of a Wyckoff position and of
 * the face symmetry of a crystal form, the vertices of a facet), into a list of `count` entries
 * where the form holds that list: a `RangeError` for indices not ascending. Every reader of such a
 * list reads it here. */
export declare function jsonAscending(value: unknown, name: string, operation: string, count?: number): readonly number[];
/** Checks that the `correspondence` of a JSON form that `operation` reads maps onto each of the
 * `order` operations of `group`, as the crate does, `images` the indices of those it maps onto: a
 * `RangeError` for an operation that it does not map onto. */
export declare function jsonOnto(images: readonly number[], order: number, group: string, operation: string): void;
/**
 * The point `name` of a JSON form that `operation` reads: exact where its coordinates are JSON
 * forms of `Rational`s, in floating point where they are numbers. A `TypeError` for a
 * value that is no array or a mix of both, a `RangeError` for another number of coordinates than
 * 1, 2 or 3 or a number that is not finite. Every reader of a point in a JSON form reads it here.
 */
export declare function jsonPoint(value: unknown, name: string, operation: string): readonly Rational[] | readonly number[];
/** The vector `name` of `Rational`s of a JSON form that `operation` reads, of the dimension of
 * `of`: a `TypeError` for a value that is no array, a `RangeError` for another length; the errors
 * of `Rational.fromJSON`. Every reader of such a vector reads it here. */
export declare function jsonVector(value: unknown, name: string, dimension: number, of: string, operation: string): readonly Rational[];
/** The dimension of the part `name` of a JSON form that `operation` reads, `n` its entries, one
 * per axis: a `RangeError` for any but 1, 2 and 3, in the text of the native module for an array
 * of a caller (`dimension` of `src/arrays.rs`). Every reader of a JSON form checks the dimension
 * of a part that sets it here. */
export declare function jsonDimension(n: number, name: string, operation: string): number;
/** Checks that the part `name` of a JSON form that `operation` reads, of `n` entries, one per axis,
 * is of the dimension `dimension` of `of`, another part of the form: a `RangeError` for parts of
 * different dimensions, which the crate never gives together. Every reader of a
 * JSON form checks the dimensions of its parts against each other here, in one text. */
export declare function jsonOfDimension(n: number, name: string, dimension: number, of: string, operation: string): void;
/** The fields of a JSON form that its kind decides, each with its name, its value
 * and whether `what`, the value of the kind read, has it: a `RangeError` for a field missing that
 * it has, or given that it has not. Every reader of a value whose kind decides its fields checks
 * them here, but that of an `OperationDescription`, which the crate reads from the symbol of its
 * fields. */
export declare function jsonFieldsOfKind(fields: readonly (readonly [string, unknown, boolean])[], what: string, operation: string): void;
/** The rows `name` of finite numbers of a JSON form that `operation` reads, frozen: a `TypeError`
 * for a value that is no array of arrays of numbers, a `RangeError` for a number that is not
 * finite; the reader checks the lengths that its value asks. */
export declare function jsonRows(value: unknown, name: string, operation: string): readonly (readonly number[])[];
/** The string of one character `name` of a JSON form: a `TypeError` for a value that is no string,
 * a `RangeError` for a string of another length. */
export declare function jsonLetter(value: unknown, name: string, operation: string): string;
