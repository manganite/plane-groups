import type { Hkl, Uvw } from './indices.js';
import type { PointOp } from './operations.js';
import type { Rational } from './rational.js';
/** The input of the rows `basis` of a basis, named `name`, an argument of `operation`. */
export declare function basisInput(basis: unknown, name: string, operation: string): Float64Array;
/**
 * A direction in a lattice: a {@link Uvw}, or a vector by its coefficients in the basis.
 *
 * The basis is a, b, c in space, a and b in the plane, a on the line. The vector is exact, an array
 * of {@link Rational}, or in floating point, an array of numbers.
 *
 * @example
 * ```ts
 * import { LatticeBasis, Rational, Uvw } from 'symcrys';
 * import type { DirectVector } from 'symcrys';
 *
 * const cubic = new LatticeBasis([[2, 0, 0], [0, 2, 0], [0, 0, 2]]);
 * const half = new Rational(1, 2);
 * const kinds: DirectVector[] = [new Uvw(1, 0, 0), [half, Rational.ZERO, Rational.ZERO], [0.5, 0, 0]];
 * kinds.map((u) => cubic.direction(u)); // => [[1, 0, 0], [1, 0, 0], [1, 0, 0]]
 * ```
 */
export type DirectVector = Uvw | readonly Rational[] | readonly number[];
/**
 * A face, or its normal: an {@link Hkl}, or a vector by its coefficients in the reciprocal basis.
 *
 * The reciprocal basis is a*, b*, c* in space, a* and b* in the plane, a* on the line. The vector
 * is exact, an array of {@link Rational}, or in floating point, an array of numbers.
 *
 * @example
 * ```ts
 * import { Hkl, LatticeBasis } from 'symcrys';
 * import type { ReciprocalVector } from 'symcrys';
 *
 * const cubic = new LatticeBasis([[2, 0, 0], [0, 2, 0], [0, 0, 2]]);
 * const kinds: ReciprocalVector[] = [new Hkl(0, 0, 1), [0, 0, 3]];
 * kinds.map((h) => cubic.faceNormal(h)); // => [[0, 0, 1], [0, 0, 1]]
 * ```
 */
export type ReciprocalVector = Hkl | readonly Rational[] | readonly number[];
/**
 * A basis of a lattice in Cartesian coordinates, its edge vectors the columns of a matrix.
 *
 * The edge vectors are a, b, c in space, a and b in the plane, a on the line. The basis gives the
 * metric tensor, the volume of the cell, the reciprocal basis, the Cartesian vectors of directions
 * and of the normals of faces, the coefficients of a Cartesian vector, the angles between
 * directions and between faces, the parameters of the cell, and which operations are symmetries of
 * the lattice. The lattice is the one the basis spans; the basis of a centred cell spans the
 * lattice of its corners alone. Lengths are in the unit of the caller. Made from its matrix, from
 * the parameters of a cell ({@link CellParameters.latticeBasis}) or for a setting ({@link
 * Setting.latticeBasis}). Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/lattices.html#the-basis-of-a-lattice | The basis of a lattice}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#cartesian-axes-and-the-reciprocal-lattice | Cartesian axes and the reciprocal lattice}, {@link https://manganite.github.io/symcrys/conventions.html#tolerances | Tolerances}.
 *
 * @example
 * ```ts
 * import { LatticeBasis, Uvw } from 'symcrys';
 *
 * const cubic = new LatticeBasis([[2, 0, 0], [0, 2, 0], [0, 0, 2]]);
 * cubic.metric(); // => [[4, 0, 0], [0, 4, 0], [0, 0, 4]]
 * cubic.angleBetweenDirections(new Uvw(1, 1, 0), new Uvw(1, 0, 0)); // => 45
 * ```
 */
