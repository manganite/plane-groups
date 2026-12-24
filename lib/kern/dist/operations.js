// The class `SymOp` (`crates/MAPPING.md`, "Operations", rule G, decision 4): a symmetry operation
// (W, w) in a lattice basis, an immutable value of its linear part, its translation part (of an
// affine operation) and its time reversal (of an operation of a magnetic group), which it passes
// to the native module with each question. Every value is made, read, written, compared and
// answered by the crate.
import * as native from '../pkg/symcrys_wasm.js';
import { entriesOf, options as optionsOf } from './arguments.js';
import { CoordinateChange, changeInput } from './change.js';
import { affineDescriptionOf } from './descriptions.js';
import { call } from './errors.js';
import { Flat, Input } from './flat.js';
import { Hkl, Uvw } from './indices.js';
import { GIVEN, given, instance, jsonObject, optional, typed } from './values.js';
import { imageOf, pointInput, vectorInput } from './vectors.js';
/** The fields of the operation that the crate wrote next. */
function operationFields(r) {
    const linear = r.rows();
    const translation = r.option((t) => t.rationals());
    return [linear, translation, r.option((t) => t.boolean())];
}
/** The operation that the crate wrote next. */
export function readOperation(r) {
    return given(SymOp, operationFields(r));
}
/** The operations of a result of the crate, a list of operations. */
export function operationsOf(data) {
    return Flat.read(data, (r) => r.list(readOperation));
}
/** The operation of a result of the crate. */
export function operationOf(data) {
    return Flat.read(data, readOperation);
}
/**
 * Writes an operation of its parts, named `name`, as the native module reads it (`Given` of
 * `src/operations.rs`): the rows of its linear part, its translation part and its time reversal,
 * each an option; the translation part of `Rational`s that a caller passes, or of the rationals
 * of a JSON form (`rationalForms`).
 */
function writeOperation(w, linear, translation, timeReversal, name) {
    w.rows(linear, `the linear part of ${name}`, 'integers');
    w.option(translation, (w, t) => w.rationals(t, `the translation part of ${name}`));
    w.option(timeReversal, (w, t) => w.boolean(t, `the time reversal of ${name}`));
}
/** Writes the operation `op`, named `name`. */
export function writeOp(w, op, name) {
    writeOperation(w, op.linearPart(), op.translationPart(), op.timeReversal(), name);
}
/** The input of the operation `op`, named `name`, an argument of `operation`. */
function operationInput(op, name, operation) {
    return Input.of(operation, (w) => writeOp(w, op, name));
}
/** The input of the operations `ops`, named `name`, an argument of `operation`: their list. */
export function operationsInput(ops, name, operation) {
    return Input.of(operation, (w) => w.list(ops, name, writeOp, 'operation'));
}
/** The list of operations `name` that a caller passes to `operation`, as the native module reads
 * it: a `TypeError` for a value that is no array or an entry that is no `SymOp`. */
export function operationsArgument(value, name, operation) {
    const ops = entriesOf(typed(value, 'array', name, operation)).map((op, i) => instance(op, SymOp, `operation ${i} of ${name}`, operation));
    return operationsInput(ops, name, operation);
}
/** The argument `name` of `operation` that is to be a `SymOp`. */
function operationArgument(value, name, operation) {
    return instance(value, SymOp, name, operation);
}
/** The time reversal of the options of the constructor of `operation`: `undefined` for none. */
function timeReversalOption(value, operation) {
    return optionsOf(value, operation, ['timeReversal']).timeReversal;
}
/**
 * A symmetry operation (W, w) in the basis of a lattice, which carries the point x to Wx + w.
 *
 * The linear part W is an integer matrix of determinant 1 or −1, the translation part w a column of
 * fractions. An operation of a point group ({@link PointOp}) has no translation part; one of a
 * group with translations ({@link AffineOp}) always has one, also where it is zero. An operation of
 * a magnetic group also states whether it is combined with time reversal. Products are exact, and
 * so are the images of directions, faces and points in fractions.
 *
 * `T` is the type of the time reversal, `undefined` or `boolean`, `W` that of the translation part,
 * `undefined` or an array of {@link Rational}. Immutable.
 *
 * An operation is written and read as a general position, the coordinates of the image of the point
 * x, y, z: `-x,-y,z+1/2`. That of a magnetic group adds the image of the magnetic moment, in whose
 * signs time reversal shows: `-x,y,-z [u,-v,w]` for 2′ along b.
 *
 * Guide: {@link https://manganite.github.io/symcrys/operations.html#operations | Operations}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#text-form-of-operations | Text form of operations}.
 *
 * @example
 * ```ts
 * import { SymOp } from 'symcrys';
 *
 * const screw = SymOp.parse('-x,-y,z+1/2', { affine: true });
 * screw.linearPart(); // => [[-1, 0, 0], [0, -1, 0], [0, 0, 1]]
 * screw.translationPart().map(String); // => ['0', '0', '1/2']
 * screw.compose(screw).toString(); // => 'x,y,z+1'
 * ```
 */
