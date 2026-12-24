/** The instance of the parts the crate gives, frozen, without a further call of the crate. */
export declare function rationalOf(parts: {
    numerator: number;
    denominator: number;
}): Rational;
/** The instance of the numerator and the denominator the crate gives, as {@link rationalOf}. */
export declare function rationalOfParts(numerator: number, denominator: number): Rational;
/**
 * An exact rational number n/d in lowest terms, the denominator positive.
 *
 * Numerator and denominator are integers within ±(2⁵³ − 1), up to which a `number` tells every
 * integer from the next (`Number.MAX_SAFE_INTEGER`). It is a value without arithmetic: exact
 * results come as `Rational`s, and exact input is passed as them. Made from its parts, from its
 * text ({@link Rational.parse}) or from a `number` ({@link Rational.fromNumber}). Written `1/2`, or
 * `2` for an integer. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/numbers.html#fractions | Fractions}.
 *
 * @example
 * ```ts
 * import { Rational } from 'symcrys';
 *
 * const half = new Rational(2, 4);
 * half.toString(); // => '1/2'
 * half.equals(Rational.parse('1/2')); // => true
 * ```
 */
export declare class Rational {
    /**
     * The numerator, which has the sign of the number.
     *
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * new Rational(6, -4).numerator; // => -3
     * ```
     */
    readonly numerator: number;
    /**
     * The denominator, positive.
     *
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * new Rational(6, -4).denominator; // => 2
     * ```
     */
    readonly denominator: number;
    /**
     * The fraction `numerator/denominator` in lowest terms.
     *
     * @throws TypeError where a part is no integer; a {@link SymcrysError} of the kind
     * `DivisionByZero` for the denominator 0, `Overflow` for a part beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * new Rational(6, -4).toString(); // => '-3/2'
     * new Rational(0, -7).equals(Rational.ZERO); // => true
     * ```
     */
    constructor(numerator: number, denominator: number);
    /**
     * Zero.
     *
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * Rational.ZERO.toString(); // => '0'
     * ```
     */
    static get ZERO(): Rational;
    /**
     * One.
     *
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * Rational.ONE.equals(new Rational(3, 3)); // => true
     * ```
     */
    static get ONE(): Rational;
    /**
     * The integer `n` as a fraction.
     *
     * @throws TypeError where `n` is no integer; a {@link SymcrysError} of the kind `Overflow`
     * beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * Rational.from(-5).toString(); // => '-5'
     * ```
     */
    static from(n: number): Rational;
    /**
     * The exact value of a `number`, a fraction m/2ᵏ in lowest terms: 3/8 for 0.375.
     *
     * Many decimals are refused, since the denominator of their exact value is too large: 0.1 is
     * 3602879701896397/2⁵⁵, not 1/10. {@link Rational.parse} reads a fraction from a text.
     *
     * @throws TypeError where `x` is no number; a {@link SymcrysError} of the kind `NotFinite` for
     * `NaN` and the infinities, `Overflow` where a part is beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * Rational.fromNumber(0.375).toString(); // => '3/8'
     * ```
     */
    static fromNumber(x: number): Rational;
    /**
     * Reads an integer `n` or a fraction `n/d`, with an optional sign on either part and white space
     * around them; the fraction is reduced: `'2/-4'` is −1/2. A decimal such as `0.5` is not read.
     *
     * @throws TypeError where `text` is no string; a {@link SymcrysError} of the kind `Parse` for a
     * text of another form, `DivisionByZero` for the denominator 0, `Overflow` for a reduced fraction
     * with a part beyond ±(2⁵³ − 1), and for a part of 2¹²⁷ or more in magnitude as it is written.
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * Rational.parse('2/-4').toString(); // => '-1/2'
     * Rational.parse(' +3 / 6 ').equals(new Rational(1, 2)); // => true
     * ```
     */
    static parse(text: string): Rational;
    /**
     * Compares two numbers by their values: −1, 0 or 1 as `a` is below, equal to or above `b`, as
     * `Array.prototype.sort` takes it.
     *
     * @throws TypeError where `a` or `b` is no `Rational`.
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * Rational.compare(new Rational(1, 3), new Rational(1, 2)); // => -1
     * [new Rational(1, 2), Rational.ZERO].sort(Rational.compare).map(String); // => ['0', '1/2']
     * ```
     */
    static compare(a: Rational, b: Rational): -1 | 0 | 1;
    /**
     * Reads the JSON form that {@link Rational.toJSON} writes, `{ numerator, denominator }`.
     *
     * @throws TypeError where `json` is no object or a part no integer; the errors of the
     * constructor.
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * Rational.fromJSON(JSON.parse('{"numerator":2,"denominator":4}')).toString(); // => '1/2'
     * ```
     */
    static fromJSON(json: unknown): Rational;
    /**
     * The JSON form, `{ numerator, denominator }`, which {@link Rational.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * JSON.stringify(new Rational(-1, 2)); // => '{"numerator":-1,"denominator":2}'
     * ```
     */
    toJSON(): {
        numerator: number;
        denominator: number;
    };
    /**
     * Writes `n` for an integer, `n/d` otherwise, which {@link Rational.parse} reads.
     *
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * new Rational(4, 2).toString(); // => '2'
     * `${new Rational(-1, 2)}`; // => '-1/2'
     * ```
     */
    toString(): string;
    /**
     * Whether the two are the same number.
     *
     * @throws TypeError where `other` is no `Rational`.
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * new Rational(2, 4).equals(new Rational(1, 2)); // => true
     * new Rational(1, 2).equals(new Rational(-1, 2)); // => false
     * ```
     */
    equals(other: Rational): boolean;
    /**
     * Whether the number is an integer.
     *
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * new Rational(4, 2).isInteger(); // => true
     * new Rational(1, 2).isInteger(); // => false
     * ```
     */
    isInteger(): boolean;
    /**
     * Whether the number is zero.
     *
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * new Rational(0, 5).isZero(); // => true
     * ```
     */
    isZero(): boolean;
    /**
     * The largest integer not above the number.
     *
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * new Rational(-7, 2).floor(); // => -4
     * ```
     */
    floor(): number;
    /**
     * The smallest integer not below the number.
     *
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * new Rational(-7, 2).ceil(); // => -3
     * ```
     */
    ceil(): number;
    /**
     * The nearest `number`, ties to even.
     *
     * @example
     * ```ts
     * import { Rational } from 'symcrys';
     *
     * new Rational(1, 3).toNumber(); // => 1 / 3
     * new Rational(3, 8).toNumber(); // => 0.375
     * ```
     */
    toNumber(): number;
}
