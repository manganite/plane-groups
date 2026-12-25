import { CoordinateChange } from './change.js';
import type { OperationKind, Sense } from './descriptions.js';
import { Flat, Input } from './flat.js';
import type { AffineGroupKey, CrystalClass, Family, LinePointGroup, MagneticPointGroup, PlanePointGroup, PointGroupKey } from './keys.js';
import { Setting } from './setting.js';
import type { OrbitEntry, SiteSymmetry } from './sites.js';
import type { MagneticTensorProperty, MagneticTensorSpec, TensorForm, TensorSpec } from './tensors.js';
import type { TensorProperty } from './vocabulary.js';
/** Any Cartesian operation: without or with time reversal. */
export type AnyCartesianOp = CartesianOp<boolean | undefined>;
/** The Cartesian operation that the crate wrote next. */
export declare function readCartesianOperation(r: Flat): AnyCartesianOp;
/** The Cartesian operations of a result of the crate, a list of operations. */
export declare function cartesianOperationsOf(data: Float64Array): readonly AnyCartesianOp[];
/** Writes the Cartesian operation `op`, named `name`. */
export declare function writeCartesianOp(w: Input, op: AnyCartesianOp, name: string): void;
/**
 * A point operation as an orthogonal matrix in Cartesian coordinates, such as an operation found in
 * a distorted crystal, with rounding errors.
 *
 * The matrix acts on column vectors in a right-handed orthonormal frame. An operation of a magnetic
 * group also states whether it is combined with time reversal; `T` is the type of that, `undefined`
 * or `boolean`. Any finite matrix is accepted; whether it is orthogonal and a crystallographic
 * operation is checked where it is used, within the tolerance given there. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/own-groups.html#matrices-in-a-cartesian-frame | Matrices in a Cartesian frame}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#cartesian-axes-and-the-reciprocal-lattice | Cartesian axes and the reciprocal lattice}.
 *
 * @example
 * ```ts
 * import { CartesianOp } from 'symcrys';
 *
 * // The fourfold rotation about z.
 * const four = new CartesianOp([[0, -1, 0], [1, 0, 0], [0, 0, 1]]);
 * four.describe().n; // => 4
 * new CartesianOp([[1, 0], [0, -1]], { timeReversal: true }).hasTimeReversal(); // => true
 * ```
 */
