import { Flat } from './flat.js';
/** The text of symbolic Miller indices as the crate writes it, and their dimension. */
export interface SymbolicParts {
    readonly text: string;
    readonly dimension: number;
}
/**
 * A face (hkl), by its Miller indices, the coefficients of its normal in the reciprocal basis a*,
 * b*, c*; in the plane an edge (hk), on a line (h).
 *
 * On hexagonal axes it has three indices too; {@link Hkl.toHkil} gives the four. The indices are
 * kept as they are given, also with a common divisor: (220) and (110) are different values, and
 * {@link Hkl.reduced} gives the coprime ones. (000) is a value, but a question that needs a face
 * refuses it. Made from its indices, or from a text by {@link Hkl.parse}. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/point-groups.html#directions-and-faces | Directions and faces}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#directions-and-faces | Directions and faces}.
 *
 * @example
 * ```ts
 * import { Hkl } from 'symcrys';
 *
 * const face = new Hkl(1, -1, 0);
 * face.toString(); // => '(1-10)'
 * face.indices; // => [1, -1, 0]
 * ```
 */
export declare class Hkl {
    /**
     * The indices h, k, l, in the plane h, k, on a line h.
     *
     * @example
     * ```ts
     * import { Hkl } from 'symcrys';
     *
     * new Hkl(1, 0).indices; // => [1, 0]
     * ```
     */
    readonly indices: readonly number[];
    /**
     * The face of its indices, one to three integers.
     *
     * @throws TypeError where an index is no integer; a `RangeError` for no index or more than three;
     * a {@link SymcrysError} of the kind `Overflow` for an index beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { Hkl } from 'symcrys';
     *
     * new Hkl(1, 1, 1).toString(); // => '(111)'
     * new Hkl(10, -1, 0).toString(); // => '(10,-1,0)'
     * ```
     */
    constructor(...indices: number[]);
    /**
     * Reads a face of the dimension, 1, 2 or 3: `(1-10)`, `(1 -1 0)` or `(10,-1,0)`, as many indices
     * as the dimension. `(12)` is 1, 2 in the plane and 12 on a line.
     *
     * @throws TypeError where `text` is no string or `dimension` no integer; a `RangeError` for a
     * dimension other than 1, 2 and 3; a {@link SymcrysError} of the kind `Parse` for any other text.
     * @example
     * ```ts
     * import { Hkl } from 'symcrys';
     *
     * Hkl.parse('(10,-1,0)', 3).indices; // => [10, -1, 0]
     * Hkl.parse('(12)', 2).indices; // => [1, 2]
     * Hkl.parse('(12)', 1).indices; // => [12]
     * ```
     */
    static parse(text: string, dimension: number): Hkl;
    /**
     * Compares two faces of one dimension by their first index, then by the next: -1, 0 or 1.
     *
     * @throws TypeError where `a` or `b` is no `Hkl`; a `RangeError` for faces of different
     * dimensions.
     * @example
     * ```ts
     * import { Hkl } from 'symcrys';
     *
     * Hkl.compare(new Hkl(0, 0, 1), new Hkl(1, 0, 0)); // => -1
     * ```
     */
    static compare(a: Hkl, b: Hkl): -1 | 0 | 1;
    /**
     * Reads the JSON form that {@link Hkl.toJSON} writes, `{ indices }`.
     *
     * @throws TypeError where `json` is no object or an index no integer; the errors of the
     * constructor.
     * @example
     * ```ts
     * import { Hkl } from 'symcrys';
     *
     * Hkl.fromJSON(JSON.parse('{"indices":[1,1,1]}')).toString(); // => '(111)'
     * ```
     */
    static fromJSON(json: unknown): Hkl;
    /**
     * The JSON form, the indices, which {@link Hkl.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { Hkl } from 'symcrys';
     *
     * JSON.stringify(new Hkl(1, -1, 0)); // => '{"indices":[1,-1,0]}'
     * ```
     */
    toJSON(): {
        indices: readonly number[];
    };
    /**
     * Writes the face as {@link Hkl.parse} reads it, `(1-10)`, a minus sign for the overbar, with
     * commas where an index has more than one digit, `(10,-1,0)`.
     *
     * @example
     * ```ts
     * import { Hkl } from 'symcrys';
     *
     * new Hkl(1, -1).toString(); // => '(1-1)'
     * ```
     */
    toString(): string;
    /**
     * Whether the two have the same indices; (200) and (100) have not, and faces of different
     * dimensions never have.
     *
     * @throws TypeError where `other` is no `Hkl`.
     * @example
     * ```ts
     * import { Hkl } from 'symcrys';
     *
     * new Hkl(1, 0, 0).equals(new Hkl(1, 0, 0)); // => true
     * new Hkl(2, 0, 0).equals(new Hkl(1, 0, 0)); // => false
     * ```
     */
    equals(other: Hkl): boolean;
    /**
     * The face with coprime indices, (1-10) for (2-20): the indices divided by their greatest common
     * divisor, their signs kept.
     *
     * @throws a {@link SymcrysError} of the kind `ZeroVector` for all zeros.
     * @example
     * ```ts
     * import { Hkl } from 'symcrys';
     *
     * new Hkl(2, -2, 0).reduced().toString(); // => '(1-10)'
     * ```
     */
    reduced(): Hkl;
    /**
     * The face by its four Bravais–Miller indices (hkil) of hexagonal axes, i = −(h + k).
     *
     * @throws a `RangeError` for a face of the plane or of a line; a {@link SymcrysError} of the kind
     * `Overflow` where i does not fit.
     * @example
     * ```ts
     * import { Hkl } from 'symcrys';
     *
     * new Hkl(1, -1, 0).toHkil().toString(); // => '(1-100)'
     * ```
     */
    toHkil(): Hkil;
    /**
     * The zone axis of two faces, the lattice direction [uvw] of the edge in which they meet, or
     * `undefined` for parallel faces.
     *
     * It lies in both faces, hu + kv + lw = 0. Its indices are the cross product of the indices of
     * this face and of `other`, divided by their greatest common divisor, so that the faces in the
     * other order give the opposite direction.
     *
     * @throws TypeError where `other` is no `Hkl`; a `RangeError` for a face of the plane or of a
     * line; a {@link SymcrysError} of the kind `ZeroVector` for (000), which is no face, `Overflow`
     * where an index of the axis is beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { Hkl } from 'symcrys';
     *
     * new Hkl(1, 0, 0).zoneAxis(new Hkl(0, 1, 0))?.toString(); // => '[001]'
     * new Hkl(1, 0, 0).zoneAxis(new Hkl(2, 0, 0)); // => undefined
     * ```
     */
    zoneAxis(other: Hkl): Uvw | undefined;
}
/**
 * A lattice direction [uvw], by the coefficients of a vector in the basis a, b, c; in the plane
 * [uv], on a line [u].
 *
 * On hexagonal axes it has three indices too; {@link Uvw.toUvtw} gives the four. The indices are
 * kept as they are given, also with a common divisor: [220] and [110] are different values, and
 * {@link Uvw.reduced} gives the coprime ones. [000] is a value, but a question that needs a
 * direction refuses it. Made from its indices, or from a text by {@link Uvw.parse}. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/point-groups.html#directions-and-faces | Directions and faces}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#directions-and-faces | Directions and faces}.
 *
 * @example
 * ```ts
 * import { Uvw } from 'symcrys';
 *
 * const direction = new Uvw(1, 1, 0);
 * direction.toString(); // => '[110]'
 * direction.indices; // => [1, 1, 0]
 * ```
 */
