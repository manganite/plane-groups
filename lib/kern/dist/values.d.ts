import type { Rational } from './rational.js';
/** A value of a caller as a refusal names it: its `typeof`, `null`, an array, an instance of its
 * class, or an object. */
export declare function describe(value: unknown): string;
/** The types that {@link typed} checks. */
interface Types {
    readonly array: readonly unknown[];
    readonly boolean: boolean;
    readonly number: number;
    readonly string: string;
}
/** The value `name` of `operation`, an argument, an entry of one or a field of a JSON form, that is
 * to be of the type `type`: a `TypeError` where it is of another. Every array, boolean, number and
 * string that the layer checks is refused here, in the text of the native module for those it
 * checks (`src/boundary.rs`), but for a vector or a point of a caller, which is taken in several
 * types: its refusal names them all (`arrayInput` of `ts/vectors.ts`). */
export declare function typed<K extends keyof Types>(value: unknown, type: K, name: string, operation: string): Types[K];
/** The argument `name` of `operation` that is to be an instance of `type`: a `TypeError` where it
 * is none. */
export declare function instance<T>(value: unknown, type: Function & {
    readonly prototype: T;
}, name: string, operation: string): T;
/** So many of a thing as a refusal counts them: `1 entry`, `2 entries`, `0 indices`. */
export declare function counted(n: number, one: string, many?: string): string;
/** The refusal of `operation`, a method that the crate has for `values` only, named with their
 * dimensions (`'directions of dimension 3'`), asked of a value of dimension `n`: a `RangeError`, in
 * the one text of every such method, the native module's included (`src/arrays.rs`). */
export declare function onlyOf(values: string, n: number, operation: string): RangeError;
/** The object of the JSON form of a `type`, `form`, that `operation` reads: a `TypeError` for a
 * value that is no object. */
export declare function jsonObject(json: unknown, type: string, form: string, operation: string): Record<string, unknown>;
/**
 * The token of the layer: a constructor called with it first takes the data that follow as the
 * crate gave them, without a further call of the crate. No caller has it.
 */
export declare const GIVEN: unique symbol;
/** An instance of `type` of the data the crate gave, made by its constructor with {@link GIVEN}. */
export declare function given<T>(type: Function & {
    readonly prototype: T;
}, ...data: unknown[]): T;
/** Freezes arrays and plain objects and everything in them (the data of an instance, the data of
 * an error); instances of the package are frozen already. */
export declare function frozen<T>(value: T): T;
/** Whether two arrays of numbers, or of arrays of them, hold the same numbers. */
export declare function sameNumbers(a: readonly unknown[], b: readonly unknown[]): boolean;
/** Whether two coordinates of points, or two distances, each a `number` in floating point or an
 * exact `Rational`, are equal: of one kind, and equal as it compares. */
export declare function sameCoordinate(x: unknown, y: unknown): boolean;
/** Whether two points are equal: of one dimension, coordinate by coordinate as
 * {@link sameCoordinate} compares them, so that points of different kinds never are. Every
 * equality of points compares them here. */
export declare function samePoint(a: readonly unknown[], b: readonly unknown[]): boolean;
/** A property `name` of the value, or none where it is `undefined`: an optional field of a JSON
 * form, which is absent where the value has none. Every optional field of a JSON form is written
 * here. */
export declare function optional<K extends string, V>(name: K, value: V | undefined): {
    [P in K]?: V;
};
/** Whether two optional values are equal: both absent, or both present and equal as `same`
 * compares them. Every equality of an optional field compares it here. */
export declare function sameOptional<T>(a: T | undefined, b: T | undefined, same: (x: T, y: T) => boolean): boolean;
/** Whether two optional arrays of rationals are equal, each rational by its `equals`. */
export declare function sameRationals(a: readonly Rational[] | undefined, b: readonly Rational[] | undefined): boolean;
export {};