export declare class CartesianOp<T = undefined> {
    #private;
    /**
     * The operation of its `matrix`, by its rows; with the option `timeReversal` an operation of a
     * magnetic group, combined with time reversal or not. Options of which TypeScript does not see
     * that the time reversal may be absent, such as `flag ? { timeReversal: true } : {}` in the call,
     * need the kind stated: `new CartesianOp<boolean | undefined>(matrix, options)`.
     *
     * @throws TypeError where an entry is no number or the time reversal no boolean; a `RangeError`
     * for a matrix that is not square of 1, 2 or 3 rows; a {@link SymcrysError} of the kind
     * `NotFinite` for an entry that is not finite.
     * @example
     * ```ts
     * import { CartesianOp } from 'symcrys';
     *
     * new CartesianOp([[-1, 0], [0, 1]]).matrix(); // => [[-1, 0], [0, 1]]
     * new CartesianOp([[-1]], { timeReversal: false }).timeReversal(); // => false
     * ```
     */
    constructor(matrix: readonly (readonly number[])[], options: {
        readonly timeReversal: T;
    } & ([T] extends [boolean | undefined] ? unknown : {
        readonly timeReversal: never;
    }));
    constructor(matrix: readonly (readonly number[])[] & ([undefined] extends [T] ? unknown : never), options?: {
        readonly timeReversal?: undefined;
    });
    constructor(matrix: readonly (readonly number[])[] & ([undefined] extends [T] ? unknown : never), options: (({
        readonly timeReversal: T;
    } | {
        readonly timeReversal?: T | undefined;
    }) & ([T] extends [boolean | undefined] ? unknown : {
        readonly timeReversal: never;
    })) | Extract<T, undefined>);
    constructor(matrix: readonly (readonly number[])[] & ([boolean | undefined] extends [T] ? unknown : never), options: {
        readonly timeReversal?: boolean | undefined;
    } | undefined);
    /**
     * Reads the JSON form that {@link CartesianOp.toJSON} writes, `{ matrix, timeReversal? }`.
     *
     * @throws TypeError where `json` is no object of the parts of an operation; the errors of the
     * constructor.
     * @example
     * ```ts
     * import { CartesianOp } from 'symcrys';
     *
     * CartesianOp.fromJSON(JSON.parse('{"matrix":[[0,1],[1,0]]}')).describe().kind; // => 'Reflection'
     * ```
     */
    static fromJSON(json: unknown): CartesianOp<boolean | undefined>;
    /**
     * The matrix, by its rows.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * // The threefold rotation 3+ about [111] of m-3m.
     * CrystalClass.of('m-3m').standardSetting().cartesianOperations()[4]?.matrix(); // => [[0, 0, 1], [1, 0, 0], [0, 1, 0]]
     * ```
     */
    matrix(): readonly (readonly number[])[];
    /**
     * Whether an operation of a magnetic group is combined with time reversal; `undefined` for an
     * operation of a group without time reversal.
     *
     * @example
     * ```ts
     * import { CartesianOp } from 'symcrys';
     *
     * new CartesianOp([[1]], { timeReversal: true }).timeReversal(); // => true
     * new CartesianOp([[1]]).timeReversal(); // => undefined
     * ```
     */
    timeReversal(): T;
    /**
     * Whether the operation is combined with time reversal; `false` for an operation of a group
     * without time reversal.
     *
     * @example
     * ```ts
     * import { CartesianOp } from 'symcrys';
     *
     * new CartesianOp([[-1]], { timeReversal: false }).hasTimeReversal(); // => false
     * new CartesianOp([[-1]], { timeReversal: true }).hasTimeReversal(); // => true
     * ```
     */
    hasTimeReversal(): boolean;
    /**
     * What the operation is, its kind, its number n, its axis and its sense, within a tolerance.
     *
     * The matrix R counts as orthogonal where every entry of RᵀR − 1 is below the `tolerance`, 10⁻⁵
     * (`EPSILON`) where it is not given. It is taken for a crystallographic operation where its trace
     * and its entries differ from those of that operation by less than the tolerance times the
     * dimension. A matrix written to six decimals is described with the default; one written to three
     * needs a tolerance of 10⁻². The axis, or the normal of a reflection, is a unit vector; of its
     * two signs it has the one with which the first component that reaches the tolerance, in the
     * order x, y, z, is positive.
     *
     * @throws TypeError where the tolerance is no number; a {@link SymcrysError} of the kind
     * `NotOrthogonal` for a matrix that is not orthogonal within the tolerance, `NotCrystallographic`
     * for one that is no crystallographic operation within it, such as a fivefold rotation,
     * `InvalidTolerance` for a tolerance that is not above 0 and below √2/6 ≈ 0.236
     * (`tolerances.OPERATIONS_TOLERANCE_BOUND`).
     * @example
     * ```ts
     * import { CartesianOp } from 'symcrys';
     *
     * // A threefold rotation about [111], its axis the unit vector.
     * const d = new CartesianOp([[0, 0, 1], [1, 0, 0], [0, 1, 0]]).describe();
     * [d.kind, d.n, d.sense]; // => ['Rotation', 3, 'Plus']
     * d.axis?.map((x) => Math.round(x * 1e6) / 1e6); // => [0.57735, 0.57735, 0.57735]
     * ```
     */
    describe(options?: {
        readonly tolerance?: number | undefined;
    }): CartesianOperationDescription;
    /**
     * The JSON form, the matrix, and the time reversal of an operation of a magnetic group, which
     * {@link CartesianOp.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { CartesianOp } from 'symcrys';
     *
     * JSON.stringify(new CartesianOp([[-1, 0], [0, 1]], { timeReversal: true })); // => '{"matrix":[[-1,0],[0,1]],"timeReversal":true}'
     * ```
     */
    toJSON(): {
        matrix: readonly (readonly number[])[];
        timeReversal?: boolean;
    };
    /**
     * Whether the two have the same matrix and the same time reversal; operations of different
     * dimensions, or of a group with and one without time reversal, never have.
     *
     * @throws TypeError where `other` is no `CartesianOp`.
     * @example
     * ```ts
     * import { CartesianOp } from 'symcrys';
     *
     * new CartesianOp([[-1]]).equals(new CartesianOp([[-1]])); // => true
     * new CartesianOp([[-1]]).equals(new CartesianOp([[-1]], { timeReversal: false })); // => false
     * ```
     */
    equals(other: CartesianOp<boolean | undefined>): boolean;
}
/**
 * What an operation in Cartesian coordinates is: its kind, its number n, its axis as a unit vector
 * and its sense.
 *
 * Given by {@link CartesianOp.describe} and {@link CartesianGroup.describeOperations}.
 *
 * Guide: {@link https://manganite.github.io/symcrys/own-groups.html#matrices-in-a-cartesian-frame | Matrices in a Cartesian frame}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#operations | Operations}.
 *
 * @example
 * ```ts
 * import { CartesianOp } from 'symcrys';
 * import type { CartesianOperationDescription } from 'symcrys';
 *
 * // The reflection across the plane normal to y.
 * const d: CartesianOperationDescription = new CartesianOp([[1, 0, 0], [0, -1, 0], [0, 0, 1]]).describe();
 * d; // => { kind: 'Reflection', n: 2, axis: [0, 1, 0], sense: undefined, hasTimeReversal: false }
 * ```
 */