export declare class Uvw {
    /**
     * The indices u, v, w, in the plane u, v, on a line u.
     *
     * @example
     * ```ts
     * import { Uvw } from 'symcrys';
     *
     * new Uvw(0, 0, 1).indices; // => [0, 0, 1]
     * ```
     */
    readonly indices: readonly number[];
    /**
     * The direction of its indices, one to three integers.
     *
     * @throws TypeError where an index is no integer; a `RangeError` for no index or more than three;
     * a {@link SymcrysError} of the kind `Overflow` for an index beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { Uvw } from 'symcrys';
     *
     * new Uvw(1, -1, 0).toString(); // => '[1-10]'
     * ```
     */
    constructor(...indices: number[]);
    /**
     * Reads a direction of the dimension, 1, 2 or 3: `[1-10]`, `[1 -1 0]` or `[10,-1,0]`, as many
     * indices as the dimension. `[12]` is 1, 2 in the plane and 12 on a line.
     *
     * @throws TypeError where `text` is no string or `dimension` no integer; a `RangeError` for a
     * dimension other than 1, 2 and 3; a {@link SymcrysError} of the kind `Parse` for any other text.
     * @example
     * ```ts
     * import { Uvw } from 'symcrys';
     *
     * Uvw.parse('[1 -1 0]', 3).indices; // => [1, -1, 0]
     * ```
     */
    static parse(text: string, dimension: number): Uvw;
    /**
     * Compares two directions of one dimension by their first index, then by the next: -1, 0 or 1.
     *
     * @throws TypeError where `a` or `b` is no `Uvw`; a `RangeError` for directions of different
     * dimensions.
     * @example
     * ```ts
     * import { Uvw } from 'symcrys';
     *
     * Uvw.compare(new Uvw(1, 0, 0), new Uvw(0, 1, 0)); // => 1
     * ```
     */
    static compare(a: Uvw, b: Uvw): -1 | 0 | 1;
    /**
     * Reads the JSON form that {@link Uvw.toJSON} writes, `{ indices }`.
     *
     * @throws TypeError where `json` is no object or an index no integer; the errors of the
     * constructor.
     * @example
     * ```ts
     * import { Uvw } from 'symcrys';
     *
     * Uvw.fromJSON({ indices: [0, 0, 1] }).toString(); // => '[001]'
     * ```
     */
    static fromJSON(json: unknown): Uvw;
    /**
     * The JSON form, the indices, which {@link Uvw.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { Uvw } from 'symcrys';
     *
     * JSON.stringify(new Uvw(1, 1, 0)); // => '{"indices":[1,1,0]}'
     * ```
     */
    toJSON(): {
        indices: readonly number[];
    };
    /**
     * Writes the direction as {@link Uvw.parse} reads it, `[1-10]`, a minus sign for the overbar,
     * with commas where an index has more than one digit, `[10,-1,0]`.
     *
     * @example
     * ```ts
     * import { Uvw } from 'symcrys';
     *
     * `${new Uvw(2, 1)}`; // => '[21]'
     * ```
     */
    toString(): string;
    /**
     * Whether the two have the same indices; [220] and [110] have not, and directions of different
     * dimensions never have.
     *
     * @throws TypeError where `other` is no `Uvw`.
     * @example
     * ```ts
     * import { Uvw } from 'symcrys';
     *
     * new Uvw(1, 1, 0).equals(new Uvw(1, 1, 0)); // => true
     * ```
     */
    equals(other: Uvw): boolean;
    /**
     * The direction with coprime indices, [1-10] for [2-20]: the indices divided by their greatest
     * common divisor, their signs kept.
     *
     * @throws a {@link SymcrysError} of the kind `ZeroVector` for all zeros.
     * @example
     * ```ts
     * import { Uvw } from 'symcrys';
     *
     * new Uvw(3, -3, 6).reduced().toString(); // => '[1-12]'
     * ```
     */
    reduced(): Uvw;
    /**
     * The direction by its four indices [uvtw] of hexagonal axes, in the smallest integers: [2u − v,
     * 2v − u, −(u + v), 3w] divided by their greatest common divisor.
     *
     * [100] is [2-1-10], not [10-10]: unlike those of a face, the first, second and last of the four
     * indices are in general not the three; for [110], which is [11-20], and for [001] they are.
     *
     * @throws a `RangeError` for a direction of the plane or of a line; a {@link SymcrysError} of the
     * kind `ZeroVector` for [000], `Overflow` where an index of the result is beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { Uvw } from 'symcrys';
     *
     * new Uvw(1, 0, 0).toUvtw().toString(); // => '[2-1-10]'
     * ```
     */
    toUvtw(): Uvtw;
}
/**
 * A face of hexagonal axes by its four Bravais–Miller indices (hkil), also called Miller–Bravais
 * indices, with i = −(h + k).
 *
 * Faces that a hexagonal group makes of one another have the same indices up to their order and
 * signs, such as (10-10), (01-10) and (-1100). The three indices (hkl) are the four without i.
 * (0000) is a value, but a question that needs a face refuses it. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/point-groups.html#directions-and-faces | Directions and faces}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#directions-and-faces | Directions and faces}.
 *
 * @example
 * ```ts
 * import { Hkil } from 'symcrys';
 *
 * const face = new Hkil(1, -1, 0, 0);
 * face.toString(); // => '(1-100)'
 * face.toHkl().toString(); // => '(1-10)'
 * ```
 */
