// The Cartesian operations and groups of a caller (`crates/MAPPING.md`, "Groups of a caller and
// their identification", rule Q, decision 16): `CartesianOp`, an immutable value of its matrix
// and time reversal, which it passes to the native module with each question; the values the
// crate checks within a tolerance when they are made, `OrthogonalMatrix` and `CartesianGroup`,
// which hold the crate's value in the WebAssembly module, made and checked once and released by
// the garbage collector, and write the data they were made from as their JSON form; and the
// point group identified, `CartesianIdentified`, a result that holds the data the crate gave.
//
// The examples show printed values: the site symmetry of [111] in m-3m, ITA 2016 Table 3.2.3.2, p. 769,
// and the piezoelectric tensor of -43m, Yariv (1975), Table 16.1, pp. 410–411.
import * as native from '../pkg/symcrys_wasm.js';
import { entriesOf, jsonFilled, jsonIndices, jsonOfDimension, jsonOnto, jsonOptional, jsonPart, jsonText, jsonParts, jsonRows, options as optionsOf, } from './arguments.js';
import { CoordinateChange } from './change.js';
import { call, within } from './errors.js';
import { Flat, Input } from './flat.js';
import { DIMENSIONS, POINT_FAMILIES, familyOf, familyOfType, keyOf } from './keys.js';
import { Setting, settingOf } from './setting.js';
import { cartesianSiteSymmetryOf, orbitOf } from './sites.js';
import { specArgument, tensorFormOf } from './tensors.js';
import { GIVEN, given, instance, jsonObject, optional, sameNumbers, sameOptional, typed } from './values.js';
/** The fields of the Cartesian operation that the crate wrote next. */
function cartesianFields(r) {
    const matrix = r.rows();
    return [matrix, r.option((t) => t.boolean())];
}
/** The Cartesian operation that the crate wrote next. */
export function readCartesianOperation(r) {
    return given(CartesianOp, cartesianFields(r));
}
/** The Cartesian operations of a result of the crate, a list of operations. */
export function cartesianOperationsOf(data) {
    return Flat.read(data, (r) => r.list(readCartesianOperation));
}
/**
 * Writes a Cartesian operation of its parts, named `name`, as the native module reads it
 * (`GivenOp` of `src/cartesian.rs`): the rows of its matrix and its time reversal, an option.
 */
