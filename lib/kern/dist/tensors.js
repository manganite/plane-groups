// The property tensors (`crates/MAPPING.md`, "Tensors"): the enumerations of rule E, unions of
// the names of the variants of the crate, generated from it (`scripts/members.mjs`), with their
// functions; the specifications `TensorSpec` and `MagneticTensorSpec`, immutable values of their
// fields, which they pass to the native module with each question; the form of a tensor under a
// group, `TensorForm`, with its `ComponentClass`es, results that hold the data the crate gave; and
// `Tensor`, which the crate checks within a tolerance when it is made and which holds the crate's
// value in the WebAssembly module, released by the garbage collector (rule Q). Every answer is the
// crate's.
import * as native from '../pkg/symcrys_wasm.js';
import { jsonFilled, jsonIndex, jsonIndices, jsonInteger, jsonList, jsonNumber, jsonPart, jsonParts, jsonRows, options as optionsOf, } from './arguments.js';
import { heldMatrixOf } from './cartesian.js';
import { call, within } from './errors.js';
import { Flat, Input } from './flat.js';
import * as members from './members.js';
import { GIVEN, counted, describe, given, instance, jsonObject, optional, sameNumbers } from './values.js';
/** The functions of {@link TensorKind}. */
export const TensorKind = Object.freeze({
    ALL: members.TensorKind,
    format: (x) => call(() => native.tensor_kind_format(x)),
    parse: (text) => call(() => native.tensor_kind_parse(text)),
});
/** The functions of {@link TensorRank}. */
export const TensorRank = Object.freeze({
    ALL: members.TensorRank,
    number: (x) => call(() => native.tensor_rank_number(x)),
    from: (indices) => call(() => native.tensor_rank_from(indices)),
    compare: (a, b) => call(() => native.tensor_rank_compare(a, b)),
});
/** The functions of {@link IntrinsicSymmetry}. */
export const IntrinsicSymmetry = Object.freeze({
    ALL: members.IntrinsicSymmetry,
    appliesAt: (x, rank) => call(() => native.intrinsic_symmetry_applies_at(x, rank)),
    format: (x) => call(() => native.intrinsic_symmetry_format(x)),
    parse: (text) => call(() => native.intrinsic_symmetry_parse(text)),
});
/** The functions of {@link TimeParity}. */
export const TimeParity = Object.freeze({
    ALL: members.TimeParity,
    format: (x) => call(() => native.time_parity_format(x)),
    parse: (text) => call(() => native.time_parity_parse(text)),
});
/** The functions of {@link MagneticTensorProperty}. */
export const MagneticTensorProperty = Object.freeze({
    ALL: members.MagneticTensorProperty,
    voigtFactors: (x) => Flat.read(call(() => native.magnetic_tensor_property_voigt_factors(x)), (r) => r.option((t) => t.list((u) => u.text()))),
    spec: (x) => magneticSpecOf(call(() => native.magnetic_tensor_property_spec(x))),
    format: (x) => call(() => native.magnetic_tensor_property_format(x)),
    parse: (text) => call(() => native.magnetic_tensor_property_parse(text)),
});
/** The functions of {@link VoigtFactor}. */
export const VoigtFactor = Object.freeze({
    ALL: members.VoigtFactor,
    factor: (x) => call(() => native.voigt_factor_factor(x)),
});
/** The specification of the fields the crate gave, the first three of `fields`: of a result of
 * the crate, and of the fields of a magnetic one. */
export function specOf(fields) {
    return given(TensorSpec, Object.freeze(fields.slice(0, 3)));
}
/** The magnetic specification of a result of the crate, its fields and its time parity. */
function magneticSpecOf(fields) {
    return given(MagneticTensorSpec, specOf(fields), fields[3]);
}
/** The fields of a specification of the package, or of the specification of a magnetic one, and
 * the time parity of a magnetic one, as the native module reads them: a `TypeError` for a value
 * that is neither, the argument `name` of `operation`. */
export function specArgument(value, name, operation) {
    if (value instanceof MagneticTensorSpec) {
        const spec = value.spec();
        return [spec.rank(), spec.kind(), spec.intrinsicSymmetry(), value.timeParity()];
    }
    if (value instanceof TensorSpec)
        return [value.rank(), value.kind(), value.intrinsicSymmetry(), undefined];
    throw new TypeError(`${operation}: ${name} must be an instance of TensorSpec or MagneticTensorSpec, not ${describe(value)}`);
}
/**
 * The specification of a property tensor: its rank, whether it is polar or axial, and its intrinsic
 * symmetry.
 *
 * The form of a tensor under a group is asked for with it ({@link Setting.tensorForm}). It says
 * nothing about time reversal: a crystal class takes it for a time-even tensor, and for a magnetic
 * point group a {@link MagneticTensorSpec} adds the time parity. A property with a name has its own
 * ({@link TensorProperty.spec}). Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/tensors.html#the-kind-of-a-tensor | The kind of a tensor}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#tensors | Tensors}.
 *
 * @example
 * ```ts
 * import { CrystalClass, TensorSpec } from 'symcrys';
 *
 * // The elastic stiffness c_ijkl of m-3m has c11, c12 and c44.
 * const elastic = new TensorSpec('Four', 'Polar', 'SymmetricPairsExchangeable');
 * CrystalClass.of('m-3m').standardSetting().tensorForm(elastic).parameters().length; // => 3
 * ```
 */