export declare class LatticeBasis {
    #private;
    /**
     * The basis whose edge vectors are the columns of the matrix `basis`.
     *
     * @throws TypeError where `basis` is no array of rows or an entry no number; a `RangeError` for a
     * matrix that is not square of 1, 2 or 3 rows; a {@link SymcrysError} of the kind `Singular` for
     * a zero edge vector, for edge vectors on one line or in one plane, or so nearly that V/(abc) is
     * at most 10⁻⁶ (`tolerances.FLAT_CELL_RATIO`), `NotFinite` for an entry that is not finite,
     * `OutOfRange` for an edge longer than the largest `number`.
     * @example
     * ```ts
     * import { LatticeBasis } from 'symcrys';
     *
     * new LatticeBasis([[3, 0], [0, 4]]).basis(); // => [[3, 0], [0, 4]]
     * ```
     */
    constructor(basis: readonly (readonly number[])[]);
    /**
     * Reads the JSON form that {@link LatticeBasis.toJSON} writes, `{ basis }`.
     *
     * @throws TypeError where `json` is no object; the errors of the constructor.
     * @example
     * ```ts
     * import { LatticeBasis } from 'symcrys';
     *
     * LatticeBasis.fromJSON({ basis: [[1, 0], [0, 2]] }).basis(); // => [[1, 0], [0, 2]]
     * ```
     */
    static fromJSON(json: unknown): LatticeBasis;
    /**
     * The edge vectors, the columns of a Cartesian matrix.
     *
     * @example
     * ```ts
     * import { LatticeBasis } from 'symcrys';
     *
     * new LatticeBasis([[1, 0, 0], [0, 1, 0], [0, 0, 1]]).basis()[2]; // => [0, 0, 1]
     * ```
     */
    basis(): readonly (readonly number[])[];
    /**
     * The metric tensor G: the scalar products of the edge vectors, gᵢⱼ = aᵢ · aⱼ.
     *
     * @throws a {@link SymcrysError} of the kind `OutOfRange` for an entry too large for a `number`,
     * or one not zero that a `number` rounds to zero.
     * @example
     * ```ts
     * import { LatticeBasis } from 'symcrys';
     *
     * new LatticeBasis([[2, 1, 0], [0, 3, 1], [0, 0, 4]]).metric(); // => [[4, 2, 0], [2, 10, 3], [0, 3, 17]]
     * ```
     */
    metric(): readonly (readonly number[])[];
    /**
     * The volume V of the cell, in the plane its area, on a line its length: positive, whatever the
     * handedness of the basis, in the unit of length cubed (squared in the plane).
     *
     * Over the product of the edge lengths, V/(abc), it says how flat the cell is: 1 for perpendicular
     * edges, 0 for edges in one plane. This is the volume where the edges have the length 1.
     *
     * @throws a {@link SymcrysError} of the kind `OutOfRange` for a volume too large for a `number`, or
     * so small that a `number` rounds it to zero.
     * @example
     * ```ts
     * import { CellParameters } from 'symcrys';
     *
     * // The primitive cell of a lattice cF, a = b = c and all angles 60°: V/(abc) is √2/2.
     * const primitive = new CellParameters({ a: 1, b: 1, c: 1, alpha: 60, beta: 60, gamma: 60 });
     * primitive.latticeBasis().volume().toFixed(4); // => '0.7071'
     * ```
     */
    volume(): number;
    /**
     * The reciprocal basis: its vectors a*, b*, c*, the columns of a Cartesian matrix, with
     * aᵢ · a*ⱼ = 1 for i = j and 0 otherwise, without the factor 2π.
     *
     * @throws a {@link SymcrysError} of the kind `OutOfRange` for an entry beyond the range of
     * `number`.
     * @example
     * ```ts
     * import { LatticeBasis } from 'symcrys';
     *
     * new LatticeBasis([[2, 0], [0, 4]]).reciprocal(); // => [[0.5, 0], [0, 0.25]]
     * ```
     */
    reciprocal(): readonly (readonly number[])[];
    /**
     * The Cartesian unit vector along a direction [uvw].
     *
     * The direction is a {@link Uvw} or a vector by its coefficients in the basis, exact or in
     * floating point.
     *
     * @throws TypeError where `uvw` is no {@link DirectVector}; a `RangeError` for a vector of
     * another dimension; a {@link SymcrysError} of the kind `NotFinite` for a coefficient that is
     * not finite, `ZeroVector` for the zero vector.
     * @example
     * ```ts
     * import { LatticeBasis, Uvw } from 'symcrys';
     *
     * new LatticeBasis([[2, 0], [0, 2]]).direction(new Uvw(3, 4)); // => [0.6, 0.8]
     * ```
     */
    direction(uvw: DirectVector): readonly number[];
    /**
     * The Cartesian unit vector normal to a face (hkl), along h a* + k b* + l c*.
     *
     * The face is an {@link Hkl} or a vector by its coefficients in the reciprocal basis, exact or in
     * floating point.
     *
     * @throws TypeError where `hkl` is no {@link ReciprocalVector}; a `RangeError` for a vector of
     * another dimension; a {@link SymcrysError} of the kind `NotFinite` for a coefficient that is
     * not finite, `ZeroVector` for the zero vector.
     * @example
     * ```ts
     * import { Hkl, LatticeBasis } from 'symcrys';
     *
     * new LatticeBasis([[1, 0], [0, 1]]).faceNormal(new Hkl(0, -1)); // => [0, -1]
     * ```
     */
    faceNormal(hkl: ReciprocalVector): readonly number[];
    /**
     * The coefficients u, v, w of a Cartesian vector in the basis, with the vector u a + v b + w c: the
     * way back from {@link LatticeBasis.direction}.
     *
     * They are those of the vector with its length, in general no integers. As a {@link DirectVector}
     * they give the direction of the vector again, unless it is zero, and they are the coordinates of
     * the point at the end of the vector from the origin. A coefficient that vanishes can be left as
     * a rounding error.
     *
     * @throws TypeError where `vector` is no array of numbers; a `RangeError` for a vector of another
     * dimension; a {@link SymcrysError} of the kind `NotFinite` for a component that is not finite,
     * `OutOfRange` for a coefficient beyond the range of a `number`, or one not zero that would round to
     * zero.
     * @example
     * ```ts
     * import { LatticeBasis } from 'symcrys';
     *
     * // (4, 4, 10) = 3/2 a + b + 2 c.
     * const basis = new LatticeBasis([[2, 1, 0], [0, 4, 0], [0, 0, 5]]);
     * basis.directCoefficients([4, 4, 10]); // => [1.5, 1, 2]
     * ```
     */
    directCoefficients(vector: readonly number[]): readonly number[];
    /**
     * The coefficients h, k, l of a Cartesian vector in the reciprocal basis, with the vector
     * h a* + k b* + l c*: the way back from {@link LatticeBasis.faceNormal}.
     *
     * They are the scalar products of the vector with a, b and c, in general no integers, as for
     * {@link LatticeBasis.directCoefficients}. As a {@link ReciprocalVector} they give the direction of
     * the vector again, the normal of a face, unless it is zero.
     *
     * @throws The errors of {@link LatticeBasis.directCoefficients}.
     * @example
     * ```ts
     * import { LatticeBasis } from 'symcrys';
     *
     * new LatticeBasis([[2, 0], [0, 4]]).reciprocalCoefficients([0.5, 0.75]); // => [1, 3]
     * ```
     */
    reciprocalCoefficients(vector: readonly number[]): readonly number[];
    /**
     * The angle between two directions in degrees, from 0° to 180°.
     *
     * Each is given as for {@link LatticeBasis.direction}. An angle within the rounding error of a
     * multiple of 30° or 45°, at most 3.7·10⁻⁶°, is that multiple exactly: 90, not 89.99999999999999.
     * In a cell that is nearly flat, or with edges below about 10⁻³⁰⁹, it may stay as computed.
     *
     * @throws TypeError where `u` or `v` is no {@link DirectVector}; a `RangeError` for a vector of
     * another dimension; a {@link SymcrysError} of the kind `NotFinite` or `ZeroVector`.
     * @example
     * ```ts
     * import { CellParameters, Uvw } from 'symcrys';
     *
     * const hexagonal = new CellParameters({ a: 1, b: 1, c: 1, alpha: 90, beta: 90, gamma: 120 });
     * const lattice = hexagonal.latticeBasis();
     * lattice.angleBetweenDirections(new Uvw(1, 0, 0), new Uvw(0, 0, 1)); // => 90
     * lattice.angleBetweenDirections(new Uvw(1, 0, 0), new Uvw(0, 1, 0)); // => 120
     * ```
     */
    angleBetweenDirections(u: DirectVector, v: DirectVector): number;
    /**
     * The angle between the normals of two faces in degrees, from 0° to 180°: 180° minus the interior
     * angle between the faces.
     *
     * Each face is given as for {@link LatticeBasis.faceNormal}. Multiples of 30° and 45° are exact,
     * as for {@link LatticeBasis.angleBetweenDirections}.
     *
     * @throws TypeError where `h1` or `h2` is no {@link ReciprocalVector}; a `RangeError` for a
     * vector of another dimension; a {@link SymcrysError} of the kind `NotFinite` or `ZeroVector`.
     * @example
     * ```ts
     * import { CellParameters, Hkl } from 'symcrys';
     *
     * const hexagonal = new CellParameters({ a: 1, b: 1, c: 1, alpha: 90, beta: 90, gamma: 120 });
     * hexagonal.latticeBasis().angleBetweenFaces(new Hkl(1, 0, 0), new Hkl(0, 1, 0)); // => 60
     * ```
     */
    angleBetweenFaces(h1: ReciprocalVector, h2: ReciprocalVector): number;
    /**
     * Which operations of a list are symmetries of the lattice, within a tolerance: their indices in
     * the list, counted from 0 and ascending.
     *
     * An operation is a symmetry where it keeps the lengths and angles of the cell, WᵀGW = G for its
     * matrix W and the metric tensor G. The `tolerance`, 10⁻⁵ (`EPSILON`) where it is not given,
     * bounds the magnitude of the entries of RᵀR − 1, with R the operation in Cartesian coordinates.
     * Time reversal plays no role; an operation with a translation is passed by its linear part.
     *
     * A measured cell may need a larger tolerance: at 0.001, two edges at 90° or 120° that an
     * operation exchanges may differ by 0.04 %, or an angle that it fixes at 90° by
     * 0.02°, where nothing else deviates. Otherwise a tolerance of six times the largest deviation,
     * that of an angle in radians, takes the conventional cell, on hexagonal axes for a rhombohedral
     * lattice and with a monoclinic angle of at most 135°; in the plane four times are enough.
     *
     * The lattice is the one the basis spans: for the basis of a centred cell, whether an operation
     * also maps the centring onto itself is not asked.
     *
     * @throws TypeError where an operation is no `SymOp`, or the list mixes operations with and
     * without time reversal or holds one with a translation; a `RangeError` for an operation of
     * another dimension; a {@link SymcrysError} of the kind `InvalidTolerance` for a tolerance that
     * is not above 0 and below 1 (`tolerances.METRIC_TENSORS_TOLERANCE_BOUND`), `NotClosed` where two
     * operations of the list are symmetries within the tolerance, but their product, also in the
     * list, is not: with this tolerance the answer is no group. The error says how much the product
     * distorts the cell.
     * @example
     * ```ts
     * import { CrystalClass, LatticeBasis } from 'symcrys';
     *
     * // A tetragonal lattice keeps the 16 operations of 4/mmm of the 48 of m-3m.
     * const tetragonal = new LatticeBasis([[1, 0, 0], [0, 1, 0], [0, 0, 2]]);
     * tetragonal.operationsInBravaisGroup(CrystalClass.of('m-3m').standardSetting().operations()).length; // => 16
     * ```
     */
    operationsInBravaisGroup(operations: readonly PointOp[], options?: {
        readonly tolerance?: number | undefined;
    }): readonly number[];
    operationsInBravaisGroup(operations: readonly PointOp[] | readonly PointOp<boolean>[], options?: {
        readonly tolerance?: number | undefined;
    }): readonly number[];
    /**
     * The parameters of the cell of the basis, edge lengths and angles in degrees, whatever its
     * orientation and handedness: {@link CellParameters} of space, {@link PlaneCellParameters} of the
     * plane.
     *
     * Multiples of 30° and 45° are exact, as for {@link LatticeBasis.angleBetweenDirections}.
     *
     * @throws a `RangeError` for a basis of the line, whose cell has no angle.
     * @example
     * ```ts
     * import { LatticeBasis } from 'symcrys';
     *
     * new LatticeBasis([[2, 0, 0], [0, 3, 0], [0, 0, 4]]).parameters().toJSON(); // => { a: 2, b: 3, c: 4, alpha: 90, beta: 90, gamma: 90 }
     * new LatticeBasis([[2, 0], [0, 3]]).parameters().toJSON(); // => { a: 2, b: 3, gamma: 90 }
     * ```
     */
    parameters(): CellParameters | PlaneCellParameters;
    /**
     * The JSON form, `{ basis }`, which {@link LatticeBasis.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { LatticeBasis } from 'symcrys';
     *
     * JSON.stringify(new LatticeBasis([[1, 0], [0, 2]])); // => '{"basis":[[1,0],[0,2]]}'
     * ```
     */
    toJSON(): {
        basis: readonly (readonly number[])[];
    };
    /**
     * Whether the two are the same basis, entry by entry; two bases of one lattice can differ.
     *
     * @throws TypeError where `other` is no `LatticeBasis`.
     * @example
     * ```ts
     * import { LatticeBasis } from 'symcrys';
     *
     * new LatticeBasis([[1, 0], [0, 1]]).equals(new LatticeBasis([[1, 0], [0, 1]])); // => true
     * ```
     */
    equals(other: LatticeBasis): boolean;
}
/**
 * The parameters of a unit cell of space: the lengths of its edges a, b, c, in one unit, and its
 * angles α, β, γ in degrees. Immutable.
 *
 * Any finite numbers are accepted; whether they form a cell, {@link CellParameters.latticeBasis}
 * checks.
 *
 * Guide: {@link https://manganite.github.io/symcrys/lattices.html#the-parameters-of-a-cell-and-their-restrictions | The parameters of a cell and their restrictions}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#cartesian-axes-and-the-reciprocal-lattice | Cartesian axes and the reciprocal lattice}.
 *
 * @example
 * ```ts
 * import { CellParameters } from 'symcrys';
 *
 * const cell = new CellParameters({ a: 1, b: 1, c: 1, alpha: 90, beta: 90, gamma: 120 });
 * cell.latticeBasis().basis()[0]; // => [1, -0.5, 0]
 * ```
 */