export declare class Hkil {
    #private;
    /**
     * The face of the indices h, k, i, l.
     *
     * @throws TypeError where an index is no integer; a {@link SymcrysError} of the kind
     * `InvalidInput` where i is not −(h + k), `Overflow` for an index beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { Hkil } from 'symcrys';
     *
     * new Hkil(1, 0, -1, 2).toString(); // => '(10-12)'
     * ```
     */
    constructor(h: number, k: number, i: number, l: number);
    /**
     * Reads `(1-100)`, `(1 -1 0 0)` or `(10,-10,0,0)`.
     *
     * @throws TypeError where `text` is no string; a {@link SymcrysError} of the kind `Parse` for any
     * other text, `InvalidInput` for four indices with i not −(h + k).
     * @example
     * ```ts
     * import { Hkil } from 'symcrys';
     *
     * Hkil.parse('(1-100)').indices(); // => [1, -1, 0, 0]
     * ```
     */
    static parse(text: string): Hkil;
    /**
     * Compares two faces by their first index, then by the next: -1, 0 or 1.
     *
     * @throws TypeError where `a` or `b` is no `Hkil`.
     * @example
     * ```ts
     * import { Hkil } from 'symcrys';
     *
     * Hkil.compare(new Hkil(0, 0, 0, 1), new Hkil(1, -1, 0, 0)); // => -1
     * ```
     */
    static compare(a: Hkil, b: Hkil): -1 | 0 | 1;
    /**
     * Reads the JSON form that {@link Hkil.toJSON} writes, `{ indices }`.
     *
     * @throws TypeError where `json` is no object or an index no integer; a `RangeError` for other
     * than four indices; the errors of the constructor.
     * @example
     * ```ts
     * import { Hkil } from 'symcrys';
     *
     * Hkil.fromJSON({ indices: [1, -1, 0, 0] }).toString(); // => '(1-100)'
     * ```
     */
    static fromJSON(json: unknown): Hkil;
    /**
     * The indices h, k, i, l.
     *
     * @example
     * ```ts
     * import { Hkil } from 'symcrys';
     *
     * new Hkil(1, -1, 0, 0).indices(); // => [1, -1, 0, 0]
     * ```
     */
    indices(): readonly number[];
    /**
     * The JSON form, the indices, which {@link Hkil.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { Hkil } from 'symcrys';
     *
     * JSON.stringify(new Hkil(1, -1, 0, 0)); // => '{"indices":[1,-1,0,0]}'
     * ```
     */
    toJSON(): {
        indices: readonly number[];
    };
    /**
     * Writes the face as {@link Hkil.parse} reads it, `(1-100)`, a minus sign for the overbar, with
     * commas where an index has more than one digit, `(10,-10,0,0)`.
     *
     * @example
     * ```ts
     * import { Hkil } from 'symcrys';
     *
     * new Hkil(10, -10, 0, 0).toString(); // => '(10,-10,0,0)'
     * ```
     */
    toString(): string;
    /**
     * Whether the two have the same indices; (2-200) and (1-100) have not.
     *
     * @throws TypeError where `other` is no `Hkil`.
     * @example
     * ```ts
     * import { Hkil } from 'symcrys';
     *
     * new Hkil(1, -1, 0, 0).equals(Hkil.parse('(1-100)')); // => true
     * ```
     */
    equals(other: Hkil): boolean;
    /**
     * The face by its three Miller indices (hkl), which are the four without i.
     *
     * @example
     * ```ts
     * import { Hkil } from 'symcrys';
     *
     * new Hkil(1, 0, -1, 0).toHkl().toString(); // => '(100)'
     * ```
     */
    toHkl(): Hkl;
}
/**
 * A direction of hexagonal axes by its four indices [uvtw], with t = −(u + v).
 *
 * They are in general not the three indices with a fourth: [100] is [2-1-10]
 * ({@link Uvw.toUvtw}). They need not be the smallest integers; [2-1-10] and [4-2-20] are different
 * values of the same direction. [0000] is a value, but a question that needs a direction refuses
 * it. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/point-groups.html#directions-and-faces | Directions and faces}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#directions-and-faces | Directions and faces}.
 *
 * @example
 * ```ts
 * import { Uvtw } from 'symcrys';
 *
 * const direction = new Uvtw(2, -1, -1, 0);
 * direction.toString(); // => '[2-1-10]'
 * direction.toUvw().toString(); // => '[100]'
 * ```
 */