export interface CartesianOperationDescription {
    /** The kind of the operation. */
    readonly kind: OperationKind;
    /**
     * The n of a rotation n or a rotoinversion n̄; 2 for a reflection, which is the rotoinversion 2̄,
     * and 1 for the identity and the inversion.
     */
    readonly n: number;
    /**
     * The axis of a rotation or a rotoinversion, or the normal of a reflection, as a unit vector;
     * `undefined` for the identity, the inversion and a rotation of the plane.
     *
     * Of its two signs it has the one with which the first component that reaches the tolerance, in
     * the order x, y, z, is positive.
     */
    readonly axis: readonly number[] | undefined;
    /**
     * The sense of a rotation or a rotoinversion with n = 3, 4 or 6, which refers to the sign of
     * `axis`, in the plane the positive one turning x towards y; `undefined` for the others.
     */
    readonly sense: Sense | undefined;
    /**
     * Whether the operation is combined with time reversal; `false` for an operation of a group
     * without time reversal.
     */
    readonly hasTimeReversal: boolean;
}
/** The matrix the native module holds of the `OrthogonalMatrix` that a caller passes as `name`
 * to `operation` (`Tensor.rotated`), taken as `unknown`, so that the declarations name no type of
 * the native module: a `TypeError` for a value that is no `OrthogonalMatrix`. */
export declare function heldMatrixOf(value: unknown, name: string, operation: string): unknown;
/**
 * An orthogonal matrix that leads from one Cartesian frame to another, such as that of a surface:
 * its rows are the new axes in the old frame.
 *
 * It turns a property tensor into the new frame ({@link Tensor.rotated}). It is a rotation or, with
 * a determinant −1, a rotation combined with a reflection ({@link OrthogonalMatrix.isProper}).
 * Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/tensors.html#a-tensor-in-another-frame | A tensor in another frame}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#tolerances | Tolerances}.
 *
 * @example
 * ```ts
 * import { OrthogonalMatrix } from 'symcrys';
 *
 * // The quarter turn about z.
 * const turn = new OrthogonalMatrix([[0, -1, 0], [1, 0, 0], [0, 0, 1]]);
 * turn.isProper(); // => true
 * ```
 */
export declare class OrthogonalMatrix {
    #private;
    /**
     * The matrix, by its rows, checked to be orthogonal within a tolerance: every entry of MᵀM − 1 is
     * below the `tolerance`, 10⁻⁵ (`EPSILON`) where it is not given.
     *
     * @throws TypeError where an entry or the tolerance is no number; a `RangeError` for a matrix
     * that is not square of 1, 2 or 3 rows; a {@link SymcrysError} of the kind `NotOrthogonal` for a
     * matrix that is not orthogonal within the tolerance, `NotFinite` for an entry that is not
     * finite, `InvalidTolerance` for a tolerance that is not above 0 and below √2/6 ≈ 0.236
     * (`tolerances.OPERATIONS_TOLERANCE_BOUND`).
     * @example
     * ```ts
     * import { OrthogonalMatrix } from 'symcrys';
     *
     * // A rotation by 60° about z, written to six decimals.
     * new OrthogonalMatrix([[0.5, -0.866025, 0], [0.866025, 0.5, 0], [0, 0, 1]], { tolerance: 1e-5 }).isProper(); // => true
     * ```
     */
    constructor(matrix: readonly (readonly number[])[], options?: {
        readonly tolerance?: number | undefined;
    });
    /**
     * Reads the JSON form that {@link OrthogonalMatrix.toJSON} writes, `{ matrix, tolerance? }`, and
     * checks the matrix again.
     *
     * @throws TypeError where `json` is no object of the matrix and the tolerance; the errors of the
     * constructor.
     * @example
     * ```ts
     * import { OrthogonalMatrix } from 'symcrys';
     *
     * const m = new OrthogonalMatrix([[0, 1], [1, 0]]);
     * OrthogonalMatrix.fromJSON(JSON.parse(JSON.stringify(m))).equals(m); // => true
     * ```
     */
    static fromJSON(json: unknown): OrthogonalMatrix;
    /**
     * The matrix, by its rows.
     *
     * @example
     * ```ts
     * import { OrthogonalMatrix } from 'symcrys';
     *
     * new OrthogonalMatrix([[0, 1], [1, 0]]).matrix(); // => [[0, 1], [1, 0]]
     * ```
     */
    matrix(): readonly (readonly number[])[];
    /**
     * Whether the matrix is a rotation, of determinant 1 and not −1.
     *
     * @example
     * ```ts
     * import { OrthogonalMatrix } from 'symcrys';
     *
     * new OrthogonalMatrix([[0, 1], [1, 0]]).isProper(); // => false
     * ```
     */
    isProper(): boolean;
    /**
     * The JSON form, the matrix and the tolerance with which it was checked, where one was given,
     * which {@link OrthogonalMatrix.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { OrthogonalMatrix } from 'symcrys';
     *
     * JSON.stringify(new OrthogonalMatrix([[-1]])); // => '{"matrix":[[-1]]}'
     * JSON.stringify(new OrthogonalMatrix([[-1]], { tolerance: 1e-6 })); // => '{"matrix":[[-1]],"tolerance":0.000001}'
     * ```
     */
    toJSON(): {
        matrix: readonly (readonly number[])[];
        tolerance?: number;
    };
    /**
     * Whether the two are the same matrix; matrices of different dimensions never are.
     *
     * @throws TypeError where `other` is no `OrthogonalMatrix`.
     * @example
     * ```ts
     * import { OrthogonalMatrix } from 'symcrys';
     *
     * new OrthogonalMatrix([[1, 0], [0, 1]]).equals(new OrthogonalMatrix([[1, 0], [0, 1]])); // => true
     * new OrthogonalMatrix([[1]]).equals(new OrthogonalMatrix([[-1]])); // => false
     * ```
     */
    equals(other: OrthogonalMatrix): boolean;
}
/**
 * A point group made from Cartesian matrices of its operations, such as those found in a distorted
 * crystal, with rounding errors.
 *
 * When it is made, the group is closed within a tolerance, and its operations are replaced by those
 * of the nearest exact group ({@link CartesianGroup.exactOperations}), by which every question is
 * answered. It is a crystallographic point group in any orientation, or a group with fivefold axes
 * and no mirror plane normal to them, such as an icosahedral group. The operations are all without
 * or all with time reversal, whose type is `T`, `undefined` or `boolean`. The group of a setting is
 * given by {@link Setting.cartesianGroup}. Immutable; two groups are not compared.
 *
 * Guide: {@link https://manganite.github.io/symcrys/own-groups.html#matrices-in-a-cartesian-frame | Matrices in a Cartesian frame}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#tolerances | Tolerances}.
 *
 * @example
 * ```ts
 * import { CartesianGroup, CartesianOp } from 'symcrys';
 *
 * // A fourfold rotation and a reflection across the line at 30° from x generate 4mm.
 * const c = Math.cos(Math.PI / 3);
 * const s = Math.sin(Math.PI / 3);
 * const group = new CartesianGroup([
 *   new CartesianOp([[0, -1], [1, 0]]),
 *   new CartesianOp([[c, s], [s, -c]]),
 * ]);
 * group.exactOperations().length; // => 8
 * group.pointGroup()?.key().toString(); // => '4mm'
 * ```
 */