export declare class CellParameters {
    /**
     * The length of a.
     *
     * @example
     * ```ts
     * import { CellParameters } from 'symcrys';
     *
     * new CellParameters({ a: 3, b: 4, c: 5, alpha: 90, beta: 100, gamma: 90 }).a; // => 3
     * ```
     */
    readonly a: number;
    /**
     * The length of b.
     *
     * @example
     * ```ts
     * import { CellParameters } from 'symcrys';
     *
     * new CellParameters({ a: 3, b: 4, c: 5, alpha: 90, beta: 100, gamma: 90 }).b; // => 4
     * ```
     */
    readonly b: number;
    /**
     * The length of c.
     *
     * @example
     * ```ts
     * import { CellParameters } from 'symcrys';
     *
     * new CellParameters({ a: 3, b: 4, c: 5, alpha: 90, beta: 100, gamma: 90 }).c; // => 5
     * ```
     */
    readonly c: number;
    /**
     * The angle α between b and c, in degrees.
     *
     * @example
     * ```ts
     * import { CellParameters } from 'symcrys';
     *
     * new CellParameters({ a: 3, b: 4, c: 5, alpha: 90, beta: 100, gamma: 90 }).alpha; // => 90
     * ```
     */
    readonly alpha: number;
    /**
     * The angle β between a and c, in degrees.
     *
     * @example
     * ```ts
     * import { CellParameters } from 'symcrys';
     *
     * new CellParameters({ a: 3, b: 4, c: 5, alpha: 90, beta: 100, gamma: 90 }).beta; // => 100
     * ```
     */
    readonly beta: number;
    /**
     * The angle γ between a and b, in degrees.
     *
     * @example
     * ```ts
     * import { CellParameters } from 'symcrys';
     *
     * new CellParameters({ a: 3, b: 4, c: 5, alpha: 90, beta: 100, gamma: 90 }).gamma; // => 90
     * ```
     */
    readonly gamma: number;
    /**
     * The parameters given by name.
     *
     * @throws TypeError where `parameters` is no object or a value of it no number; a `RangeError`
     * for a number that is not finite.
     * @example
     * ```ts
     * import { CellParameters } from 'symcrys';
     *
     * new CellParameters({ a: 5, b: 5, c: 5, alpha: 60, beta: 60, gamma: 60 }).alpha; // => 60
     * ```
     */
    constructor(parameters: {
        readonly a: number;
        readonly b: number;
        readonly c: number;
        readonly alpha: number;
        readonly beta: number;
        readonly gamma: number;
    });
    /**
     * Reads the JSON form that {@link CellParameters.toJSON} writes,
     * `{ a, b, c, alpha, beta, gamma }`.
     *
     * @throws TypeError where `json` is no object or a value of it no number; a `RangeError` for a
     * number that is not finite.
     * @example
     * ```ts
     * import { CellParameters } from 'symcrys';
     *
     * const cell = new CellParameters({ a: 3, b: 4, c: 5, alpha: 90, beta: 100, gamma: 90 });
     * CellParameters.fromJSON(JSON.parse(JSON.stringify(cell))).equals(cell); // => true
     * ```
     */
    static fromJSON(json: unknown): CellParameters;
    /**
     * The basis of the cell in Cartesian coordinates: a along x, b in the xy plane with y > 0, c on
     * the side of +z, so that z is along c*.
     *
     * @throws a {@link SymcrysError} of the kind `InvalidInput` for an edge length that is not
     * positive or angles that give no cell ({@link CellAngles.isCell}), `Singular` for a cell so flat
     * that rounding makes its basis degenerate, `OutOfRange` for a basis beyond the range of a
     * `number`.
     * @example
     * ```ts
     * import { CellParameters } from 'symcrys';
     *
     * const cell = new CellParameters({ a: 1, b: 1, c: 1, alpha: 90, beta: 90, gamma: 120 });
     * cell.latticeBasis().basis(); // => [[1, -0.5, 0], [0, Math.sqrt(3) / 2, 0], [0, 0, 1]]
     * ```
     */
    latticeBasis(): LatticeBasis;
    /**
     * The three angles of the cell.
     *
     * @example
     * ```ts
     * import { CellParameters } from 'symcrys';
     *
     * new CellParameters({ a: 3, b: 4, c: 5, alpha: 90, beta: 100, gamma: 90 }).angles().beta; // => 100
     * ```
     */
    angles(): CellAngles;
    /**
     * The JSON form, the six parameters, which {@link CellParameters.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { CellParameters } from 'symcrys';
     *
     * JSON.stringify(new CellParameters({ a: 3, b: 4, c: 5, alpha: 90, beta: 100, gamma: 90 })); // => '{"a":3,"b":4,"c":5,"alpha":90,"beta":100,"gamma":90}'
     * ```
     */
    toJSON(): {
        a: number;
        b: number;
        c: number;
        alpha: number;
        beta: number;
        gamma: number;
    };
    /**
     * Whether the two are the same parameters, number by number.
     *
     * @throws TypeError where `other` is no `CellParameters`.
     * @example
     * ```ts
     * import { CellParameters } from 'symcrys';
     *
     * const cell = new CellParameters({ a: 3, b: 4, c: 5, alpha: 90, beta: 100, gamma: 90 });
     * cell.equals(new CellParameters({ ...cell.toJSON(), beta: 90 })); // => false
     * ```
     */
    equals(other: CellParameters): boolean;
}
/**
 * The parameters of a unit cell of the plane: the lengths of its edges a and b, in one unit, and
 * the angle γ between them in degrees. Immutable.
 *
 * Any finite numbers are accepted; whether they form a cell,
 * {@link PlaneCellParameters.latticeBasis} checks.
 *
 * Guide: {@link https://manganite.github.io/symcrys/lattices.html#the-parameters-of-a-cell-and-their-restrictions | The parameters of a cell and their restrictions}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#cartesian-axes-and-the-reciprocal-lattice | Cartesian axes and the reciprocal lattice}.
 *
 * @example
 * ```ts
 * import { PlaneCellParameters } from 'symcrys';
 *
 * new PlaneCellParameters({ a: 2, b: 3, gamma: 90 }).latticeBasis().basis(); // => [[2, 0], [0, 3]]
 * ```
 */