export declare class Uvtw {
    #private;
    /**
     * The direction of the indices u, v, t, w.
     *
     * @throws TypeError where an index is no integer; a {@link SymcrysError} of the kind
     * `InvalidInput` where t is not −(u + v), `Overflow` for an index beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { Uvtw } from 'symcrys';
     *
     * new Uvtw(1, 1, -2, 3).toString(); // => '[11-23]'
     * ```
     */
    constructor(u: number, v: number, t: number, w: number);
    /**
     * Reads `[2-1-10]`, `[2 -1 -1 0]` or `[20,-10,-10,0]`.
     *
     * @throws TypeError where `text` is no string; a {@link SymcrysError} of the kind `Parse` for any
     * other text, `InvalidInput` for four indices with t not −(u + v).
     * @example
     * ```ts
     * import { Uvtw } from 'symcrys';
     *
     * Uvtw.parse('[2 -1 -1 0]').indices(); // => [2, -1, -1, 0]
     * ```
     */
    static parse(text: string): Uvtw;
    /**
     * Compares two directions by their first index, then by the next: -1, 0 or 1.
     *
     * @throws TypeError where `a` or `b` is no `Uvtw`.
     * @example
     * ```ts
     * import { Uvtw } from 'symcrys';
     *
     * Uvtw.compare(new Uvtw(2, -1, -1, 0), new Uvtw(2, -1, -1, 0)); // => 0
     * ```
     */
    static compare(a: Uvtw, b: Uvtw): -1 | 0 | 1;
    /**
     * Reads the JSON form that {@link Uvtw.toJSON} writes, `{ indices }`.
     *
     * @throws TypeError where `json` is no object or an index no integer; a `RangeError` for other
     * than four indices; the errors of the constructor.
     * @example
     * ```ts
     * import { Uvtw } from 'symcrys';
     *
     * Uvtw.fromJSON({ indices: [2, -1, -1, 0] }).toString(); // => '[2-1-10]'
     * ```
     */
    static fromJSON(json: unknown): Uvtw;
    /**
     * The indices u, v, t, w.
     *
     * @example
     * ```ts
     * import { Uvtw } from 'symcrys';
     *
     * new Uvtw(2, -1, -1, 0).indices(); // => [2, -1, -1, 0]
     * ```
     */
    indices(): readonly number[];
    /**
     * The JSON form, the indices, which {@link Uvtw.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { Uvtw } from 'symcrys';
     *
     * JSON.stringify(new Uvtw(2, -1, -1, 0)); // => '{"indices":[2,-1,-1,0]}'
     * ```
     */
    toJSON(): {
        indices: readonly number[];
    };
    /**
     * Writes the direction as {@link Uvtw.parse} reads it, `[2-1-10]`, a minus sign for the overbar,
     * with commas where an index has more than one digit, `[20,-10,-10,0]`.
     *
     * @example
     * ```ts
     * import { Uvtw } from 'symcrys';
     *
     * String(new Uvtw(-1, 2, -1, 0)); // => '[-12-10]'
     * ```
     */
    toString(): string;
    /**
     * Whether the two have the same indices; [2-1-10] and [4-2-20] have not.
     *
     * @throws TypeError where `other` is no `Uvtw`.
     * @example
     * ```ts
     * import { Uvtw } from 'symcrys';
     *
     * new Uvtw(2, -1, -1, 0).equals(new Uvtw(4, -2, -2, 0)); // => false
     * ```
     */
    equals(other: Uvtw): boolean;
    /**
     * The direction by its three indices [uvw], in the smallest integers: [u − t, v − t, w] divided
     * by their greatest common divisor.
     *
     * @throws a {@link SymcrysError} of the kind `ZeroVector` for [0000], `Overflow` where an index
     * of the result is beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { Uvtw } from 'symcrys';
     *
     * new Uvtw(1, 1, -2, 0).toUvw().toString(); // => '[110]'
     * ```
     */
    toUvw(): Uvw;
}
/** The text and the dimension of symbolic Miller indices the crate wrote next. */
export declare function readSymbolic(r: Flat): SymbolicParts;
/**
 * One Miller index in letters, such as `2k-h`: a sum of the letters h, k, l with integer
 * coefficients, and of an integer constant.
 *
 * The indices of the faces of a crystal form are written so ({@link SymbolicIndices}). In the plane
 * the letters are h and k, on a line h; the index i of hexagonal axes is −h−k. Two indices are
 * equal where their coefficients and constants are, in whatever order the terms were written.
 * Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/point-groups.html#crystal-forms | Crystal forms}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#coordinates-with-letters | Coordinates with letters}.
 *
 * @example
 * ```ts
 * import { Hkl, SymbolicIndex } from 'symcrys';
 *
 * const form = SymbolicIndex.parse('2k-h', 3);
 * form.coefficients(); // => [-1, 2, 0]
 * form.constant(); // => 0
 * form.value(new Hkl(1, 2, 3)); // => 3
 * ```
 */
