import { Flat, Input } from './flat.js';
import type { Rational } from './rational.js';
/** The coordinates that the crate wrote next. */
export declare function readCoordinates(r: Flat): Coordinates;
/** Writes the coordinates `c`. */
export declare function writeCoordinates(w: Input, c: Coordinates): void;
/**
 * The coordinates of points in the parameters x, y, z, such as `x,-x,z` or `x+1/2,-x`: of the
 * points of a Wyckoff position or of a symmetry element.
 *
 * Each coordinate is a sum of the parameters with integer coefficients and of a constant, a
 * fraction: the point M·(x, y, z) + c, with the coefficients of a coordinate in its row of M and
 * the constants in c. In the plane the parameters are x and y, on a line x. Made from M and c, or
 * from a text by {@link Coordinates.parse}. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/groups-with-translations.html#wyckoff-positions | Wyckoff positions}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#coordinates-with-letters | Coordinates with letters}.
 *
 * @example
 * ```ts
 * import { Coordinates } from 'symcrys';
 *
 * const position = Coordinates.parse('x,-x,z');
 * position.linear; // => [[1, 0, 0], [-1, 0, 0], [0, 0, 1]]
 * position.toString(); // => 'x,-x,z'
 * ```
 */
export declare class Coordinates {
    /**
     * The coefficients of the parameters, a row for each coordinate.
     *
     * @example
     * ```ts
     * import { Coordinates } from 'symcrys';
     *
     * Coordinates.parse('x+1/2,-x').linear; // => [[1, 0], [-1, 0]]
     * ```
     */
    readonly linear: readonly (readonly number[])[];
    /**
     * The constant of each coordinate.
     *
     * @example
     * ```ts
     * import { Coordinates } from 'symcrys';
     *
     * Coordinates.parse('x+1/2,-x').constant.map(String); // => ['1/2', '0']
     * ```
     */
    readonly constant: readonly Rational[];
    /**
     * The coordinates M·(x, y, z) + c of the coefficients M, `linear`, and the constants c,
     * `constant`.
     *
     * @throws TypeError where `coordinates` is no object, an entry of `linear` no integer or of
     * `constant` no {@link Rational}; a `RangeError` for a matrix that is not square of 1, 2 or 3
     * rows or constants of another number; a {@link SymcrysError} of the kind `Overflow` for an entry
     * beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { Coordinates, Rational } from 'symcrys';
     *
     * const constant = [new Rational(1, 2), Rational.ZERO];
     * new Coordinates({ linear: [[1, 0], [-1, 0]], constant }).toString(); // => 'x+1/2,-x'
     * ```
     */
    constructor(coordinates: {
        readonly linear: readonly (readonly number[])[];
        readonly constant: readonly Rational[];
    });
    /**
     * The coordinates M·(x, y, z), with every constant zero.
     *
     * @throws TypeError where `linear` is no array of rows or an entry no integer; a `RangeError` for
     * a matrix that is not square of 1, 2 or 3 rows; a {@link SymcrysError} of the kind `Overflow`
     * for an entry beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { Coordinates } from 'symcrys';
     *
     * Coordinates.fromLinear([[1, 0, 0], [1, 0, 0], [0, 0, 0]]).toString(); // => 'x,x,0'
     * ```
     */
    static fromLinear(linear: readonly (readonly number[])[]): Coordinates;
    /**
     * Reads coordinates as {@link Coordinates.toString} writes them, `-x+y,-x,z+1/3`, with the terms
     * of a coordinate in any order (`1/2-x`) and with white space around the commas. Their number
     * gives the dimension.
     *
     * A constant that is zero may be written, `x+0`. Other constants are integers and fractions, not
     * decimals.
     *
     * @throws TypeError where `text` is no string; a {@link SymcrysError} of the kind `Parse` for any
     * other text, `DivisionByZero` for a denominator of 0, `Overflow` for a number that does not fit.
     * @example
     * ```ts
     * import { Coordinates } from 'symcrys';
     *
     * Coordinates.parse('-x+y, -x, 0').toString(); // => '-x+y,-x,0'
     * ```
     */
    static parse(text: string): Coordinates;
    /**
     * The point for given values of the parameters, M·(x, y, z) + c: exact for an array of
     * {@link Rational}, in floating point for an array of numbers.
     *
     * There is a value for each of x, y and z, in the plane for x and y, on a line for x; that of a
     * parameter that does not occur plays no role, but is a number as the others. With some values,
     * such as x = 0, the point can lie on a more special position than the coordinates say; this is
     * not checked. The point is not reduced modulo the lattice.
     *
     * @throws TypeError where `values` is no array of numbers or of `Rational`s; a `RangeError` for
     * values of another number; a {@link SymcrysError} of the kind `Overflow` where an exact
     * coordinate does not fit, `NotFinite` for a value that is not finite, `OutOfRange` where a
     * coordinate in floating point exceeds the range of a `number`, or is not zero and would round to
     * zero.
     * @example
     * ```ts
     * import { PlaneGroup, Rational } from 'symcrys';
     *
     * // The position 4c of p4gm, x,x+1/2.
     * const c = PlaneGroup.of('p4gm').standardSetting().wyckoffPositions()[1]!.coordinates()[0]!;
     * c.substitute([0.125, 0]); // => [0.125, 0.625]
     * c.substitute([new Rational(1, 4), Rational.ZERO]).map(String); // => ['1/4', '3/4']
     * ```
     */
    substitute(values: readonly Rational[]): readonly Rational[];
    substitute(values: readonly number[]): readonly number[];
    /**
     * Reads the JSON form that {@link Coordinates.toJSON} writes, `{ linear, constant }`.
     *
     * @throws TypeError where `json` is no object or an entry of no type it is to have; the errors of
     * the constructor.
     * @example
     * ```ts
     * import { Coordinates } from 'symcrys';
     *
     * const json = JSON.stringify(Coordinates.parse('1/4,y'));
     * Coordinates.fromJSON(JSON.parse(json)).toString(); // => '1/4,y'
     * ```
     */
    static fromJSON(json: unknown): Coordinates;
    /**
     * The JSON form, the coefficients and the constants, which {@link Coordinates.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { Coordinates } from 'symcrys';
     *
     * JSON.stringify(Coordinates.parse('x+1/2')); // => '{"linear":[[1]],"constant":[{"numerator":1,"denominator":2}]}'
     * ```
     */
    toJSON(): {
        linear: readonly (readonly number[])[];
        constant: readonly Rational[];
    };
    /**
     * Writes the coordinates separated by commas, `x,2x,0` or `1/4,y`, which
     * {@link Coordinates.parse} reads.
     *
     * The terms of a coordinate stand in the order x, y, z with the constant last, `-x+y+1/2`; a
     * coordinate without terms is `0`.
     *
     * @example
     * ```ts
     * import { Coordinates } from 'symcrys';
     *
     * Coordinates.fromLinear([[0, 0, 0], [0, 1, 0], [0, 0, 0]]).toString(); // => '0,y,0'
     * ```
     */
    toString(): string;
    /**
     * Whether the two are the same coordinates; coordinates of different dimensions never are.
     *
     * @throws TypeError where `other` is no `Coordinates`.
     * @example
     * ```ts
     * import { Coordinates } from 'symcrys';
     *
     * Coordinates.parse('x, -x, z').equals(Coordinates.parse('x,-x,z')); // => true
     * ```
     */
    equals(other: Coordinates): boolean;
}