export declare class CartesianGroup<T = undefined> {
    #private;
    /**
     * The group that the operations generate, within a tolerance: from its generators, or from all of
     * its operations.
     *
     * The operations are of one dimension, all without or all with time reversal. Two matrices are
     * the same operation where no entry differs by the `tolerance` or more, 10⁻⁵ (`EPSILON`) where it
     * is not given, with which matrices written to six decimals pass in every orientation; those
     * written to three need one of 10⁻².
     *
     * For the operations of a distorted crystal the tolerance lies above the largest entry of
     * `|MᵀM − 1|` over the matrices M given. Six times the largest deviation of the conventional cell
     * is enough, on hexagonal axes for a rhombohedral lattice and for a monoclinic angle of at most
     * 135°: the relative difference of two edges that are equal in the ideal crystal, or the
     * deviation of an angle from its ideal value, in radians.
     *
     * Where the list holds every operation of the group once, the elements
     * ({@link CartesianGroup.exactOperations}) keep its order, and so do the indices of a site
     * symmetry or an orbit. Otherwise the identity comes first, then the operations of the list, each
     * that is new followed by the products that it adds. The list gives the dimension and is not
     * empty: the group `1`, which has no generators, is made from the identity. The rotation part of
     * an improper operation is its product with the inversion (a reflection of the plane counts as
     * order 2).
     *
     * @throws TypeError where the operations are no array of `CartesianOp`, mix operations without
     * and with time reversal, or the tolerance is no number; a `RangeError` for an empty list or
     * operations of different dimensions; a {@link SymcrysError} of the kind `NotOrthogonal` for a
     * matrix that is not orthogonal within the tolerance, `NotCrystallographicOrder` for an
     * operation, given or generated, whose rotation part has an order other than 1 to 6: a rotation
     * by 360°/7, the rotoinversion 8̄, or a fivefold rotation combined with the reflection in the
     * plane normal to it, `OrderExceeded` for a group of more than 240 elements, as matrices with
     * errors too large for the tolerance or a rotation by a very small angle generate it,
     * `NoGroupWithin` where no exact group lies near the operations, `InvalidTolerance` for a
     * tolerance that is not above 0 and below √2/6 ≈ 0.236 (`tolerances.OPERATIONS_TOLERANCE_BOUND`).
     * @example
     * ```ts
     * import { CartesianGroup, CartesianOp } from 'symcrys';
     *
     * // The twofold rotation about z and the inversion generate 2/m.
     * const group = new CartesianGroup(
     *   [new CartesianOp([[-1, 0, 0], [0, -1, 0], [0, 0, 1]]), new CartesianOp([[-1, 0, 0], [0, -1, 0], [0, 0, -1]])],
     *   { tolerance: 1e-6 },
     * );
     * group.exactOperations().length; // => 4
     * ```
     */
    constructor(operations: readonly CartesianOp<T>[], options?: {
        readonly tolerance?: number | undefined;
    });
    /**
     * Reads the JSON form that {@link CartesianGroup.toJSON} writes, `{ operations, tolerance }`, and
     * makes the group again from its operations; the tolerance is 10⁻⁵ where it is missing.
     *
     * @throws TypeError where `json` is no object of the operations and the tolerance; the errors of
     * {@link CartesianOp.fromJSON} and of the constructor.
     * @example
     * ```ts
     * import { CartesianGroup, CrystalClass } from 'symcrys';
     *
     * const group = CrystalClass.of('6mm').standardSetting().cartesianGroup();
     * CartesianGroup.fromJSON(JSON.parse(JSON.stringify(group))).pointGroup()?.key().toString(); // => '6mm'
     * ```
     */
    static fromJSON(json: unknown): CartesianGroup<boolean | undefined>;
    /**
     * The operations from which the group was made, as they were given; for the group of a setting
     * its Cartesian operations.
     *
     * @example
     * ```ts
     * import { CartesianGroup, CartesianOp } from 'symcrys';
     *
     * new CartesianGroup([new CartesianOp([[-1]])]).operations().map((op) => op.matrix()); // => [[[-1]]]
     * ```
     */
    operations(): readonly CartesianOp<T>[];
    /**
     * The operations of the exact group, to which the indices of a site symmetry or an orbit refer.
     *
     * They stand in the order of the list from which the group was made where that is the whole
     * group, and otherwise as the constructor states.
     *
     * @example
     * ```ts
     * import { CartesianGroup, CartesianOp } from 'symcrys';
     *
     * // The reflection of the line, written with an error of 10⁻⁹, made exact.
     * new CartesianGroup([new CartesianOp([[-1 + 1e-9]])]).exactOperations().map((op) => op.matrix()); // => [[[1]], [[-1]]]
     * ```
     */
    exactOperations(): readonly CartesianOp<T>[];
    /**
     * The largest difference between an entry of an operation as it was given and as it is in the
     * exact group.
     *
     * Where the list does not hold the whole group, the products of its operations count as well.
     *
     * @example
     * ```ts
     * import { CartesianGroup, CartesianOp } from 'symcrys';
     *
     * new CartesianGroup([new CartesianOp([[-1 + 1e-9]])]).maxDeviation() < 2e-9; // => true
     * ```
     */
    maxDeviation(): number;
    /**
     * The largest distance between the images of a unit vector under an operation as it was given and
     * as it is in the exact group.
     *
     * It is the least tolerance for directions that the group accepts
     * ({@link CartesianGroup.siteSymmetry}).
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('m-3m').standardSetting().cartesianGroup().operatorDeviation(); // => 0
     * ```
     */
    operatorDeviation(): number;
    /**
     * The tolerance within which the group was made: the one given to the constructor, and 10⁻⁵
     * (`EPSILON`) where none was given and for the group of a setting.
     *
     * Made again from its {@link CartesianGroup.operations} within it, the group is the same.
     *
     * @example
     * ```ts
     * import { CartesianGroup, CartesianOp, EPSILON } from 'symcrys';
     *
     * // A threefold rotation about z written to three decimals, a group within 10⁻³.
     * const three = new CartesianOp([[-0.5, -0.866, 0], [0.866, -0.5, 0], [0, 0, 1]]);
     * new CartesianGroup([three], { tolerance: 1e-3 }).tolerance(); // => 0.001
     * new CartesianGroup([new CartesianOp([[-1]])]).tolerance() === EPSILON; // => true
     * ```
     */
    tolerance(): number;
    /**
     * What each operation from which the group was made is, in its order: the kind, the number n, the
     * axis and the sense of its exact operation.
     *
     * The first component of an axis that reaches the tolerance of the group is positive.
     *
     * @throws a {@link SymcrysError} of the kind `NotCrystallographic` for a fivefold rotation, or
     * one combined with the inversion, among the operations given.
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('3').standardSetting().cartesianGroup().describeOperations().map((d) => [d.n, d.sense]); // => [[1, undefined], [3, 'Plus'], [3, 'Minus']]
     * ```
     */
    describeOperations(): readonly CartesianOperationDescription[];
    /**
     * Whether the group contains the inversion without time reversal; the inversion of the plane is
     * the rotation 2, that of a line the reflection.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('m-3m').standardSetting().cartesianGroup().isCentrosymmetric(); // => true
     * ```
     */
    isCentrosymmetric(): boolean;
    /**
     * Whether the group is polar: whether there is a direction that every operation leaves unchanged,
     * along which a crystal can have a spontaneous electric polarization.
     *
     * Time reversal plays no role, as it changes no direction.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('6mm').standardSetting().cartesianGroup().isPolar(); // => true
     * ```
     */
    isPolar(): boolean;
    /**
     * Whether the group contains rotations only, so that its crystals can occur in a right- and a
     * left-handed form. Time reversal plays no role.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('432').standardSetting().cartesianGroup().isEnantiomorphic(); // => true
     * ```
     */
    isEnantiomorphic(): boolean;
    /**
     * The point group, with its setting and its orientation; `undefined` for a group with fivefold
     * rotations.
     *
     * A group of operations without time reversal is a crystal class, a plane point group or a point
     * group of the line. One with it is a magnetic point group, of space only, a white one where no
     * operation is combined with time reversal.
     *
     * @throws a `RangeError` for a group with time reversal of the plane or of a line: the package
     * has no magnetic point groups of them.
     * @example
     * ```ts
     * import { CartesianGroup, CrystalClass } from 'symcrys';
     *
     * // The Cartesian operations of m-3m as a caller's list.
     * const ops = CrystalClass.of('m-3m').standardSetting().cartesianOperations();
     * const found = new CartesianGroup(ops).pointGroup();
     * found?.key().toString(); // => 'm-3m'
     * found?.setting()?.isStandard(); // => true
     * ```
     * @example
     * ```ts
     * import { CartesianGroup, CartesianOp } from 'symcrys';
     *
     * // A twofold rotation about z combined with time reversal: the magnetic point group 2' with
     * // its axis along z, the setting 1 1 2'.
     * const found = new CartesianGroup([new CartesianOp([[-1, 0, 0], [0, -1, 0], [0, 0, 1]], { timeReversal: true })]).pointGroup();
     * [found?.key().toString(), found?.setting()?.toString()]; // => ["2'", "1 1 2'"]
     * ```
     */
    pointGroup(this: CartesianGroup<undefined>): CartesianIdentified<LinePointGroup> | CartesianIdentified<PlanePointGroup> | CartesianIdentified<CrystalClass> | undefined;
    pointGroup(this: CartesianGroup<boolean>): CartesianIdentified<MagneticPointGroup> | undefined;
    pointGroup(this: CartesianGroup<boolean | undefined>): CartesianIdentified<LinePointGroup> | CartesianIdentified<PlanePointGroup> | CartesianIdentified<CrystalClass> | CartesianIdentified<MagneticPointGroup> | undefined;
    /**
     * The form of a property tensor under a group of space, in the frame of its operations: which
     * components vanish, and which depend on others.
     *
     * A group without time reversal takes a {@link TensorSpec}; one with it a
     * {@link MagneticTensorSpec}, whose time-odd tensor changes sign under an operation combined with
     * time reversal. For a crystal slightly tilted in the frame, turn the form of its setting instead
     * ({@link Tensor.rotated}): the one given here has large factors ({@link TensorForm.basis}).
     *
     * @throws TypeError where `spec` is no specification of the kind that the group takes; a
     * `RangeError` for a group of the plane or of a line; a {@link SymcrysError} of the kind
     * `FormUnresolved` where the operations deviate too much from the exact group to tell which
     * components are independent.
     * @example
     * ```ts
     * import { CartesianGroup, CartesianOp, CrystalClass, TensorProperty } from 'symcrys';
     *
     * // The operations of -43m written to six decimals: d14 = d25 = d36 alone.
     * const ops = CrystalClass.of('-43m').standardSetting().cartesianOperations();
     * const group = new CartesianGroup(ops.map((op) => new CartesianOp(op.matrix().map((r) => r.map((x) => Math.round(x * 1e6) / 1e6)))), { tolerance: 1e-5 });
     * group.tensorForm(TensorProperty.spec('Piezoelectric')).parameters(); // => [[0, 1, 2]]
     * ```
     */
    tensorForm(this: CartesianGroup<undefined>, spec: TensorSpec): TensorForm;
    tensorForm(this: CartesianGroup<boolean>, spec: MagneticTensorSpec): TensorForm;
    /**
     * Whether a group of space allows a tensor property: a tensor of its kind that is not zero.
     *
     * The property is a {@link TensorProperty} for a group without time reversal, a
     * {@link MagneticTensorProperty} for one with it.
     *
     * @throws TypeError where `property` is no property of the kind that the group takes; a
     * `RangeError` for a group of the plane or of a line.
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('4mm').standardSetting().cartesianGroup().allowsProperty('Pyroelectric'); // => true
     * ```
     */
    allowsProperty(this: CartesianGroup<undefined>, property: TensorProperty): boolean;
    allowsProperty(this: CartesianGroup<boolean>, property: MagneticTensorProperty): boolean;
    /**
     * The tensor properties that a group of space allows, in the order of `TensorProperty.ALL` or,
     * for a group with time reversal, of `MagneticTensorProperty.ALL`.
     *
     * @throws a `RangeError` for a group of the plane or of a line.
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('6mm').standardSetting().cartesianGroup().allowedProperties(); // => ['Pyroelectric', 'Piezoelectric']
     * ```
     */
    allowedProperties(this: CartesianGroup<undefined>): readonly TensorProperty[];
    allowedProperties(this: CartesianGroup<boolean>): readonly MagneticTensorProperty[];
    allowedProperties(this: CartesianGroup<boolean | undefined>): readonly TensorProperty[] | readonly MagneticTensorProperty[];
    /**
     * The site symmetry of a direction in Cartesian coordinates, such as the normal of a surface: the
     * operations of the group that leave it unchanged, within a tolerance.
     *
     * The direction is any vector that is not zero; its length plays no role. It lies on a rotation
     * axis or a mirror plane where the distance of its unit vector from it is below the `tolerance`,
     * 10⁻⁵ (`EPSILON`) where it is not given, 0.001 for an angle of about 0.06°. It is set onto the
     * axis or plane, of several onto the one that the most operations leave unchanged, and of equal
     * ones onto the nearest; the site is the unit vector there. The indices are those of
     * {@link CartesianGroup.exactOperations}. Time reversal changes no direction.
     *
     * Do not pass the resulting {@link SiteSymmetry.site} again with this tolerance: it may lie near
     * a further element and be moved once more.
     *
     * @throws TypeError where the direction is no array of numbers or the tolerance no number; a
     * `RangeError` for a direction of another dimension; a {@link SymcrysError} of the kind
     * `ZeroVector` for the zero vector, `NotFinite` for a component that is not finite,
     * `ToleranceBelowDeviation` for a tolerance below {@link CartesianGroup.operatorDeviation}, by
     * which the operations given move a direction otherwise than the exact ones, `InvalidTolerance`
     * for a tolerance that is not above 0 and below 1 (`tolerances.DIRECTIONS_TOLERANCE_BOUND`).
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * // 10⁻⁶ from the twofold axis along z of mmm.
     * const site = CrystalClass.of('mmm').standardSetting().cartesianGroup().siteSymmetry([1e-6, 0, 1]);
     * [site.operations.length, site.multiplicity, site.site]; // => [4, 2, [0, 0, 1]]
     * ```
     */
    siteSymmetry(direction: readonly number[], options?: {
        readonly tolerance?: number | undefined;
    }): SiteSymmetry<readonly number[], CartesianOp<T>>;
    /**
     * The orbit of a direction in Cartesian coordinates: all directions that the group makes of it,
     * as unit vectors, each with the operations that carry the direction onto it.
     *
     * The direction and the `tolerance` are those of {@link CartesianGroup.siteSymmetry}. The
     * direction is first set onto its symmetry element. The orbit is in the order in which
     * {@link CartesianGroup.exactOperations} first reach its directions, so that the direction given
     * is the first where the identity is the first operation.
     *
     * @throws The errors of {@link CartesianGroup.siteSymmetry}.
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * // The six directions of the cube faces of m-3m.
     * CrystalClass.of('m-3m').standardSetting().cartesianGroup().orbit([0, 0, 2]).map((e) => e.image); // => [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]]
     * ```
     */
    orbit(direction: readonly number[], options?: {
        readonly tolerance?: number | undefined;
    }): readonly OrbitEntry<readonly number[]>[];
    /**
     * The JSON form, the operations from which the group was made and its tolerance, which
     * {@link CartesianGroup.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { CartesianGroup, CartesianOp } from 'symcrys';
     *
     * JSON.stringify(new CartesianGroup([new CartesianOp([[-1]])], { tolerance: 0.001 })); // => '{"operations":[{"matrix":[[-1]]}],"tolerance":0.001}'
     * JSON.stringify(new CartesianGroup([new CartesianOp([[-1]])])); // => '{"operations":[{"matrix":[[-1]]}],"tolerance":0.00001}'
     * ```
     */
    toJSON(): {
        operations: readonly CartesianOp<T>[];
        tolerance: number;
    };
}
/** The Cartesian group the native module holds (`HeldCartesianGroup`), the result of a call of
 * the crate, taken as `unknown`, so that the declarations name no type of the native module. */