export class SymOp {
    #linear;
    #translation;
    #timeReversal;
    constructor(...args) {
        const [linear, translation, timeReversal] = args[0] === GIVEN
            ? args[1]
            : Flat.read(call(() => {
                const reversal = timeReversalOption(args[2], 'SymOp');
                return native.sym_op_new(Input.of('SymOp', (w) => writeOperation(w, args[0], args[1], reversal, 'the operation')));
            }), operationFields);
        this.#linear = linear;
        this.#translation = translation;
        this.#timeReversal = timeReversal;
        Object.freeze(this);
    }
    static read(linear, translation, options) {
        const operation = 'SymOp.read';
        const timeReversal = timeReversalOption(options, operation);
        const op = Input.of(operation, (w) => {
            w.rows(linear, 'the linear part of the operation', 'integers');
            w.numbers(translation, 'the translation part of the operation');
            w.option(timeReversal, (w, t) => w.boolean(t, 'the time reversal of the operation'));
        });
        return operationOf(call(() => native.sym_op_read(op)));
    }
    static identity(dimension, options) {
        const { affine, magnetic } = optionsOf(options, 'SymOp.identity', ['affine', 'magnetic']);
        return operationOf(call(() => native.sym_op_identity(dimension, affine, magnetic)));
    }
    static parse(text, options) {
        const { affine, magnetic } = optionsOf(options, 'SymOp.parse', ['affine', 'magnetic']);
        return operationOf(call(() => native.sym_op_parse(text, affine, magnetic)));
    }
    /**
     * Reads the JSON form that {@link SymOp.toJSON} writes,
     * `{ linear, translation?, timeReversal? }`.
     *
     * @throws TypeError where `json` is no object of the parts of an operation; the errors of the
     * constructor.
     * @example
     * ```ts
     * import { SymOp } from 'symcrys';
     *
     * SymOp.fromJSON(JSON.parse('{"linear":[[0,1],[1,0]]}')).toString(); // => 'y,x'
     * ```
     */
    static fromJSON(json) {
        const operation = 'SymOp.fromJSON';
        const fields = jsonObject(json, 'SymOp', '{ linear, translation?, timeReversal? }', operation);
        const input = Input.of(operation, (w) => {
            w.rows(fields['linear'], 'linear', 'integers');
            w.option(fields['translation'], (w, t) => w.entries(t, 'translation', 'rationalForms'));
            w.option(fields['timeReversal'], (w, t) => w.boolean(t, 'timeReversal'));
        });
        return operationOf(call(() => native.sym_op_from_json(input)));
    }
    /**
     * The linear part W, its rows.
     *
     * @example
     * ```ts
     * import { SymOp } from 'symcrys';
     *
     * SymOp.parse('-x').linearPart(); // => [[-1]]
     * ```
     */
    linearPart() {
        return this.#linear;
    }
    /**
     * The translation part w; `undefined` for a point operation.
     *
     * @example
     * ```ts
     * import { SymOp } from 'symcrys';
     *
     * SymOp.parse('-x+1/2', { affine: true }).translationPart().map(String); // => ['1/2']
     * SymOp.parse('-x').translationPart(); // => undefined
     * ```
     */
    translationPart() {
        return this.#translation;
    }
    /**
     * Whether an operation of a magnetic group is combined with time reversal; `undefined` for an
     * operation of a group without time reversal.
     *
     * @example
     * ```ts
     * import { SymOp } from 'symcrys';
     *
     * SymOp.parse('-x,-y,z,-1', { magnetic: true }).timeReversal(); // => true
     * SymOp.parse('-x,-y,z').timeReversal(); // => undefined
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
     * import { SymOp } from 'symcrys';
     *
     * SymOp.parse('x,y,-z [-u,-v,w]', { magnetic: true }).hasTimeReversal(); // => false
     * SymOp.parse('x,y,-z [u,v,-w]', { magnetic: true }).hasTimeReversal(); // => true
     * ```
     */
    hasTimeReversal() {
        return call(() => native.sym_op_has_time_reversal(this.#input('SymOp.hasTimeReversal')));
    }
    /**
     * The product of two operations, `other` applied first: (W₁, w₁)(W₂, w₂) = (W₁W₂, W₁w₂ + w₁).
     *
     * It is combined with time reversal where one of the two is and the other is not. The translation
     * part is not reduced modulo the lattice.
     *
     * @throws TypeError where `other` is no `SymOp` or one with other parts (with a translation part
     * and without, of a magnetic group and not); a `RangeError` for one of another dimension; a
     * {@link SymcrysError} of the kind `Overflow` where an entry of the product does not fit.
     * @example
     * ```ts
     * import { SymOp } from 'symcrys';
     *
     * const four = SymOp.parse('-y,x,z');
     * four.compose(four).toString(); // => '-x,-y,z'
     * ```
     */
    compose(other) {
        const operation = 'SymOp.compose';
        const o = operationArgument(other, 'other', operation);
        return operationOf(call(() => native.sym_op_compose(this.#input(operation), operationInput(o, 'the other operation', operation))));
    }
    /**
     * The inverse (W⁻¹, −W⁻¹w), with the same time reversal.
     *
     * The translation part is not reduced modulo the lattice.
     *
     * @throws a {@link SymcrysError} of the kind `Overflow` where an entry of the inverse does not
     * fit.
     * @example
     * ```ts
     * import { SymOp } from 'symcrys';
     *
     * SymOp.parse('-y,x,z').inverse().toString(); // => 'y,-x,z'
     * ```
     */
    inverse() {
        return operationOf(call(() => native.sym_op_inverse(this.#input('SymOp.inverse'))));
    }
    point(x) {
        const operation = 'SymOp.point';
        const [kind, point] = pointInput(x, operation);
        return imageOf(kind, call(() => native.sym_op_point(this.#input(operation), kind, point)));
    }
    /**
     * The image W[uvw] of a lattice direction; the translation part does not act on it.
     *
     * @throws TypeError where `uvw` is no `Uvw`; a `RangeError` for a direction of another dimension;
     * a {@link SymcrysError} of the kind `Overflow` where an index of the image does not fit.
     * @example
     * ```ts
     * import { SymOp, Uvw } from 'symcrys';
     *
     * SymOp.parse('-y,x,z').direction(new Uvw(1, 1, 0)).toString(); // => '[-110]'
     * ```
     */
    direction(uvw) {
        const operation = 'SymOp.direction';
        const d = instance(uvw, Uvw, 'uvw', operation);
        const indices = vectorInput('indices', d.indices, 'the indices of the direction', operation);
        return given(Uvw, Flat.read(call(() => native.sym_op_direction(this.#input(operation), indices)), (r) => r.numbers()));
    }
    /**
     * The image of a face, (hkl)W⁻¹.
     *
     * Miller indices are coordinates in the reciprocal basis, so that they change with the inverse of
     * W, not with W: a direction that lies in the face lies in its image after the operation. The
     * translation part does not act on a face.
     *
     * @throws TypeError where `hkl` is no `Hkl`; a `RangeError` for a face of another dimension; a
     * {@link SymcrysError} of the kind `Overflow` where an index of the image does not fit.
     * @example
     * ```ts
     * import { Hkl, SymOp } from 'symcrys';
     *
     * SymOp.parse('-y,x-y,z').face(new Hkl(1, 0, 0)).toString(); // => '(-110)'
     * ```
     */
    face(hkl) {
        const operation = 'SymOp.face';
        const f = instance(hkl, Hkl, 'hkl', operation);
        const indices = vectorInput('indices', f.indices, 'the indices of the face', operation);
        return given(Hkl, Flat.read(call(() => native.sym_op_face(this.#input(operation), indices)), (r) => r.numbers()));
    }
    /**
     * The operation in the coordinate system to which a change (P, p) leads: W′ = P⁻¹WP and
     * w′ = P⁻¹(w + (W − I)p), with the same time reversal.
     *
     * The translation part is not reduced modulo the lattice. A point operation takes a change
     * without a shift of origin: it fixes the origin, and from another one it would have a
     * translation part.
     *
     * @throws TypeError where `change` is no `CoordinateChange`; a `RangeError` for a change of
     * another dimension; a {@link SymcrysError} of the kind `InvalidInput` where W′ is no integer
     * matrix, as the operation does not keep the lattice of the new basis vectors, `NotChangeOfBasis`
     * for a point operation and a change with a shift of origin, `Overflow` where an entry does not
     * fit.
     * @example
     * ```ts
     * import { CoordinateChange, Rational, SymOp } from 'symcrys';
     *
     * const [zero, one] = [Rational.ZERO, Rational.ONE];
     * const swap = CoordinateChange.fromLinear([[zero, one], [one, zero]]);
     * SymOp.parse('-x,y').transformed(swap).toString(); // => 'x,-y'
     * ```
     */
    transformed(change) {
        const operation = 'SymOp.transformed';
        const c = instance(change, CoordinateChange, 'change', operation);
        return operationOf(call(() => native.sym_op_transformed(this.#input(operation), changeInput(c, operation))));
    }
    /**
     * What the operation is: its kind, its linear part, the location of its symmetry element, and its
     * screw or glide vector.
     *
     * Any operation with a translation part and without time reversal is described, such as a product
     * or an operation of a site-symmetry group, as it is given and not modulo the lattice: `x+1,y` is
     * a translation, not the identity. It belongs to no setting, so that the sign of its axis can
     * differ from that in a setting ({@link OperationDescription.axis}).
     *
     * @throws TypeError for a point operation or an operation of a magnetic group; a
     * {@link SymcrysError} of the kind `InvalidInput` where the linear part is no operation of a
     * crystallographic point group, such as `x+y,y`, `Overflow` where a field of the description does
     * not fit.
     * @example
     * ```ts
     * import { Rational, SymOp } from 'symcrys';
     *
     * // The glide reflection of pg, shifted by one cell along a, -x+1,y+1/2: its line is x = 1/2.
     * const d = new SymOp([[-1, 0], [0, 1]], [Rational.ONE, new Rational(1, 2)]).describe();
     * [d.kind, String(d.location)]; // => ['GlideReflection', '1/2,y']
     * ```
     */
    describe() {
        // The native module refuses an operation of another kind, as it knows the kind of the parts.
        return affineDescriptionOf(call(() => native.sym_op_describe(this.#input('SymOp.describe'))));
    }
    /**
     * The operation as a general position, the coordinates of the image of the point x, y, z, which
     * {@link SymOp.parse} reads.
     *
     * An operation of a magnetic group, with time reversal or without, adds the image of the magnetic
     * moment `[u,v,w]`, `-x,y,-z [u,-v,w]` for 2′ along b. Its components are those along the basis
     * vectors, and time reversal shows in their signs only.
     *
     * @example
     * ```ts
     * import { SymOp } from 'symcrys';
     *
     * SymOp.parse('-x , y , -z , -1', { magnetic: true }).toString(); // => '-x,y,-z [u,-v,w]'
     * ```
     */
    toString() {
        return call(() => native.sym_op_to_string(this.#input('SymOp.toString')));
    }
    /**
     * The JSON form, the linear part, and the translation part and the time reversal where the
     * operation has them, which {@link SymOp.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { SymOp } from 'symcrys';
     *
     * JSON.stringify(SymOp.parse('-x,y,z+1/2', { affine: true })); // => '{"linear":[[-1,0,0],[0,1,0],[0,0,1]],"translation":[{"numerator":0,"denominator":1},{"numerator":0,"denominator":1},{"numerator":1,"denominator":2}]}'
     * ```
     */
    toJSON() {
        return {
            linear: this.#linear,
            ...optional('translation', this.#translation),
            ...optional('timeReversal', this.#timeReversal),
        };
    }
    /**
     * Whether the two are the same operation; operations of different dimensions or with different
     * parts never are.
     *
     * @throws TypeError where `other` is no `SymOp`.
     * @example
     * ```ts
     * import { SymOp } from 'symcrys';
     *
     * SymOp.parse('-y,x').equals(SymOp.parse('x,y').compose(SymOp.parse('-y,x'))); // => true
     * SymOp.parse('x').equals(SymOp.parse('x', { affine: true })); // => false
     * ```
     */
    equals(other) {
        const operation = 'SymOp.equals';
        const o = operationArgument(other, 'other', operation);
        return call(() => native.sym_op_equals(this.#input(operation), operationInput(o, 'the other operation', operation)));
    }
    /** The input of the operation, an argument of `operation`. */
    #input(operation) {
        return operationInput(this, 'the operation', operation);
    }
}
