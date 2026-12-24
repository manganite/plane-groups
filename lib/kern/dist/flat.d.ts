import { Rational } from './rational.js';
/** The reader of a flat result: the numbers, read in order from the first. */
export declare class Flat {
    #private;
    constructor(data: Float64Array);
    /** The next number; past the end `undefined`, which no value escapes: {@link Flat.read} then
     * refuses the result. */
    number(): number;
    /** The next boolean, or the tag of an option: 0 or 1. */
    boolean(): boolean;
    /** The next text: its UTF-16 code units, each an integer from 0 to 65535. */
    text(): string;
    /** The next rational: its numerator and its denominator, integers within ±(2⁵³ − 1), the
     * denominator positive. */
    rational(): Rational;
    /** The next list, each entry read by `entry`, frozen, as every list of a result is. */
    list<T>(entry: (r: Flat) => T): readonly T[];
    /** The next option: `undefined` for none, else the value read by `value`. */
    option<T>(value: (r: Flat) => T): T | undefined;
    /** The next list of numbers, frozen. */
    numbers(): readonly number[];
    /** The next list of lists of numbers, frozen. */
    rows(): readonly (readonly number[])[];
    /** The next list of rationals, frozen. */
    rationals(): readonly Rational[];
    /** The next list of lists of rationals, frozen. */
    rationalRows(): readonly (readonly Rational[])[];
    /** The value of the whole result read by `value`: an `Error` of the package where the numbers
     * are not read as the native module wrote them (not all of them, or a length, a boolean, a tag,
     * a unit of a text or the parts of a rational that are none), which no input causes. */
    static read<T>(data: Float64Array, value: (r: Flat) => T): T;
}
/** The kinds of the entries of a list or of the rows of a matrix that {@link Input} writes: a
 * number, an integer, an exact number that a caller passes as a `Rational`, or a rational of a
 * JSON form, a `Rational` or an object of a numerator and a denominator. */
export type Entries = 'numbers' | 'integers' | 'rationals' | 'rationalForms';
/**
 * The writer of an input of the native module: the numbers of an argument of an operation,
 * checked as they are written, in the order in which the native module reads them. A refusal
 * names the argument as the caller passed it, its entries `entry j of …` and its rows
 * `row i of …`, and the operation.
 */
export declare class Input {
    #private;
    private constructor();
    /** The numbers that `write` writes, an argument of `operation`. */
    static of(operation: string, write: (w: Input) => void): Float64Array;
    /** Writes the number `x`, named `name`. */
    number(x: unknown, name: string): void;
    /** Writes the integer `x`, named `name`. */
    integer(x: unknown, name: string): void;
    /** Writes the boolean `x`, named `name`. */
    boolean(x: unknown, name: string): void;
    /** Writes the text `x`, named `name`, as its UTF-16 code units. */
    text(x: unknown, name: string): void;
    /** Writes the exact number `x` that a caller passes, named `name`: a `Rational`. */
    rational(x: unknown, name: string): void;
    /** Writes the rational `x` of a JSON form, named `name`: a `Rational`, or an object of a
     * numerator and a denominator, which the crate reduces. */
    rationalForm(x: unknown, name: string): void;
    /** Writes the list `value`, named `name`, each entry written by `entry` with its name,
     * `<of> j of name` (`entry j of name` by default). */
    list<T = unknown>(value: unknown, name: string, entry: (w: Input, x: T, name: string) => void, of?: string): void;
    /** Writes the option `value`: none for `undefined`, else the value written by `write`. */
    option<T = unknown>(value: unknown, write: (w: Input, x: T) => void): void;
    /** Writes the list `value` of `entries`, named `name`. */
    entries(value: unknown, name: string, entries: Entries): void;
    /** Writes the list of numbers `value`, named `name`. */
    numbers(value: unknown, name: string): void;
    /** Writes the list of integers `value`, named `name`. */
    integers(value: unknown, name: string): void;
    /** Writes the list of `Rational`s `value` that a caller passes, named `name`. */
    rationals(value: unknown, name: string): void;
    /** Writes the rows `value` of a matrix, named `name`, each a list of `entries` named
     * `row i of name`. */
    rows(value: unknown, name: string, entries: Entries): void;
}