export declare class SymbolicIndex {
    #private;
    /**
     * The index of its coefficients of h, k, l, one to three integers, and its constant:
     * `new SymbolicIndex([-1, 2, 0], 0)` is `2k-h`.
     *
     * @throws TypeError where `coefficients` is no array or a coefficient or the constant no integer;
     * a `RangeError` for no coefficient or more than three; a {@link SymcrysError} of the kind
     * `Overflow` for a coefficient or the constant beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { SymbolicIndex } from 'symcrys';
     *
     * new SymbolicIndex([-1, -1, 0], 0).toString(); // => '-h-k'
     * new SymbolicIndex([0, 0], 1).toString(); // => '1'
     * new SymbolicIndex([-2], 1).toString(); // => '1-2h'
     * ```
     */
    constructor(coefficients: readonly number[], constant: number);
    /**
     * Reads an index of the dimension, 1, 2 or 3, as {@link SymbolicIndex.toString} writes it,
     * `2k-h`, with the terms in any order, `-h+2k`, and with `i` for −h−k in space and in the plane;
     * without spaces.
     *
     * @throws TypeError where `text` is no string or `dimension` no integer; a `RangeError` for a
     * dimension other than 1, 2 and 3; a {@link SymcrysError} of the kind `Parse` for any other text,
     * among them one with a letter of another dimension, `Overflow` for a number that does not fit.
     * @example
     * ```ts
     * import { SymbolicIndex } from 'symcrys';
     *
     * SymbolicIndex.parse('i', 3).toString(); // => '-h-k'
     * SymbolicIndex.parse('i', 2).coefficients(); // => [-1, -1]
     * SymbolicIndex.parse('-2h', 1).coefficients(); // => [-2]
     * ```
     */
    static parse(text: string, dimension: number): SymbolicIndex;
    /**
     * The index 0 of a dimension, 1, 2 or 3, without letters and constant.
     *
     * @throws TypeError where `dimension` is no integer; a `RangeError` for a dimension other than 1,
     * 2 and 3.
     * @example
     * ```ts
     * import { SymbolicIndex } from 'symcrys';
     *
     * SymbolicIndex.default(3).toString(); // => '0'
     * SymbolicIndex.default(2).coefficients(); // => [0, 0]
     * ```
     */
    static default(dimension: number): SymbolicIndex;
    /**
     * Reads the JSON form that {@link SymbolicIndex.toJSON} writes, `{ coefficients, constant }`.
     *
     * @throws TypeError where `json` is no object, `coefficients` no array or a coefficient or the
     * constant no integer; the errors of the constructor.
     * @example
     * ```ts
     * import { SymbolicIndex } from 'symcrys';
     *
     * SymbolicIndex.fromJSON({ coefficients: [2, 0, 0], constant: 0 }).toString(); // => '2h'
     * SymbolicIndex.fromJSON({ coefficients: [1], constant: -1 }).toString(); // => 'h-1'
     * ```
     */
    static fromJSON(json: unknown): SymbolicIndex;
    /**
     * The coefficients of h, k, l, as many as the dimension.
     *
     * @example
     * ```ts
     * import { SymbolicIndex } from 'symcrys';
     *
     * SymbolicIndex.parse('-2h+1', 3).coefficients(); // => [-2, 0, 0]
     * ```
     */
    coefficients(): readonly number[];
    /**
     * The constant.
     *
     * @example
     * ```ts
     * import { SymbolicIndex } from 'symcrys';
     *
     * SymbolicIndex.parse('-2h+1', 3).constant(); // => 1
     * ```
     */
    constant(): number;
    /**
     * The index for given values of the letters, those of a face or an edge: 3 for `2k-h` and (123).
     *
     * @throws TypeError where `values` is no `Hkl`; a `RangeError` for values of another dimension; a
     * {@link SymcrysError} of the kind `Overflow` where the index does not fit.
     * @example
     * ```ts
     * import { Hkl, SymbolicIndex } from 'symcrys';
     *
     * SymbolicIndex.parse('-h-k', 3).value(new Hkl(1, 2, 3)); // => -3
     * SymbolicIndex.parse('i', 2).value(new Hkl(5, 2)); // => -7
     * ```
     */
    value(values: Hkl): number;
    /**
     * The JSON form, the coefficients and the constant, which {@link SymbolicIndex.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { SymbolicIndex } from 'symcrys';
     *
     * JSON.stringify(SymbolicIndex.parse('2k-h', 3)); // => '{"coefficients":[-1,2,0],"constant":0}'
     * ```
     */
    toJSON(): {
        coefficients: readonly number[];
        constant: number;
    };
    /**
     * Writes the terms with a positive coefficient first, then those with a negative one, each in the
     * order h, k, l with the constant last: `2k-h`, `-h-k`, `1-2h`; `0` without terms.
     * {@link SymbolicIndex.parse} reads it.
     *
     * @example
     * ```ts
     * import { SymbolicIndex } from 'symcrys';
     *
     * new SymbolicIndex([-1, 2, 0], 0).toString(); // => '2k-h'
     * ```
     */
    toString(): string;
    /**
     * Whether the two have the same coefficients and the same constant; indices of different
     * dimensions never have.
     *
     * @throws TypeError where `other` is no `SymbolicIndex`.
     * @example
     * ```ts
     * import { SymbolicIndex } from 'symcrys';
     *
     * SymbolicIndex.parse('i', 3).equals(SymbolicIndex.parse('-h-k', 3)); // => true
     * SymbolicIndex.parse('h', 2).equals(SymbolicIndex.parse('h', 3)); // => false
     * ```
     */
    equals(other: SymbolicIndex): boolean;
}
/**
 * The Miller indices of a face in letters, such as `h,0,l`: the face for every value of h, k and l,
 * as the faces of a crystal form are written.
 *
 * A face has three indices, or four, `h,k,i,l`, of hexagonal axes, the third i = −(h + k). In the
 * plane an edge has two, `h,k`, or three, `h,k,i`, and on a line there is one, `h`. Given with a
 * crystal form, or made from a text by {@link SymbolicIndices.parse}. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/point-groups.html#crystal-forms | Crystal forms}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#coordinates-with-letters | Coordinates with letters}.
 *
 * @example
 * ```ts
 * import { SymbolicIndices } from 'symcrys';
 *
 * const indices = SymbolicIndices.parse('h,k,i,l', 3);
 * indices.hasI(); // => true
 * indices.indices().map(String); // => ['h', 'k', 'l']
 * ```
 */