function writeCartesianOperation(w, matrix, timeReversal, name) {
    w.rows(matrix, `the matrix of ${name}`, 'numbers');
    w.option(timeReversal, (w, t) => w.boolean(t, `the time reversal of ${name}`));
}
/** Writes the Cartesian operation `op`, named `name`. */
export function writeCartesianOp(w, op, name) {
    writeCartesianOperation(w, op.matrix(), op.timeReversal(), name);
}
/** The input of the Cartesian operation `op`, named `name`, of `operation`. */
function operationInput(op, name, operation) {
    return Input.of(operation, (w) => writeCartesianOp(w, op, name));
}
/** The input of the operations `ops`, named `name`, of `operation`: their list. */
function operationsInput(ops, name, operation) {
    return Input.of(operation, (w) => w.list(ops, name, writeCartesianOp, 'operation'));
}
/** The operations a caller passes as `name` to `operation`: an array of `CartesianOp`s. */
function operationsArgument(value, name, operation) {
    return entriesOf(typed(value, 'array', name, operation)).map((op, i) => instance(op, CartesianOp, `operation ${i} of ${name}`, operation));
}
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
export class CartesianOp {
    #matrix;
    #timeReversal;
    constructor(...args) {
        const [matrix, timeReversal] = args[0] === GIVEN
            ? args[1]
            : Flat.read(call(() => {
                const reversal = optionsOf(args[1], 'CartesianOp', [
                    'timeReversal',
                ]).timeReversal;
                return native.cartesian_op_new(Input.of('CartesianOp', (w) => writeCartesianOperation(w, args[0], reversal, 'the operation')));
            }), cartesianFields);
        this.#matrix = matrix;
        this.#timeReversal = timeReversal;
        Object.freeze(this);
    }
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
    static fromJSON(json) {
        const operation = 'CartesianOp.fromJSON';
        const fields = jsonObject(json, 'CartesianOp', '{ matrix, timeReversal? }', operation);
        const input = Input.of(operation, (w) => {
            w.rows(fields['matrix'], 'matrix', 'numbers');
            w.option(fields['timeReversal'], (w, t) => w.boolean(t, 'timeReversal'));
        });
        return Flat.read(call(() => native.cartesian_op_from_json(input)), readCartesianOperation);
    }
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
    matrix() {
        return this.#matrix;
    }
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
    timeReversal() {
        return this.#timeReversal;
    }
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
    hasTimeReversal() {
        return call(() => native.cartesian_op_has_time_reversal(this.#input('CartesianOp.hasTimeReversal')));
    }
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
    describe(options) {
        const { tolerance } = optionsOf(options, 'CartesianOp.describe', ['tolerance']);
        return Flat.read(call(() => native.cartesian_op_describe(this.#input('CartesianOp.describe'), tolerance)), readCartesianDescription);
    }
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
    toJSON() {
        return { matrix: this.#matrix, ...optional('timeReversal', this.#timeReversal) };
    }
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
    equals(other) {
        const o = instance(other, CartesianOp, 'other', 'CartesianOp.equals');
        const operation = 'CartesianOp.equals';
        return call(() => native.cartesian_op_equals(this.#input(operation), operationInput(o, 'the other operation', operation)));
    }
    /** The input of the operation, of `operation`. */
    #input(operation) {
        return operationInput(this, 'the operation', operation);
    }
}
/** The description of a Cartesian operation that the crate wrote next, frozen. */
function readCartesianDescription(r) {
    const kind = r.text();
    const n = r.number();
    const axis = r.option((t) => t.numbers());
    const sense = r.option((t) => t.text());
    return Object.freeze({ kind, n, axis, sense, hasTimeReversal: r.boolean() });
}
/** The matrix the native module holds of an `OrthogonalMatrix` (`OrthogonalMatrix` sets it). */
let heldMatrix;
/** The matrix the native module holds of the `OrthogonalMatrix` that a caller passes as `name`
 * to `operation` (`Tensor.rotated`), taken as `unknown`, so that the declarations name no type of
 * the native module: a `TypeError` for a value that is no `OrthogonalMatrix`. */
export function heldMatrixOf(value, name, operation) {
    return heldMatrix(instance(value, OrthogonalMatrix, name, operation));
}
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
export class OrthogonalMatrix {
    #held;
    static {
        heldMatrix = (m) => m.#held;
    }
    constructor(...args) {
        this.#held =
            args[0] === GIVEN
                ? args[1]
                : call(() => {
                    const operation = 'OrthogonalMatrix';
                    const { tolerance } = optionsOf(args[1], operation, ['tolerance']);
                    const matrix = Input.of(operation, (w) => w.rows(args[0], 'the matrix', 'numbers'));
                    return native.orthogonal_matrix_new(matrix, tolerance, false);
                });
        Object.freeze(this);
    }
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
    static fromJSON(json) {
        const operation = 'OrthogonalMatrix.fromJSON';
        const fields = jsonObject(json, 'OrthogonalMatrix', '{ matrix, tolerance? }', operation);
        const matrix = Input.of(operation, (w) => w.rows(fields['matrix'], 'matrix', 'numbers'));
        return given(OrthogonalMatrix, call(() => native.orthogonal_matrix_new(matrix, fields['tolerance'], true)));
    }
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
    matrix() {
        return Flat.read(call(() => this.#held.matrix()), (r) => r.rows());
    }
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
    isProper() {
        return this.#held.is_proper();
    }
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
    toJSON() {
        return { matrix: this.matrix(), ...optional('tolerance', this.#held.tolerance()) };
    }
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
    equals(other) {
        const o = instance(other, OrthogonalMatrix, 'other', 'OrthogonalMatrix.equals');
        return this.#held.equals(o.#held);
    }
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
export class CartesianGroup {
    #held;
    constructor(...args) {
        if (args[0] === GIVEN) {
            this.#held = args[1];
        }
        else {
            const operation = 'CartesianGroup';
            const ops = operationsArgument(args[0], 'the operations', operation);
            const { tolerance } = optionsOf(args[1], operation, ['tolerance']);
            const input = operationsInput(ops, 'the operations', operation);
            this.#held = call(() => native.cartesian_group_new(input, tolerance, false));
        }
        Object.freeze(this);
    }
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
    static fromJSON(json) {
        const operation = 'CartesianGroup.fromJSON';
        return within(operation, () => {
            const fields = jsonObject(json, 'CartesianGroup', '{ operations, tolerance? }', operation);
            const operations = jsonFilled(jsonParts(fields['operations'], 'operations', operation, CartesianOp.fromJSON), 'operations', operation);
            const ops = operationsInput(operations, 'operations', operation);
            const held = call(() => native.cartesian_group_new(ops, fields['tolerance'], true));
            return given(CartesianGroup, held);
        });
    }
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
    operations() {
        return cartesianOperationsOf(call(() => this.#held.operations()));
    }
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
    exactOperations() {
        return cartesianOperationsOf(call(() => this.#held.exact_operations()));
    }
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
    maxDeviation() {
        return this.#held.max_deviation();
    }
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
    operatorDeviation() {
        return this.#held.operator_deviation();
    }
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
    tolerance() {
        return this.#held.tolerance();
    }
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
    describeOperations() {
        return Flat.read(call(() => this.#held.describe_operations()), (r) => r.list(readCartesianDescription));
    }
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
    isCentrosymmetric() {
        return this.#held.is_centrosymmetric();
    }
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
    isPolar() {
        return this.#held.is_polar();
    }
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
    isEnantiomorphic() {
        return this.#held.is_enantiomorphic();
    }
    pointGroup() {
        return cartesianIdentifiedOf(call(() => this.#held.point_group()));
    }
    tensorForm(spec) {
        const [rank, kind, intrinsic, parity] = specArgument(spec, 'the specification', 'CartesianGroup.tensorForm');
        return tensorFormOf(call(() => this.#held.tensor_form(rank, kind, intrinsic, parity)));
    }
    allowsProperty(property) {
        return call(() => this.#held.allows_property(property));
    }
    allowedProperties() {
        return Object.freeze(call(() => this.#held.allowed_properties()));
    }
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
    siteSymmetry(direction, options) {
        const operation = 'CartesianGroup.siteSymmetry';
        const { tolerance } = optionsOf(options, operation, ['tolerance']);
        const input = Input.of(operation, (w) => w.numbers(direction, 'the direction'));
        return cartesianSiteSymmetryOf(call(() => this.#held.site_symmetry(input, tolerance)));
    }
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
    orbit(direction, options) {
        const operation = 'CartesianGroup.orbit';
        const { tolerance } = optionsOf(options, operation, ['tolerance']);
        const input = Input.of(operation, (w) => w.numbers(direction, 'the direction'));
        return orbitOf('float', call(() => this.#held.orbit(input, tolerance)));
    }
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
    toJSON() {
        return { operations: this.operations(), tolerance: this.tolerance() };
    }
}
/** The Cartesian group the native module holds (`HeldCartesianGroup`), the result of a call of
 * the crate, taken as `unknown`, so that the declarations name no type of the native module. */
export function cartesianGroupOf(held) {
    return given(CartesianGroup, held);
}
/** The point group identified of a result of the crate, or `undefined` for none: its family, the
 * ordinal of its key, the number of its setting where it has one, the orientation and the
 * correspondence. */
export function cartesianIdentifiedOf(data) {
    return Flat.read(data, (r) => r.option((t) => {
        const key = keyOf(t.text(), t.number());
        const setting = t.option((u) => u.number());
        const orientation = t.rows();
        return given(CartesianIdentified, key, setting === undefined ? undefined : settingOf(key, setting), orientation, t.numbers());
    }));
}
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
export class CartesianIdentified {
    #key;
    #setting;
    #orientation;
    #correspondence;
    constructor(token, key, setting, orientation, correspondence) {
        if (token !== GIVEN) {
            throw new TypeError('CartesianIdentified: a group is identified by symcrys, as pointGroup() of a CartesianGroup ' +
                'or of the site symmetry of a Cartesian direction');
        }
        this.#key = key;
        this.#setting = setting;
        this.#orientation = orientation;
        this.#correspondence = correspondence;
        Object.freeze(this);
    }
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
    static fromJSON(type, json) {
        const operation = 'CartesianIdentified.fromJSON';
        return within(operation, () => {
            const family = familyOfType(type, POINT_FAMILIES, operation);
            const fields = jsonObject(json, 'CartesianIdentified', '{ key, setting?, orientation, correspondence }', operation);
            const { key, setting } = keyAndSetting(type, family, fields, operation);
            const dimension = DIMENSIONS[family];
            const orientation = jsonRows(fields['orientation'], 'orientation', operation);
            jsonOfDimension(orientation.length, 'orientation', dimension, 'the family', operation);
            orientation.forEach((row, i) => jsonOfDimension(row.length, `row ${i} of orientation`, dimension, 'the family', operation));
            const correspondence = generatorsOf(fields['correspondence'], key, operation);
            return given(CartesianIdentified, key, setting, orientation, correspondence);
        });
    }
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
    key() {
        return this.#key;
    }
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
    setting() {
        return this.#setting;
    }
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
    orientation() {
        return this.#orientation;
    }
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
    correspondence() {
        return this.#correspondence;
    }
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
    toJSON() {
        return {
            key: this.#key,
            ...optional('setting', this.#setting),
            orientation: this.#orientation,
            correspondence: this.#correspondence,
        };
    }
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
    equals(other) {
        const o = instance(other, CartesianIdentified, 'other', 'CartesianIdentified.equals');
        return (familyOf(o.#key) === familyOf(this.#key) &&
            o.#key === this.#key &&
            sameOptional(this.#setting, o.#setting, (a, b) => a.equals(b)) &&
            sameNumbers(this.#orientation, o.#orientation) &&
            sameNumbers(this.#correspondence, o.#correspondence));
    }
}
/** The key and the setting of the JSON form of an identification in the family of `type`, which
 * `operation` reads: a `RangeError` for a setting of another key. */
export function keyAndSetting(type, family, fields, operation) {
    const key = jsonText(fields['key'], 'key', operation, (k) => keyOf(family, call(() => native.key_of_result_from_json(family, k))));
    const setting = jsonOptional(fields['setting'], (s) => jsonText(s, 'setting', operation, (json) => Setting.fromJSON(type, json)));
    if (setting !== undefined && setting.key() !== key) {
        throw new RangeError(`${operation}: setting, ${String(setting)}, is one of ${String(setting.key())}, not of key, ${String(key)}`);
    }
    return { key, setting };
}
/** The change of the JSON form of an identification in `family`, `value`, that `operation` reads,
 * of the dimension of the family: a `RangeError` for another, in the one text of every reader for
 * parts of different dimensions (`jsonOfDimension`). Every reader of an identification with a
 * change reads it here. */
export function changeOfFamily(value, family, operation) {
    const change = jsonPart(value, 'changeFromStandard', operation, CoordinateChange.fromJSON);
    jsonOfDimension(change.linearPart().length, 'changeFromStandard', DIMENSIONS[family], 'the family', operation);
    return change;
}
/** The correspondence of a JSON form of a group identified that `operation` reads, for each
 * operation of the group the index of one of the standard setting of `key`: a `TypeError` for a
 * value that is no list of integers, a `RangeError` for an index of no operation, another number
 * than that of the operations, or an operation without an index. A point group and a group with
 * translations are identified by all their operations, a Cartesian group by those of the caller
 * ({@link generatorsOf}). */
export function correspondenceOf(value, key, operation) {
    // Typed as those of a crystal class, as the overloads type them per family.
    const order = key.standardSetting().operations().length;
    const correspondence = jsonIndices(value, 'correspondence', order, operation);
    if (correspondence.length !== order) {
        throw new RangeError(`${operation}: correspondence holds one index per operation of ${String(key)}, ${order}, not ${correspondence.length}`);
    }
    jsonOnto(correspondence, order, String(key), operation);
    return correspondence;
}
/** The correspondence of a JSON form of a `CartesianIdentified` that `operation` reads: for each
 * operation of the caller, any that generate the group, the index of an operation of the standard
 * setting of `key`: a `TypeError` for a value that is no list of integers, a `RangeError` for an
 * empty list, an index of no operation or operations that generate another group, which the crate
 * is asked. */
function generatorsOf(value, key, operation) {
    // Typed as the operations without time reversal, as the overloads type them per kind.
    const operations = key.standardSetting().cartesianOperations();
    const correspondence = jsonFilled(jsonIndices(value, 'correspondence', operations.length, operation), 'correspondence', operation);
    const generated = new CartesianGroup(correspondence.map((i) => operations[i])).pointGroup()?.key();
    if (generated !== key) {
        throw new RangeError(`${operation}: correspondence holds operations that generate ${String(generated)}, not the group ${String(key)}`);
    }
    return correspondence;
}
