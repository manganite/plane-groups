import type { Kind } from './arguments.js';
import type { Rational } from './rational.js';
/** The kind of a vector of direct space that a caller passes as `name`, and its input. */
export declare function directInput(value: unknown, name: string, operation: string): [Kind, Float64Array];
/** The kind of a vector of reciprocal space that a caller passes as `name`, and its input. */
export declare function reciprocalInput(value: unknown, name: string, operation: string): [Kind, Float64Array];
/** The kind of a point that a caller passes to `operation`, exact where its coordinates are
 * `Rational`s, in floating point where they are numbers, and its input: a
 * `TypeError` for a value that is no array, or a mix. Every question of a point reads it here. */
export declare function pointInput(value: unknown, operation: string): ['exact' | 'float', Float64Array];
/** The kind and the input of the values of parameters that a caller passes to `operation`, read as
 * {@link pointInput} reads a point. */
export declare function valuesInput(value: unknown, operation: string): ['exact' | 'float', Float64Array];
/** The input of a vector `value` of the kind `kind`, the argument `name` of `operation`, as the
 * native module reads it (`Coefficients` of `src/vectors.rs`): integer indices, `Rational`s or
 * numbers. */
export declare function vectorInput(kind: Kind, value: unknown, name: string, operation: string): Float64Array;
/** The image that the crate gave of an argument of the kind `kind`: in floating point as numbers,
 * else exact as `Rational`s. Every image of a point or a vector is read here. */
export declare function imageOf(kind: Kind, data: Float64Array): readonly Rational[] | readonly number[];