export declare class SymbolicIndices {
    #private;
    private constructor();
    /**
     * Reads the indices of the dimension, 1, 2 or 3, separated by commas, `h,0,l`, with white space
     * around the commas: as many as the dimension, or one more, i third, for hexagonal axes,
     * `h,k,i,l` or `h,h,-2h,l`. This third index is the negative sum of the first two; the letter
     * `i` is −h−k.
     *
     * @throws TypeError where `text` is no string or `dimension` no integer; a `RangeError` for a
     * dimension other than 1, 2 and 3; a {@link SymcrysError} of the kind `Parse` for any other text,
     * `InvalidInput` for indices of hexagonal axes whose third is not the negative sum of the first
     * two, `Overflow` for a number that does not fit.
     * @example
     * ```ts
     * import { SymbolicIndices } from 'symcrys';
     *
     * SymbolicIndices.parse('h, h, -2h, l', 3).toString(); // => 'h,h,-2h,l'
     * SymbolicIndices.parse('h,k,i', 2).hasI(); // => true
     * ```
     */
    static parse(text: string, dimension: number): SymbolicIndices;
    /**
     * Reads the JSON form that {@link SymbolicIndices.toJSON} writes, `{ text, dimension }`.
     *
     * @throws TypeError where `json` is no object; the errors of {@link SymbolicIndices.parse}.
     * @example
     * ```ts
     * import { SymbolicIndices } from 'symcrys';
     *
     * SymbolicIndices.fromJSON({ text: 'h,0,l', dimension: 3 }).toString(); // => 'h,0,l'
     * ```
     */
    static fromJSON(json: unknown): SymbolicIndices;
    /**
     * The indices h, k, l, in the plane h, k, on a line h; the index i of hexagonal axes is given by
     * {@link SymbolicIndices.i}.
     *
     * @example
     * ```ts
     * import { SymbolicIndices } from 'symcrys';
     *
     * SymbolicIndices.parse('h,0,l', 3).indices().map(String); // => ['h', '0', 'l']
     * ```
     */
    indices(): readonly SymbolicIndex[];
    /**
     * Whether the indices are those of hexagonal axes, with i: `h,k,i,l` or, in the plane, `h,k,i`.
     *
     * @example
     * ```ts
     * import { SymbolicIndices } from 'symcrys';
     *
     * SymbolicIndices.parse('h,k,l', 3).hasI(); // => false
     * ```
     */
    hasI(): boolean;
    /**
     * The index i of hexagonal axes, the third index, such as `-2h` of `h,h,-2h,l`; `undefined` for
     * indices without it.
     *
     * @example
     * ```ts
     * import { SymbolicIndices } from 'symcrys';
     *
     * SymbolicIndices.parse('h,k,i,l', 3).i()?.toString(); // => '-h-k'
     * SymbolicIndices.parse('h,k,l', 3).i(); // => undefined
     * ```
     */
    i(): SymbolicIndex | undefined;
    /**
     * The face for given values of the letters: (103) for `h,0,l` and (123).
     *
     * A letter that does not occur is ignored. The indices are not reduced to coprime ones. With some
     * values, such as h = k, the face can lie on a more special position than the letters say; this
     * is not checked.
     *
     * @throws TypeError where `values` is no `Hkl`; a `RangeError` for values of another dimension; a
     * {@link SymcrysError} of the kind `InvalidInput` for values with which every index is zero,
     * which is no face, `Overflow` where an index is beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { Hkl, SymbolicIndices } from 'symcrys';
     *
     * SymbolicIndices.parse('h,0,l', 3).substitute(new Hkl(1, 2, 3)).toString(); // => '(103)'
     * ```
     */
    substitute(values: Hkl): Hkl;
    /**
     * The JSON form, the text and the dimension, which {@link SymbolicIndices.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { SymbolicIndices } from 'symcrys';
     *
     * JSON.stringify(SymbolicIndices.parse('h,k,i,l', 3)); // => '{"text":"h,k,i,l","dimension":3}'
     * ```
     */
    toJSON(): {
        text: string;
        dimension: number;
    };
    /**
     * Writes the indices separated by commas, i third, `h,0,l`, `h,k,i,l`, `h,h,-2h,l`, which
     * {@link SymbolicIndices.parse} reads.
     *
     * The index i is written `i` where it is −h−k, and `-i` where it is h+k.
     *
     * @example
     * ```ts
     * import { SymbolicIndices } from 'symcrys';
     *
     * SymbolicIndices.parse('h,k,-h-k,l', 3).toString(); // => 'h,k,i,l'
     * ```
     */
    toString(): string;
    /**
     * Whether the two are the same indices; indices of different dimensions never are.
     *
     * @throws TypeError where `other` is no `SymbolicIndices`.
     * @example
     * ```ts
     * import { SymbolicIndices } from 'symcrys';
     *
     * const a = SymbolicIndices.parse('h,k,i,l', 3);
     * a.equals(SymbolicIndices.parse('h,k,-h-k,l', 3)); // => true
     * ```
     */
    equals(other: SymbolicIndices): boolean;
}
/** The directions in letters that the crate wrote next, by their text and dimension. */
export declare function readDirections(r: Flat): SymbolicDirection;
/**
 * Lattice directions in letters, such as `[u,2u,w]`: every direction that values of u, v and w
 * give, here those of a plane; or one direction in numbers, `[001]`.
 *
 * The nonpolar directions of a class are given so ({@link Setting.nonpolarDirections}). An index is
 * a sum of the letters with integer coefficients, `2u` or `u-v`. In the plane the letters are u and
 * v, on a line u. Given with a setting, or made from a text by {@link SymbolicDirection.parse}.
 * Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/point-groups.html#polar-directions | Polar directions}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#coordinates-with-letters | Coordinates with letters}.
 *
 * @example
 * ```ts
 * import { SymbolicDirection, Uvw } from 'symcrys';
 *
 * // The directions normal to the twofold axis [100] of quartz, on hexagonal axes.
 * const plane = SymbolicDirection.parse('[u2uw]', 3);
 * plane.toString(); // => '[u,2u,w]'
 * plane.contains(new Uvw(1, 2, 3)); // => true
 * ```
 */