export class TensorSpec {
    #fields;
    constructor(...args) {
        this.#fields =
            args[0] === GIVEN
                ? args[1]
                : Object.freeze(call(() => native.tensor_spec_new(args[0], args[1], args[2], false)));
        Object.freeze(this);
    }
    /**
     * Reads the JSON form that {@link TensorSpec.toJSON} writes, `{ rank, kind, intrinsicSymmetry }`.
     *
     * @throws TypeError where `json` is no object of these fields; the errors of the constructor.
     * @example
     * ```ts
     * import { TensorSpec } from 'symcrys';
     *
     * const spec = new TensorSpec('Two', 'Axial', 'General');
     * TensorSpec.fromJSON(JSON.parse(JSON.stringify(spec))).equals(spec); // => true
     * ```
     */
    static fromJSON(json) {
        const fields = jsonObject(json, 'TensorSpec', '{ rank, kind, intrinsicSymmetry }', 'TensorSpec.fromJSON');
        return given(TensorSpec, Object.freeze(call(() => native.tensor_spec_new(fields['rank'], fields['kind'], fields['intrinsicSymmetry'], true))));
    }
    /**
     * The rank.
     *
     * @example
     * ```ts
     * import { TensorProperty } from 'symcrys';
     *
     * TensorProperty.spec('Gyrotropic').rank(); // => 'Two'
     * ```
     */
    rank() {
        return this.#fields[0];
    }
    /**
     * Whether the tensor is polar or axial.
     *
     * @example
     * ```ts
     * import { TensorProperty } from 'symcrys';
     *
     * TensorProperty.spec('Ferroaxial').kind(); // => 'Axial'
     * ```
     */
    kind() {
        return this.#fields[1];
    }
    /**
     * The symmetry under exchange of its own indices.
     *
     * @example
     * ```ts
     * import { TensorProperty } from 'symcrys';
     *
     * TensorProperty.spec('Piezoelectric').intrinsicSymmetry(); // => 'SymmetricLastPair'
     * ```
     */
    intrinsicSymmetry() {
        return this.#fields[2];
    }
    /**
     * The JSON form, `{ rank, kind, intrinsicSymmetry }`, which {@link TensorSpec.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { TensorProperty } from 'symcrys';
     *
     * JSON.stringify(TensorProperty.spec('Pyroelectric')); // => '{"rank":"One","kind":"Polar","intrinsicSymmetry":"General"}'
     * ```
     */
    toJSON() {
        return { rank: this.rank(), kind: this.kind(), intrinsicSymmetry: this.intrinsicSymmetry() };
    }
    /**
     * Whether the two are the same specification.
     *
     * @throws TypeError where `other` is no `TensorSpec`.
     * @example
     * ```ts
     * import { TensorProperty, TensorSpec } from 'symcrys';
     *
     * TensorProperty.spec('Piezoelectric').equals(new TensorSpec('Three', 'Polar', 'SymmetricLastPair')); // => true
     * ```
     */
    equals(other) {
        const o = instance(other, TensorSpec, 'other', 'TensorSpec.equals');
        return call(() => native.tensor_spec_equals([...this.#fields], [...o.#fields]));
    }
}
/**
 * The specification of a property tensor for a magnetic point group: a {@link TensorSpec} and
 * whether the tensor is time-even or time-odd. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/tensors.html#the-kind-of-a-tensor | The kind of a tensor}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#tensors | Tensors}.
 *
 * @example
 * ```ts
 * import { MagneticTensorProperty, MagneticTensorSpec, TensorSpec } from 'symcrys';
 *
 * // The magnetoelectric tensor α_ij: axial, of rank 2, time-odd.
 * const alpha = new MagneticTensorSpec(new TensorSpec('Two', 'Axial', 'General'), 'Odd');
 * alpha.equals(MagneticTensorProperty.spec('Magnetoelectric')); // => true
 * ```
 */
export class MagneticTensorSpec {
    #spec;
    #timeParity;
    constructor(...args) {
        if (args[0] === GIVEN) {
            this.#spec = args[1];
            this.#timeParity = args[2];
        }
        else {
            const spec = instance(args[0], TensorSpec, 'the specification', 'MagneticTensorSpec');
            const fields = call(() => native.magnetic_tensor_spec_new(spec.rank(), spec.kind(), spec.intrinsicSymmetry(), args[1], false));
            this.#spec = specOf(fields);
            this.#timeParity = fields[3];
        }
        Object.freeze(this);
    }
    /**
     * The specification of the tensor as time-even.
     *
     * @throws TypeError where `spec` is no `TensorSpec`.
     * @example
     * ```ts
     * import { MagneticTensorSpec, TensorProperty } from 'symcrys';
     *
     * MagneticTensorSpec.from(TensorProperty.spec('Piezoelectric')).timeParity(); // => 'Even'
     * ```
     */
    static from(spec) {
        const s = instance(spec, TensorSpec, 'the specification', 'MagneticTensorSpec.from');
        return magneticSpecOf(call(() => native.magnetic_tensor_spec_from(s.rank(), s.kind(), s.intrinsicSymmetry())));
    }
    /**
     * Reads the JSON form that {@link MagneticTensorSpec.toJSON} writes, `{ spec, timeParity }`.
     *
     * @throws TypeError where `json` is no object of these fields; the errors of
     * {@link TensorSpec.fromJSON}.
     * @example
     * ```ts
     * import { MagneticTensorProperty, MagneticTensorSpec } from 'symcrys';
     *
     * const spec = MagneticTensorProperty.spec('Piezomagnetic');
     * MagneticTensorSpec.fromJSON(JSON.parse(JSON.stringify(spec))).equals(spec); // => true
     * ```
     */
    static fromJSON(json) {
        const operation = 'MagneticTensorSpec.fromJSON';
        return within(operation, () => {
            const fields = jsonObject(json, 'MagneticTensorSpec', '{ spec, timeParity }', operation);
            // The specification by its own reader, whose errors name this one (`within`).
            const spec = jsonPart(fields['spec'], 'spec', operation, TensorSpec.fromJSON);
            return magneticSpecOf(call(() => native.magnetic_tensor_spec_new(spec.rank(), spec.kind(), spec.intrinsicSymmetry(), fields['timeParity'], true)));
        });
    }
    /**
     * The specification without the time parity.
     *
     * @example
     * ```ts
     * import { MagneticTensorProperty } from 'symcrys';
     *
     * MagneticTensorProperty.spec('Ferromagnetic').spec().kind(); // => 'Axial'
     * ```
     */
    spec() {
        return this.#spec;
    }
    /**
     * Whether the tensor is time-even or time-odd.
     *
     * @example
     * ```ts
     * import { MagneticTensorProperty } from 'symcrys';
     *
     * MagneticTensorProperty.spec('Ferrotoroidic').timeParity(); // => 'Odd'
     * ```
     */
    timeParity() {
        return this.#timeParity;
    }
    /**
     * The JSON form, `{ spec, timeParity }`, which {@link MagneticTensorSpec.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { MagneticTensorProperty } from 'symcrys';
     *
     * JSON.stringify(MagneticTensorProperty.spec('Ferromagnetic')); // => '{"spec":{"rank":"One","kind":"Axial","intrinsicSymmetry":"General"},"timeParity":"Odd"}'
     * ```
     */
    toJSON() {
        return { spec: this.#spec, timeParity: this.#timeParity };
    }
    /**
     * Whether the two are the same specification.
     *
     * @throws TypeError where `other` is no `MagneticTensorSpec`.
     * @example
     * ```ts
     * import { MagneticTensorProperty, MagneticTensorSpec, TensorProperty } from 'symcrys';
     *
     * MagneticTensorProperty.spec('Pyroelectric').equals(MagneticTensorSpec.from(TensorProperty.spec('Pyroelectric'))); // => true
     * ```
     */
    equals(other) {
        const o = instance(other, MagneticTensorSpec, 'other', 'MagneticTensorSpec.equals');
        return call(() => native.magnetic_tensor_spec_equals([this.#spec.rank(), this.#spec.kind(), this.#spec.intrinsicSymmetry(), this.#timeParity], [o.#spec.rank(), o.#spec.kind(), o.#spec.intrinsicSymmetry(), o.#timeParity]));
    }
}
/** The form of a tensor of a result of the crate: its rank, the rows of its basis, its
 * parameters and the rows of its relations. */
export function tensorFormOf(data) {
    return Flat.read(data, (r) => {
        const rank = r.text();
        const basis = r.rows();
        const parameters = r.rows();
        const relations = r.rows();
        const classes = r.list((c) => {
            const components = c.rows();
            const factors = c.numbers();
            return given(ComponentClass, components, factors, c.list((t) => termOf(t.number(), t.number())));
        });
        return given(TensorForm, rank, basis, parameters, relations, classes);
    });
}
/** A term of a component class, frozen as every list of a result is. */
function termOf(of, coefficient) {
    return Object.freeze([of, coefficient]);
}
/**
 * The components of a tensor form that are the same up to a factor in every allowed tensor.
 *
 * Under a setting the components of a class are equal, or equal and opposite, the factor being 1 or
 * −1; only a totally symmetric tensor of rank 4 has the factor 1/3 as well, xxyy = xxxx/3. A class is
 * independent, or a sum of independent classes determines it. Given by
 * {@link TensorForm.componentClasses}. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/tensors.html#the-scheme-of-a-form | The scheme of a form}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#tensors | Tensors}.
 *
 * @example
 * ```ts
 * import { CrystalClass, TensorProperty } from 'symcrys';
 *
 * // The gyration tensor of -42m has g_yy = −g_xx, and no g_zz.
 * const form = CrystalClass.of('-42m').standardSetting().tensorForm(TensorProperty.spec('Gyrotropic'));
 * const [one] = form.componentClasses();
 * one?.components(); // => [[0, 0], [1, 1]]
 * one?.factors(); // => [1, -1]
 * ```
 */
export class ComponentClass {
    #components;
    #factors;
    #terms;
    constructor(token, components, factors, terms) {
        if (token !== GIVEN) {
            throw new TypeError('ComponentClass: the classes are given by componentClasses() of a form');
        }
        this.#components = components;
        this.#factors = factors;
        this.#terms = terms;
        Object.freeze(this);
    }
    /**
     * Reads the JSON form that {@link ComponentClass.toJSON} writes, `{ components, factors, terms }`.
     *
     * @throws TypeError where `json` is no object of these fields; a `RangeError` for fields that do
     * not fit each other: no component, components of different ranks or of one above 4, those
     * after the first not in their order, or the first not the lowest of a class with terms, a
     * component twice, an index that is not 0, 1 or 2, another number of factors than of components,
     * a first factor that is not 1, a sum of one term, terms not in their order or one twice, or a
     * number that is not finite; a {@link SymcrysError} of the kind `Overflow` for an index beyond
     * ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { ComponentClass } from 'symcrys';
     *
     * ComponentClass.fromJSON({ components: [[2]], factors: [1], terms: [] }).isIndependent(); // => true
     * ```
     */
    static fromJSON(json) {
        const operation = 'ComponentClass.fromJSON';
        return within(operation, () => {
            const fields = jsonObject(json, 'ComponentClass', '{ components, factors, terms }', operation);
            const components = jsonFilled(jsonList(fields['components'], 'components', operation, (c, name) => jsonIndices(c, name, 3, operation)), 'components', operation);
            const rank = components[0]?.length ?? 0;
            if (rank > 4)
                throw new RangeError(`${operation}: a component has at most 4 indices, not ${rank}`);
            const flat = (c) => c.reduce((n, i) => 3 * n + i, 0);
            components.forEach((c, i) => {
                if (c.length !== rank) {
                    throw new RangeError(`${operation}: entry ${i} of components has another number of indices than the first`);
                }
                const before = components[i - 1];
                if ((i > 1 && before && flat(c) <= flat(before)) || (i > 0 && flat(c) === flat(components[0] ?? c))) {
                    throw new RangeError(`${operation}: components must be ascending after the first, each component once`);
                }
            });
            const factors = jsonList(fields['factors'], 'factors', operation, (x, name) => jsonNumber(x, name, operation));
            if (factors.length !== components.length) {
                throw new RangeError(`${operation}: factors holds one number per component`);
            }
            if (factors[0] !== 1)
                throw new RangeError(`${operation}: entry 0 of factors is 1, not ${factors[0]}`);
            const terms = jsonList(fields['terms'], 'terms', operation, (term, name) => {
                const pair = jsonList(term, name, operation, (x) => x);
                if (pair.length !== 2) {
                    throw new RangeError(`${operation}: ${name} holds an index and a coefficient`);
                }
                return termOf(jsonInteger(pair[0], `entry 0 of ${name}`, operation, 0), jsonNumber(pair[1], `entry 1 of ${name}`, operation));
            });
            if (terms.length === 1)
                throw new RangeError(`${operation}: terms holds no entry, or two or more`);
            if (terms.some(([of], i) => i > 0 && of <= terms[i - 1][0])) {
                throw new RangeError(`${operation}: terms must be ascending by their index, each index once`);
            }
            const [first, second] = components;
            if (terms.length > 0 && first && second && flat(second) < flat(first)) {
                throw new RangeError(`${operation}: components of a class with terms must be ascending from the first on`);
            }
            return given(ComponentClass, components, factors, terms);
        });
    }
    /**
     * The components of the class, each by its indices, 0, 1, 2 for x, y, z: `[0, 1, 1]` is xyy.
     *
     * An independent class begins with its independent component; the others follow in their order.
     * Under a setting all are in their order.
     *
     * @example
     * ```ts
     * import { CrystalClass, TensorProperty } from 'symcrys';
     *
     * const form = CrystalClass.of('422').standardSetting().tensorForm(TensorProperty.spec('Gyrotropic'));
     * form.componentClasses().map((c) => c.components()); // => [[[0, 0], [1, 1]], [[2, 2]]]
     * ```
     */
    components() {
        return this.#components;
    }
    /**
     * The factor of each component: its value over that of the first component, so that the first
     * factor is 1.
     *
     * Under a setting a factor is 1 or −1, for a totally symmetric tensor of rank 4 also 1/3; under a
     * caller's group it carries the rounding of the matrices.
     *
     * @example
     * ```ts
     * import { CrystalClass, TensorProperty } from 'symcrys';
     *
     * // Quartz: d_xxx = −d_xyy = −d_yxy = −d_yyx.
     * const form = CrystalClass.of('32').standardSetting().tensorForm(TensorProperty.spec('Piezoelectric'));
     * form.componentClasses()[0]?.factors(); // => [1, -1, -1, -1]
     * ```
     */
    factors() {
        return this.#factors;
    }
    /**
     * Whether the class is independent: its first component is one of the independent components of
     * the form ({@link TensorForm.parameters}).
     *
     * @example
     * ```ts
     * import { CrystalClass, TensorSpec } from 'symcrys';
     *
     * const elastic = new TensorSpec('Four', 'Polar', 'SymmetricPairsExchangeable');
     * const form = CrystalClass.of('6/mmm').standardSetting().tensorForm(elastic);
     * form.componentClasses().map((c) => c.isIndependent()); // => [true, true, true, false, true, true]
     * ```
     */
    isIndependent() {
        return this.#terms.length === 0;
    }
    /**
     * The sum that determines the class: the independent classes in it, each as its index in the list
     * and the coefficient of its first component. Empty for an independent class.
     *
     * The first component of the class is the sum of the first components of these classes, each
     * times its coefficient. There are two of them or more: with one, the class would be a part of
     * that one.
     *
     * @example
     * ```ts
     * import { CrystalClass, TensorSpec } from 'symcrys';
     *
     * // The elastic constants of a hexagonal crystal have c66 = (c11 − c12)/2.
     * const elastic = new TensorSpec('Four', 'Polar', 'SymmetricPairsExchangeable');
     * const classes = CrystalClass.of('6/mmm').standardSetting().tensorForm(elastic).componentClasses();
     * classes[3]?.components()[0]; // => [0, 1, 0, 1]
     * classes[3]?.terms(); // => [[0, 0.5], [1, -0.5]]
     * ```
     */
    terms() {
        return this.#terms;
    }
    /**
     * The JSON form, `{ components, factors, terms }`, which {@link ComponentClass.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { CrystalClass, TensorProperty } from 'symcrys';
     *
     * const form = CrystalClass.of('6mm').standardSetting().tensorForm(TensorProperty.spec('Pyroelectric'));
     * JSON.stringify(form.componentClasses()); // => '[{"components":[[2]],"factors":[1],"terms":[]}]'
     * ```
     */
    toJSON() {
        return { components: this.#components, factors: this.#factors, terms: this.#terms };
    }
    /**
     * Whether the two are the same class, compared number by number.
     *
     * @throws TypeError where `other` is no `ComponentClass`.
     * @example
     * ```ts
     * import { CrystalClass, TensorProperty } from 'symcrys';
     *
     * const spec = TensorProperty.spec('Pyroelectric');
     * const [a] = CrystalClass.of('6mm').standardSetting().tensorForm(spec).componentClasses();
     * const [b] = CrystalClass.of('4mm').standardSetting().tensorForm(spec).componentClasses();
     * a !== undefined && b !== undefined && a.equals(b); // => true
     * ```
     */
    equals(other) {
        const o = instance(other, ComponentClass, 'other', 'ComponentClass.equals');
        return (sameNumbers(this.#components, o.#components) &&
            sameNumbers(this.#factors, o.#factors) &&
            sameNumbers(this.#terms, o.#terms));
    }
}
/** The rows `name` of finite numbers of a JSON form that `operation` reads (`jsonRows`), each
 * of `length` entries, one per component: a `RangeError` for another length. */
function componentRows(value, name, length, operation) {
    const all = jsonRows(value, name, operation);
    all.forEach((row, i) => {
        if (row.length !== length) {
            throw new RangeError(`${operation}: row ${i} of ${name} must hold ${counted(length, 'number')}, one per component, not ${row.length}`);
        }
    });
    return all;
}
/**
 * The form of a property tensor under a point group of space: which components vanish, which are
 * independent, and how the others follow from these.
 *
 * The components belong to Cartesian axes x, y, z, those of the setting
 * ({@link Setting.cartesianOperations}) or of the matrices of a caller's group. A tensor of rank n
 * has 3ⁿ of them, listed with the last index varying fastest (xx, xy, xz, yx, … at rank 2). Given
 * by {@link Setting.tensorForm} and {@link CartesianGroup.tensorForm}. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/tensors.html#the-form-of-a-tensor | The form of a tensor}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#tensors | Tensors}.
 *
 * @example
 * ```ts
 * import { CrystalClass, TensorProperty } from 'symcrys';
 *
 * // The piezoelectric tensor of -43m has d14 = d25 = d36 alone, one independent component, d_xyz.
 * const form = CrystalClass.of('-43m').standardSetting().tensorForm(TensorProperty.spec('Piezoelectric'));
 * form.parameters(); // => [[0, 1, 2]]
 * form.relations().length; // => 26
 * ```
 */
export class TensorForm {
    #rank;
    #basis;
    #parameters;
    #relations;
    #classes;
    constructor(token, rank, basis, parameters, relations, classes) {
        if (token !== GIVEN) {
            throw new TypeError('TensorForm: a form is computed by symcrys, as tensorForm(spec) of a setting or a group');
        }
        this.#rank = rank;
        this.#basis = basis;
        this.#parameters = parameters;
        this.#relations = relations;
        this.#classes = classes;
        Object.freeze(this);
    }
    /**
     * Reads the JSON form that {@link TensorForm.toJSON} writes,
     * `{ rank, basis, parameters, relations, componentClasses }`.
     *
     * @throws TypeError where `json` is no object of these fields; a `RangeError` for fields that do
     * not fit each other: rows of another length than 3ⁿ, an entry that is not finite, a parameter
     * that is no list of n indices from 0 to 2, another number of rows than of components, a class of
     * components of another rank, a term that names no independent class, not one independent class
     * for each parameter, a component in two classes, or classes not in the order of their first
     * components; a {@link SymcrysError} of the kind `Overflow` for an index beyond ±(2⁵³ − 1); the
     * errors of {@link ComponentClass.fromJSON}.
     * @example
     * ```ts
     * import { CrystalClass, TensorForm, TensorProperty } from 'symcrys';
     *
     * const form = CrystalClass.of('6mm').standardSetting().tensorForm(TensorProperty.spec('Pyroelectric'));
     * TensorForm.fromJSON(JSON.parse(JSON.stringify(form))).equals(form); // => true
     * ```
     */
    static fromJSON(json) {
        const operation = 'TensorForm.fromJSON';
        return within(operation, () => {
            const fields = jsonObject(json, 'TensorForm', '{ rank, basis, parameters, relations, componentClasses }', operation);
            // The rank, read by its name in the native module, as every member is.
            const rank = call(() => native.tensor_rank_from_json(fields['rank']));
            const n = TensorRank.number(rank);
            const count = 3 ** n;
            const basis = componentRows(fields['basis'], 'basis', count, operation);
            // Each parameter by its n indices x, y, z, 0 to 2, of the 3 axes of space.
            const parameters = jsonList(fields['parameters'], 'parameters', operation, (p, name) => {
                const indices = jsonIndices(p, name, 3, operation);
                if (indices.length !== n) {
                    throw new RangeError(`${operation}: ${name} holds ${counted(n, 'index', 'indices')}, not ${indices.length}`);
                }
                return indices;
            });
            if (parameters.length !== basis.length) {
                throw new RangeError(`${operation}: basis holds one row per entry of parameters`);
            }
            const relations = componentRows(fields['relations'], 'relations', count, operation);
            if (relations.length !== count - parameters.length) {
                throw new RangeError(`${operation}: relations holds one row per component that is no parameter`);
            }
            const classes = jsonParts(fields['componentClasses'], 'componentClasses', operation, ComponentClass.fromJSON);
            classes.forEach((c, i) => {
                if (c.components()[0]?.length !== n) {
                    throw new RangeError(`${operation}: the components of entry ${i} of componentClasses hold ${counted(n, 'index', 'indices')} each`);
                }
                for (const [of] of c.terms()) {
                    jsonIndex(of, `a term of entry ${i} of componentClasses`, classes.length, operation);
                    if (!classes[of]?.isIndependent()) {
                        throw new RangeError(`${operation}: a term of entry ${i} of componentClasses names a class that is not independent`);
                    }
                }
            });
            // One independent class begins with each parameter, and the classes follow their first components.
            const firsts = classes.map((c) => c.components()[0] ?? []);
            if (!sameNumbers(firsts.filter((_, i) => classes[i]?.isIndependent()), parameters)) {
                throw new RangeError(`${operation}: componentClasses holds one independent class for each entry of parameters, beginning with it`);
            }
            const flat = (c) => c.reduce((k, i) => 3 * k + i, 0);
            if (firsts.some((c, i) => i > 0 && flat(c) <= flat(firsts[i - 1] ?? []))) {
                throw new RangeError(`${operation}: componentClasses must be ascending by their first components`);
            }
            const all = classes.flatMap((c) => c.components().map(flat));
            if (new Set(all).size !== all.length) {
                throw new RangeError(`${operation}: componentClasses holds a component in two classes`);
            }
            return given(TensorForm, rank, basis, parameters, relations, classes);
        });
    }
    /**
     * The rank of the tensor.
     *
     * @example
     * ```ts
     * import { CrystalClass, TensorProperty } from 'symcrys';
     *
     * CrystalClass.of('1').standardSetting().tensorForm(TensorProperty.spec('Gyrotropic')).rank(); // => 'Two'
     * ```
     */
    rank() {
        return this.#rank;
    }
    /**
     * The allowed tensors as rows of components, one row per independent component: every allowed
     * tensor is the sum of the rows, each times the value of its independent component.
     *
     * A row lists the 3ⁿ components of a tensor: 1 at its own independent component, 0 at the other
     * independent ones, and at each dependent component the factor with which it follows. There is no
     * row where the tensor vanishes. Under a setting each factor is 0, 1/3, ±1/2, ±1 or ±2, as the
     * nearest `number`; under a caller's group it carries the rounding of the matrices, and in a
     * frame slightly tilted against that of a setting some factors are large, so that rounded values
     * of the independent components lose the others: turn the basis of the setting there
     * ({@link Tensor.rotated}).
     *
     * @example
     * ```ts
     * import { CrystalClass, TensorProperty } from 'symcrys';
     *
     * // 6mm allows a pyroelectric vector along the sixfold axis z.
     * CrystalClass.of('6mm').standardSetting().tensorForm(TensorProperty.spec('Pyroelectric')).basis(); // => [[0, 0, 1]]
     * ```
     */
    basis() {
        return this.#basis;
    }
    /**
     * The independent components, one per row of {@link TensorForm.basis}, each by its indices, 0, 1,
     * 2 for x, y, z: `[0, 1, 1]` is xyy.
     *
     * They are the first components, in the order of the list, that do not follow from those before
     * them. A printed table may take others for the same form. In a frame slightly tilted against that
     * of a setting they are nearly dependent ({@link TensorForm.basis}).
     *
     * @example
     * ```ts
     * import { CrystalClass, TensorProperty } from 'symcrys';
     *
     * CrystalClass.of('6mm').standardSetting().tensorForm(TensorProperty.spec('Pyroelectric')).parameters(); // => [[2]]
     * ```
     */
    parameters() {
        return this.#parameters;
    }
    /**
     * The equations that the dependent components satisfy, one row for each of them: a row holds
     * coefficients c with Σ c·t = 0 over the components t of every allowed tensor.
     *
     * The rows are in the order of the components. The coefficient is 1 at the component itself; a
     * row with this 1 alone says that the component vanishes.
     *
     * @example
     * ```ts
     * import { CrystalClass, TensorProperty } from 'symcrys';
     *
     * // The components x and y of a pyroelectric vector of 6mm vanish.
     * CrystalClass.of('6mm').standardSetting().tensorForm(TensorProperty.spec('Pyroelectric')).relations(); // => [[1, 0, 0], [0, 1, 0]]
     * ```
     */
    relations() {
        return this.#relations;
    }
    /**
     * The components that do not vanish, in classes: those of a class are the same up to a factor in
     * every allowed tensor, under a setting nearly always equal, or equal and opposite
     * ({@link ComponentClass.factors}).
     *
     * This is what a scheme of the form shows, and a list of its relations: equal components in one
     * class, a component in no class zero, and a class that is not independent the sum of others
     * ({@link ComponentClass.terms}). The classes are in the order of their first components, and one
     * begins with each of the independent components ({@link TensorForm.parameters}).
     *
     * Under a caller's group components count as equal, or as zero, within the errors of the matrices
     * given, and at least within about 10⁻⁸ in a tensor of length 1, the root of the sum of the
     * squares of its components: the bound by which the independent components are told from the
     * others. A smaller difference is in the basis and not in the classes.
     *
     * @example
     * ```ts
     * import { CrystalClass, TensorProperty } from 'symcrys';
     *
     * // Quartz: d_xxx = −d_xyy = −d_yxy = −d_yyx and d_xyz = d_xzy = −d_yxz = −d_yzx.
     * const form = CrystalClass.of('32').standardSetting().tensorForm(TensorProperty.spec('Piezoelectric'));
     * const name = (indices: readonly number[]): string => indices.map((i) => 'xyz'[i]).join('');
     * form.componentClasses().map((c) => c.components().map(name)); // => [['xxx', 'xyy', 'yxy', 'yyx'], ['xyz', 'xzy', 'yxz', 'yzx']]
     * ```
     */
    componentClasses() {
        return this.#classes;
    }
    /**
     * The JSON form, `{ rank, basis, parameters, relations, componentClasses }`, which
     * {@link TensorForm.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { CrystalClass, TensorProperty } from 'symcrys';
     *
     * JSON.stringify(CrystalClass.of('m-3m').standardSetting().tensorForm(TensorProperty.spec('Pyroelectric'))); // => '{"rank":"One","basis":[],"parameters":[],"relations":[[1,0,0],[0,1,0],[0,0,1]],"componentClasses":[]}'
     * ```
     */
    toJSON() {
        return {
            rank: this.#rank,
            basis: this.#basis,
            parameters: this.#parameters,
            relations: this.#relations,
            componentClasses: this.#classes,
        };
    }
    /**
     * Whether the two are the same form, compared number by number.
     *
     * @throws TypeError where `other` is no `TensorForm`.
     * @example
     * ```ts
     * import { CrystalClass, TensorProperty } from 'symcrys';
     *
     * const spec = TensorProperty.spec('Piezoelectric');
     * const a = CrystalClass.of('-43m').standardSetting().tensorForm(spec);
     * a.equals(CrystalClass.of('23').standardSetting().tensorForm(spec)); // => true
     * a.equals(CrystalClass.of('432').standardSetting().tensorForm(spec)); // => false
     * ```
     */
    equals(other) {
        const o = instance(other, TensorForm, 'other', 'TensorForm.equals');
        return (o.#rank === this.#rank &&
            sameNumbers(this.#basis, o.#basis) &&
            sameNumbers(this.#parameters, o.#parameters) &&
            sameNumbers(this.#relations, o.#relations) &&
            this.#classes.length === o.#classes.length &&
            this.#classes.every((c, i) => c.equals(o.#classes[i])));
    }
}
/** The tensor the native module holds (`HeldTensor`), the result of a call of the crate, taken as
 * `unknown`, so that the declarations name no type of the native module. */
function tensorOf(held) {
    return given(Tensor, held);
}
/** The array in Voigt's notation of a result of the crate: a vector, or the rows of a matrix. */
function voigtOf(data) {
    return Flat.read(data, (r) => (r.boolean() ? r.rows() : r.numbers()));
}
/**
 * A property tensor with its components, in one, two or three dimensions.
 *
 * The components belong to Cartesian axes. A tensor of rank n in N dimensions has Nⁿ of them,
 * listed with the last index varying fastest: in space `t_ijk` stands at `9i + 3j + k`, the indices
 * counted from 0. The tensor is turned into other axes ({@link Tensor.rotated}) and, in space,
 * written and read in Voigt's notation ({@link Tensor.toVoigt}, {@link Tensor.readVoigt}). Whether
 * it is time-even or time-odd plays no role for its values. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/tensors.html#tensors-with-values | Tensors with values}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#tensors | Tensors}.
 *
 * @example
 * ```ts
 * import { OrthogonalMatrix, Tensor, TensorProperty } from 'symcrys';
 *
 * // A pyroelectric vector along x, turned by a quarter about z: along −y in the new frame.
 * const p = new Tensor(TensorProperty.spec('Pyroelectric'), [1, 0, 0]);
 * p.rotated(new OrthogonalMatrix([[0, 1, 0], [-1, 0, 0], [0, 0, 1]])).components(); // => [0, -1, 0]
 * ```
 */
export class Tensor {
    #held;
    constructor(...args) {
        if (args[0] === GIVEN) {
            this.#held = args[1];
        }
        else {
            const operation = 'Tensor';
            const spec = instance(args[0], TensorSpec, 'the specification', operation);
            const { dimension, tolerance } = optionsOf(args[2], operation, [
                'dimension',
                'tolerance',
            ]);
            const components = Input.of(operation, (w) => w.numbers(args[1], 'the components'));
            this.#held = call(() => native.tensor_new(spec.rank(), spec.kind(), spec.intrinsicSymmetry(), components, dimension, tolerance, false));
        }
        Object.freeze(this);
    }
    /**
     * Reads the JSON form that {@link Tensor.toJSON} writes,
     * `{ spec, components, dimension, tolerance? }`, and makes the tensor again as the constructor
     * does.
     *
     * @throws TypeError where `json` is no object of the fields of their types; the errors of
     * {@link TensorSpec.fromJSON} and of the constructor.
     * @example
     * ```ts
     * import { Tensor, TensorProperty } from 'symcrys';
     *
     * const t = new Tensor(TensorProperty.spec('Ferroaxial'), [0, 0, 1]);
     * Tensor.fromJSON(JSON.parse(JSON.stringify(t))).equals(t); // => true
     * ```
     */
    static fromJSON(json) {
        const operation = 'Tensor.fromJSON';
        return within(operation, () => {
            const fields = jsonObject(json, 'Tensor', '{ spec, components, dimension, tolerance? }', operation);
            const spec = jsonPart(fields['spec'], 'spec', operation, TensorSpec.fromJSON);
            const components = Input.of(operation, (w) => w.numbers(fields['components'], 'components'));
            return tensorOf(call(() => native.tensor_new(spec.rank(), spec.kind(), spec.intrinsicSymmetry(), components, fields['dimension'], fields['tolerance'], true)));
        });
    }
    /**
     * The tensor of space that an array in Voigt's notation stands for, checked within a tolerance:
     * the reverse of {@link Tensor.toVoigt}.
     *
     * The array has 6 numbers at rank 2, 3 × 6 at rank 3 for a tensor symmetric in its last pair or
     * totally and 6 × 3 for one symmetric in its first alone, and 6 × 6 at rank 4. A component whose
     * pair is 4, 5 or 6 is divided by the factor of the pair in `factors` ({@link VoigtFactor}), one
     * factor at rank 2 and 3, two at rank 4. The components must have the intrinsic symmetry of
     * `spec` within the `tolerance`, 10⁻⁵ (`EPSILON`) where it is not given, as for the constructor:
     * a matrix of elastic stiffnesses must be symmetric.
     *
     * @throws TypeError where `spec` is no `TensorSpec`, an entry no number, `factors` no array or a
     * factor no `VoigtFactor`; a `RangeError` for an array of none of these shapes; a
     * {@link SymcrysError} of the kind `InvalidInput` for a specification that Voigt's notation does
     * not write, another number of factors or an array of another shape than the specification gives,
     * `NotFinite` for an entry that is not finite, `OutOfRange` for a component that is not zero and
     * is rounded to zero, `NotIntrinsicallySymmetric` for an array that lacks the intrinsic symmetry,
     * `InvalidTolerance` for a tolerance that is not above 0 and below 1
     * (`tolerances.COMPONENTS_TOLERANCE_BOUND`).
     * @example
     * ```ts
     * import { Tensor, TensorProperty } from 'symcrys';
     *
     * // d14 = 1 of the piezoelectric d_iα, with d_iα = d_ijk + d_ikj: d_xyz = d_xzy = 1/2.
     * const d14 = [[0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
     * const t = Tensor.readVoigt(TensorProperty.spec('Piezoelectric'), d14, ['Two']);
     * [t.components()[5], t.components()[7]]; // => [0.5, 0.5]
     * ```
     */
    static readVoigt(spec, voigt, factors, options) {
        const operation = 'Tensor.readVoigt';
        const s = instance(spec, TensorSpec, 'the specification', operation);
        const { tolerance } = optionsOf(options, operation, ['tolerance']);
        const array = Input.of(operation, (w) => {
            // The shape of the notation: 6 numbers, or the rows of a matrix.
            const rows = Array.isArray(voigt) && Array.isArray(voigt[0]);
            w.boolean(rows, 'the shape of the array');
            if (rows)
                w.rows(voigt, "the array in Voigt's notation", 'numbers');
            else
                w.numbers(voigt, "the array in Voigt's notation");
        });
        return tensorOf(call(() => native.tensor_read_voigt(s.rank(), s.kind(), s.intrinsicSymmetry(), array, factors, tolerance)));
    }
    /**
     * The specification of the tensor.
     *
     * @example
     * ```ts
     * import { Tensor, TensorProperty } from 'symcrys';
     *
     * new Tensor(TensorProperty.spec('Pyroelectric'), [0, 0, 1]).spec().equals(TensorProperty.spec('Pyroelectric')); // => true
     * ```
     */
    spec() {
        return specOf(this.#held.spec());
    }
    /**
     * The components, the last index varying fastest.
     *
     * @example
     * ```ts
     * import { Tensor, TensorSpec } from 'symcrys';
     *
     * new Tensor(new TensorSpec('One', 'Polar', 'General'), [3, 4]).components(); // => [3, 4]
     * ```
     */
    components() {
        return Flat.read(call(() => this.#held.components()), (r) => r.numbers());
    }
    /**
     * The tensor in other Cartesian axes, the rows of an orthogonal matrix R: each row is a new axis
     * in the old ones.
     *
     * The components are `t′_ijk = Σ R_ia R_jb R_kc t_abc`, for an axial tensor times det R, which is
     * −1 for an improper matrix. The result has the intrinsic symmetry exactly: components that it
     * makes equal, up to the sign, are set to their mean, each with its sign, those that it forbids
     * to zero. A tensor that had the symmetry within a tolerance only is so replaced by its symmetric
     * part.
     *
     * @throws TypeError where `matrix` is no `OrthogonalMatrix`; a `RangeError` for a matrix of
     * another dimension; a {@link SymcrysError} of the kind `OutOfRange` for a component beyond the
     * range of a `number`.
     * @example
     * ```ts
     * import { OrthogonalMatrix, Tensor, TensorProperty } from 'symcrys';
     *
     * // A polar vector along z changes sign under the mirror normal to z, as an axial one does not.
     * const mirror = new OrthogonalMatrix([[1, 0, 0], [0, 1, 0], [0, 0, -1]]);
     * new Tensor(TensorProperty.spec('Ferroaxial'), [0, 0, 1]).rotated(mirror).components(); // => [0, 0, 1]
     * new Tensor(TensorProperty.spec('Pyroelectric'), [0, 0, 1]).rotated(mirror).components(); // => [0, 0, -1]
     * ```
     */
    rotated(matrix) {
        return tensorOf(call(() => this.#held.rotated(heldMatrixOf(matrix, 'the matrix', 'Tensor.rotated'))));
    }
    /**
     * The tensor in Voigt's notation, which writes a symmetric pair of indices as one index: 11 as 1,
     * 22 as 2, 33 as 3, 23 as 4, 31 as 5, 12 as 6.
     *
     * It writes a symmetric tensor of rank 2 as 6 numbers, one of rank 3 as the rows of a 3 × 6
     * matrix where it is symmetric in its last pair or totally and of a 6 × 3 matrix where in its
     * first alone, and one of rank 4 symmetric in both pairs as those of a 6 × 6 matrix. Where a pair
     * is 4, 5 or 6, the component is multiplied by the factor of the pair in `factors`
     * ({@link VoigtFactor}), one factor at rank 2 and 3, two at rank 4. Of two components that differ
     * within the tolerance of the tensor, the one with the pair as written here is taken: 23, 31, 12.
     *
     * @throws TypeError where a factor is no `VoigtFactor`; a `RangeError` for a tensor of the plane
     * or of the line; a {@link SymcrysError} of the kind `InvalidInput` for any other specification,
     * such as one of rank 4 symmetric in one pair only, or another number of factors, `OutOfRange`
     * for a component that its factors take beyond the largest `number`.
     * @example
     * ```ts
     * import { Tensor, TensorSpec } from 'symcrys';
     *
     * // The strain: S4 = 2S23.
     * const strain = new Tensor(new TensorSpec('Two', 'Polar', 'TotallySymmetric'), [1, 0, 0, 0, 2, 3, 0, 3, 4]);
     * strain.toVoigt(['Two']); // => [1, 2, 4, 6, 0, 0]
     * ```
     */
    toVoigt(factors) {
        return voigtOf(call(() => this.#held.to_voigt(factors)));
    }
    /**
     * The JSON form, `{ spec, components, dimension, tolerance? }`, which {@link Tensor.fromJSON}
     * reads.
     *
     * The tolerance is the one with which the tensor, or the one it was turned from, was made, absent
     * where none was given.
     *
     * @example
     * ```ts
     * import { Tensor, TensorProperty } from 'symcrys';
     *
     * JSON.stringify(new Tensor(TensorProperty.spec('Pyroelectric'), [0, 0, 1])); // => '{"spec":{"rank":"One","kind":"Polar","intrinsicSymmetry":"General"},"components":[0,0,1],"dimension":3}'
     * ```
     */
    toJSON() {
        return {
            spec: this.spec(),
            components: this.components(),
            dimension: this.#held.dimension(),
            ...optional('tolerance', this.#held.tolerance()),
        };
    }
    /**
     * Whether the two are the same tensor: of one dimension, with the same specification and the same
     * components.
     *
     * @throws TypeError where `other` is no `Tensor`.
     * @example
     * ```ts
     * import { Tensor, TensorProperty } from 'symcrys';
     *
     * const spec = TensorProperty.spec('Pyroelectric');
     * new Tensor(spec, [0, 0, 1]).equals(new Tensor(spec, [0, 0, 1])); // => true
     * new Tensor(spec, [0, 0, 1]).equals(new Tensor(spec, [0, 0, -1])); // => false
     * ```
     */
    equals(other) {
        const o = instance(other, Tensor, 'other', 'Tensor.equals');
        return this.#held.equals(o.#held);
    }
}