export declare class PlaneCellParameters {
    /**
     * The length of a.
     *
     * @example
     * ```ts
     * import { PlaneCellParameters } from 'symcrys';
     *
     * new PlaneCellParameters({ a: 2, b: 3, gamma: 100 }).a; // => 2
     * ```
     */
    readonly a: number;
    /**
     * The length of b.
     *
     * @example
     * ```ts
     * import { PlaneCellParameters } from 'symcrys';
     *
     * new PlaneCellParameters({ a: 2, b: 3, gamma: 100 }).b; // => 3
     * ```
     */
    readonly b: number;
    /**
     * The angle γ between a and b, in degrees.
     *
     * @example
     * ```ts
     * import { PlaneCellParameters } from 'symcrys';
     *
     * new PlaneCellParameters({ a: 2, b: 3, gamma: 100 }).gamma; // => 100
     * ```
     */
    readonly gamma: number;
    /**
     * The parameters given by name.
     *
     * @throws TypeError where `parameters` is no object or a value of it no number; a `RangeError`
     * for a number that is not finite.
     * @example
     * ```ts
     * import { PlaneCellParameters } from 'symcrys';
     *
     * new PlaneCellParameters({ a: 1, b: 1, gamma: 120 }).gamma; // => 120
     * ```
     */
    constructor(parameters: {
        readonly a: number;
        readonly b: number;
        readonly gamma: number;
    });
    /**
     * Reads the JSON form that {@link PlaneCellParameters.toJSON} writes, `{ a, b, gamma }`.
     *
     * @throws TypeError where `json` is no object or a value of it no number; a `RangeError` for a
     * number that is not finite.
     * @example
     * ```ts
     * import { PlaneCellParameters } from 'symcrys';
     *
     * PlaneCellParameters.fromJSON({ a: 1, b: 1, gamma: 120 }).gamma; // => 120
     * ```
     */
    static fromJSON(json: unknown): PlaneCellParameters;
    /**
     * The basis of the cell in Cartesian coordinates: a along x, b at the angle γ from it with y > 0.
     *
     * @throws a {@link SymcrysError} of the kind `InvalidInput` for an edge length that is not
     * positive or an angle that gives no cell, `Singular` for a cell so flat that rounding makes its
     * basis degenerate, `OutOfRange` for a basis beyond the range of a `number`.
     * @example
     * ```ts
     * import { PlaneCellParameters } from 'symcrys';
     *
     * new PlaneCellParameters({ a: 1, b: 1, gamma: 120 }).latticeBasis().basis(); // => [[1, -0.5], [0, Math.sqrt(3) / 2]]
     * ```
     */
    latticeBasis(): LatticeBasis;
    /**
     * The JSON form, the three parameters, which {@link PlaneCellParameters.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { PlaneCellParameters } from 'symcrys';
     *
     * JSON.stringify(new PlaneCellParameters({ a: 2, b: 3, gamma: 100 })); // => '{"a":2,"b":3,"gamma":100}'
     * ```
     */
    toJSON(): {
        a: number;
        b: number;
        gamma: number;
    };
    /**
     * Whether the two are the same parameters, number by number.
     *
     * @throws TypeError where `other` is no `PlaneCellParameters`.
     * @example
     * ```ts
     * import { PlaneCellParameters } from 'symcrys';
     *
     * const cell = new PlaneCellParameters({ a: 2, b: 3, gamma: 100 });
     * cell.equals(PlaneCellParameters.fromJSON(cell.toJSON())); // => true
     * ```
     */
    equals(other: PlaneCellParameters): boolean;
}
/**
 * The angles of a unit cell in degrees: α between b and c, β between a and c, γ between a and b.
 * Immutable.
 *
 * Any finite numbers are accepted; whether they belong to a cell, {@link CellAngles.isCell}
 * answers.
 *
 * Guide: {@link https://manganite.github.io/symcrys/lattices.html#the-parameters-of-a-cell-and-their-restrictions | The parameters of a cell and their restrictions}.
 *
 * @example
 * ```ts
 * import { CellAngles } from 'symcrys';
 *
 * new CellAngles({ alpha: 90, beta: 90, gamma: 120 }).isCell(); // => true
 * new CellAngles({ alpha: 120, beta: 120, gamma: 120 }).isCell(); // => false
 * ```
 */