export declare class SymbolicDirection {
    #private;
    private constructor();
    /**
     * Reads directions of the dimension, 1, 2 or 3: the indices in brackets, separated by commas,
     * `[u,2u,w]`, or side by side as print writes them, `[u2uw]`, with a minus sign for the overbar;
     * a single direction as an {@link Uvw} is written.
     *
     * @throws TypeError where `text` is no string or `dimension` no integer; a `RangeError` for a
     * dimension other than 1, 2 and 3; a {@link SymcrysError} of the kind `Parse` for any other text,
     * among them one with letters and a number other than 0, `ZeroVector` where every index is zero,
     * `Overflow` for a coefficient that does not fit.
     * @example
     * ```ts
     * import { SymbolicDirection } from 'symcrys';
     *
     * SymbolicDirection.parse('[-u0w]', 3).toString(); // => '[-u,0,w]'
     * SymbolicDirection.parse('[1-10]', 3).toString(); // => '[1-10]'
     * ```
     */
    static parse(text: string, dimension: number): SymbolicDirection;
    /**
     * Reads the JSON form that {@link SymbolicDirection.toJSON} writes, `{ text, dimension }`.
     *
     * @throws TypeError where `json` is no object; the errors of {@link SymbolicDirection.parse}.
     * @example
     * ```ts
     * import { SymbolicDirection } from 'symcrys';
     *
     * SymbolicDirection.fromJSON({ text: '[u,v,0]', dimension: 3 }).toString(); // => '[u,v,0]'
     * ```
     */
    static fromJSON(json: unknown): SymbolicDirection;
    /**
     * The coefficients of u, v, w in each index, a row for each index. Every one is zero for a single
     * direction.
     *
     * @example
     * ```ts
     * import { SymbolicDirection } from 'symcrys';
     *
     * SymbolicDirection.parse('[u,2u,w]', 3).coefficients(); // => [[1, 0, 0], [2, 0, 0], [0, 0, 1]]
     * ```
     */
    coefficients(): readonly (readonly number[])[];
    /**
     * The direction where it is a single one, without letters; `undefined` for directions in letters.
     *
     * @example
     * ```ts
     * import { SymbolicDirection } from 'symcrys';
     *
     * SymbolicDirection.parse('[010]', 3).single()?.toString(); // => '[010]'
     * SymbolicDirection.parse('[u,v,0]', 3).single(); // => undefined
     * ```
     */
    single(): Uvw | undefined;
    /**
     * Whether a direction is one of these, or a multiple of one, its opposite among them.
     *
     * @throws TypeError where `direction` is no `Uvw`; a `RangeError` for a direction of another
     * dimension; a {@link SymcrysError} of the kind `ZeroVector` for the direction with every index
     * zero.
     * @example
     * ```ts
     * import { SymbolicDirection, Uvw } from 'symcrys';
     *
     * // The directions normal to a sixfold axis.
     * const plane = SymbolicDirection.parse('[u,v,0]', 3);
     * [plane.contains(new Uvw(2, -1, 0)), plane.contains(new Uvw(1, 0, 1))]; // => [true, false]
     * ```
     */
    contains(direction: Uvw): boolean;
    /**
     * The direction for given values of the letters: [123] for `[u,2u,w]` and u = 1, w = 3.
     *
     * A letter that does not occur is ignored, and a single direction is given as it is. The indices
     * are not reduced to coprime ones.
     *
     * @throws TypeError where `values` is no `Uvw`; a `RangeError` for values of another dimension; a
     * {@link SymcrysError} of the kind `InvalidInput` for values with which every index is zero,
     * which is no direction, `Overflow` where an index is beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { SymbolicDirection, Uvw } from 'symcrys';
     *
     * SymbolicDirection.parse('[u,-u,w]', 3).substitute(new Uvw(1, 9, 2)).toString(); // => '[1-12]'
     * ```
     */
    substitute(values: Uvw): Uvw;
    /**
     * The JSON form, the text and the dimension, which {@link SymbolicDirection.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { SymbolicDirection } from 'symcrys';
     *
     * JSON.stringify(SymbolicDirection.parse('[uv0]', 3)); // => '{"text":"[u,v,0]","dimension":3}'
     * ```
     */
    toJSON(): {
        text: string;
        dimension: number;
    };
    /**
     * Writes the indices in brackets, separated by commas where there are letters, `[u,2u,w]`, and a
     * single direction as an {@link Uvw} is written; {@link SymbolicDirection.parse} reads it.
     *
     * @example
     * ```ts
     * import { SymbolicDirection } from 'symcrys';
     *
     * SymbolicDirection.parse('[0vw]', 3).toString(); // => '[0,v,w]'
     * ```
     */
    toString(): string;
    /**
     * Whether the two are written alike; directions of different dimensions never are.
     *
     * @throws TypeError where `other` is no `SymbolicDirection`.
     * @example
     * ```ts
     * import { SymbolicDirection } from 'symcrys';
     *
     * const a = SymbolicDirection.parse('[u,v,0]', 3);
     * a.equals(SymbolicDirection.parse('[uv0]', 3)); // => true
     * a.equals(SymbolicDirection.parse('[2u,v,0]', 3)); // => false
     * ```
     */
    equals(other: SymbolicDirection): boolean;
}