export declare function cartesianGroupOf(held: unknown): CartesianGroup;
/** The point group identified of a result of the crate, or `undefined` for none: its family, the
 * ordinal of its key, the number of its setting where it has one, the orientation and the
 * correspondence. */
export declare function cartesianIdentifiedOf(data: Float64Array): CartesianIdentified<PointGroupKey> | undefined;
/**
 * The point group of a list of Cartesian operations, with the orientation that turns its standard
 * setting onto them.
 *
 * Given by {@link CartesianGroup.pointGroup} and, for the site symmetry of a Cartesian direction,
 * by {@link SiteSymmetry.pointGroup}. `K` is the class of the point group. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/own-groups.html#matrices-in-a-cartesian-frame | Matrices in a Cartesian frame}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#groups-given-by-their-operations | Groups given by their operations}.
 *
 * @example
 * ```ts
 * import { CrystalClass } from 'symcrys';
 *
 * // The direction [111] of m-3m has the site symmetry 3m.
 * const site = CrystalClass.of('m-3m').standardSetting().cartesianGroup().siteSymmetry([1, 1, 1]);
 * site.pointGroup()?.key().toString(); // => '3m'
 * ```
 */
export declare class CartesianIdentified<K extends PointGroupKey> {
    #private;
    private constructor();
    /**
     * Reads the JSON form that {@link CartesianIdentified.toJSON} writes,
     * `{ key, setting?, orientation, correspondence }`; `type` is the class of the point group, such
     * as `CrystalClass`.
     *
     * @throws TypeError where `type` is no class of point groups or `json` no object of the fields of
     * their types; a `RangeError` for an orientation that is not square of the dimension of the group
     * or has an entry that is not finite, a setting of another group, or a correspondence that is
     * empty, names no operation of the standard setting, or names operations that generate another
     * group; a {@link SymcrysError} of the kind `Overflow` for an index beyond ±(2⁵³ − 1); the errors
     * of the `fromJSON` of the point group and of {@link Setting.fromJSON}.
     * @example
     * ```ts
     * import { CartesianIdentified, CrystalClass } from 'symcrys';
     *
     * const found = CrystalClass.of('4mm').standardSetting().cartesianGroup().pointGroup();
     * CartesianIdentified.fromJSON(CrystalClass, JSON.parse(JSON.stringify(found))).equals(found!); // => true
     * ```
     */
    static fromJSON<K extends PointGroupKey>(type: {
        readonly prototype: K;
    }, json: unknown): CartesianIdentified<K>;
    /**
     * The point group.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('m').standardSetting().cartesianGroup().pointGroup()?.key().toString(); // => 'm'
     * ```
     */
    key(): K;
    /**
     * The setting whose Cartesian operations ({@link Setting.cartesianOperations}) the group has,
     * within the tolerance; `undefined` for a group in another orientation.
     *
     * It is the first setting with these operations: one on rhombohedral axes has the same Cartesian
     * operations as one on hexagonal axes, which stands before it. A group that no rotation changes
     * always has one: `1` and `-1`, also with time reversal, the rotations of the plane, and the
     * groups of the line.
     *
     * @example
     * ```ts
     * import { CartesianGroup, CartesianOp } from 'symcrys';
     *
     * // The reflection across the line at 30° from x: m, in no orientation of a setting.
     * const c = Math.cos(Math.PI / 3);
     * const s = Math.sin(Math.PI / 3);
     * new CartesianGroup([new CartesianOp([[c, s], [s, -c]])]).pointGroup()?.setting(); // => undefined
     * ```
     */
    setting(): Setting<K> | undefined;
    /**
     * The orientation of the group: a rotation R, by its rows, that turns the operations C of the
     * standard setting ({@link Setting.cartesianOperations}) onto its operations, R·C·Rᵀ.
     *
     * R is not unique: for the class `4`, any rotation about the axis can be added. Its columns are
     * the images of the axes of the frame of the standard setting. That of a symmetry axis gives the
     * line of the axis, but its sign tells no polar direction of the crystal: a rotation by 180° that
     * turns the axis of a polar class over does not change the group.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('2/m').standardSetting().cartesianGroup().pointGroup()?.orientation(); // => [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
     * ```
     */
    orientation(): readonly (readonly number[])[];
    /**
     * For each operation from which the group was made, in its order, the index of the operation of
     * the standard setting that the {@link CartesianIdentified.orientation} turns onto it, counted
     * from 0.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('2/m').standardSetting().cartesianGroup().pointGroup()?.correspondence(); // => [0, 1, 2, 3]
     * ```
     */
    correspondence(): readonly number[];
    /**
     * The JSON form, which {@link CartesianIdentified.fromJSON} reads with the class of the point
     * group.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * JSON.stringify(LinePointGroup.of('m').standardSetting().cartesianGroup().pointGroup()); // => '{"key":"m","setting":"m","orientation":[[1]],"correspondence":[0,1]}'
     * ```
     */
    toJSON(): {
        key: K;
        setting?: Setting<K>;
        orientation: readonly (readonly number[])[];
        correspondence: readonly number[];
    };
    /**
     * Whether the two are the same identification: the same point group with the same orientation and
     * correspondence.
     *
     * @throws TypeError where `other` is no `CartesianIdentified`.
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * const a = CrystalClass.of('m-3m').standardSetting().cartesianGroup().pointGroup();
     * const b = CrystalClass.of('432').standardSetting().cartesianGroup().pointGroup();
     * a?.equals(a); // => true
     * a?.equals(b!); // => false
     * ```
     */
    equals(other: CartesianIdentified<PointGroupKey>): boolean;
}
/** The key and the setting of the JSON form of an identification in the family of `type`, which
 * `operation` reads: a `RangeError` for a setting of another key. */
export declare function keyAndSetting<K extends PointGroupKey | AffineGroupKey>(type: {
    readonly prototype: K;
}, family: Family, fields: Record<string, unknown>, operation: string): {
    key: K;
    setting: Setting<K> | undefined;
};
/** The change of the JSON form of an identification in `family`, `value`, that `operation` reads,
 * of the dimension of the family: a `RangeError` for another, in the one text of every reader for
 * parts of different dimensions (`jsonOfDimension`). Every reader of an identification with a
 * change reads it here. */
export declare function changeOfFamily(value: unknown, family: Family, operation: string): CoordinateChange;
/** The correspondence of a JSON form of a group identified that `operation` reads, for each
 * operation of the group the index of one of the standard setting of `key`: a `TypeError` for a
 * value that is no list of integers, a `RangeError` for an index of no operation, another number
 * than that of the operations, or an operation without an index. A point group and a group with
 * translations are identified by all their operations, a Cartesian group by those of the caller
 * ({@link generatorsOf}). */
export declare function correspondenceOf(value: unknown, key: PointGroupKey | AffineGroupKey, operation: string): readonly number[];