export declare class CellAngles {
    /**
     * The angle α between b and c, in degrees.
     *
     * @example
     * ```ts
     * import { CellAngles } from 'symcrys';
     *
     * new CellAngles({ alpha: 80, beta: 90, gamma: 100 }).alpha; // => 80
     * ```
     */
    readonly alpha: number;
    /**
     * The angle β between a and c, in degrees.
     *
     * @example
     * ```ts
     * import { CellAngles } from 'symcrys';
     *
     * new CellAngles({ alpha: 80, beta: 90, gamma: 100 }).beta; // => 90
     * ```
     */
    readonly beta: number;
    /**
     * The angle γ between a and b, in degrees.
     *
     * @example
     * ```ts
     * import { CellAngles } from 'symcrys';
     *
     * new CellAngles({ alpha: 80, beta: 90, gamma: 100 }).gamma; // => 100
     * ```
     */
    readonly gamma: number;
    /**
     * The angles given by name.
     *
     * @throws TypeError where `angles` is no object or a value of it no number; a `RangeError` for a
     * number that is not finite.
     * @example
     * ```ts
     * import { CellAngles } from 'symcrys';
     *
     * new CellAngles({ alpha: 60, beta: 60, gamma: 60 }).gamma; // => 60
     * ```
     */
    constructor(angles: {
        readonly alpha: number;
        readonly beta: number;
        readonly gamma: number;
    });
    /**
     * Reads the JSON form that {@link CellAngles.toJSON} writes, `{ alpha, beta, gamma }`.
     *
     * @throws TypeError where `json` is no object or a value of it no number; a `RangeError` for a
     * number that is not finite.
     * @example
     * ```ts
     * import { CellAngles } from 'symcrys';
     *
     * CellAngles.fromJSON({ alpha: 90, beta: 90, gamma: 90 }).isCell(); // => true
     * ```
     */
    static fromJSON(json: unknown): CellAngles;
    /**
     * Whether a cell with these angles exists: each lies between 0° and 180°, their sum is below
     * 360°, and each is below the sum of the other two.
     *
     * At these limits the three edges lie in one plane: 120°, 120°, 120° give no cell. Angles so near
     * them that V/(abc) is at most 10⁻⁶ (`tolerances.FLAT_CELL_RATIO`) give none either, and
     * {@link CellParameters.latticeBasis} can still refuse a cell just above it.
     *
     * @example
     * ```ts
     * import { CellAngles } from 'symcrys';
     *
     * new CellAngles({ alpha: 90, beta: 90, gamma: 180 }).isCell(); // => false
     * ```
     */
    isCell(): boolean;
    /**
     * The JSON form, the three angles, which {@link CellAngles.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { CellAngles } from 'symcrys';
     *
     * JSON.stringify(new CellAngles({ alpha: 80, beta: 90, gamma: 100 })); // => '{"alpha":80,"beta":90,"gamma":100}'
     * ```
     */
    toJSON(): {
        alpha: number;
        beta: number;
        gamma: number;
    };
    /**
     * Whether the two are the same angles, number by number.
     *
     * @throws TypeError where `other` is no `CellAngles`.
     * @example
     * ```ts
     * import { CellAngles } from 'symcrys';
     *
     * new CellAngles({ alpha: 90, beta: 90, gamma: 90 }).equals(new CellAngles({ alpha: 90, beta: 90, gamma: 90 })); // => true
     * ```
     */
    equals(other: CellAngles): boolean;
}
