import type { OrthogonalMatrix } from './cartesian.js';
/**
 * Whether a property tensor is polar or axial: an axial one changes its sign against a polar one
 * under the inversion, a reflection or a rotoinversion.
 *
 * An operation turns a polar tensor by its matrix R; an axial one takes the factor det(R) as well,
 * −1 for these operations. Under a rotation the two behave alike. The electric polarization is a
 * polar vector, the magnetization an axial one. A string, `'Polar'` or `'Axial'`;
 * {@link TensorKind.parse} makes it from its name, `axial`.
 *
 * Guide: {@link https://manganite.github.io/symcrys/tensors.html#the-kind-of-a-tensor | The kind of a tensor}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#tensors | Tensors}.
 *
 * @example
 * ```ts
 * import { TensorKind } from 'symcrys';
 *
 * const kind: TensorKind = 'Axial';
 * TensorKind.format(kind); // => 'axial'
 * ```
 */
export type TensorKind = 'Polar' | 'Axial';
/** The functions of {@link TensorKind}. */
export declare const TensorKind: {
    /**
     * The two kinds, polar and axial.
     *
     * @example
     * ```ts
     * import { TensorKind } from 'symcrys';
     *
     * TensorKind.ALL; // => ['Polar', 'Axial']
     * ```
     */
    readonly ALL: readonly TensorKind[];
    /**
     * Writes the name in lower case, such as `axial`, which {@link TensorKind.parse} reads.
     *
     * @throws TypeError where `x` is no `TensorKind`.
     * @example
     * ```ts
     * import { TensorKind } from 'symcrys';
     *
     * TensorKind.format('Polar'); // => 'polar'
     * ```
     */
    format(x: TensorKind): string;
    /**
     * Reads the name, such as `axial`, in any case and with white space around it.
     *
     * @throws TypeError where `text` is no string; a {@link SymcrysError} of the kind `Parse` for
     * any other text.
     * @example
     * ```ts
     * import { TensorKind } from 'symcrys';
     *
     * TensorKind.parse('axial'); // => 'Axial'
     * ```
     */
    parse(text: string): TensorKind;
};
/**
 * The rank of a property tensor, its number of indices, from 0 for a scalar to 4.
 *
 * A string, `'Zero'` to `'Four'`; {@link TensorRank.from} makes it from the number.
 *
 * Guide: {@link https://manganite.github.io/symcrys/tensors.html#the-kind-of-a-tensor | The kind of a tensor}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#tensors | Tensors}.
 *
 * @example
 * ```ts
 * import { TensorRank } from 'symcrys';
 *
 * const rank: TensorRank = 'Three';
 * TensorRank.number(rank); // => 3
 * ```
 */
export type TensorRank = 'Zero' | 'One' | 'Two' | 'Three' | 'Four';
/** The functions of {@link TensorRank}. */
export declare const TensorRank: {
    /**
     * The ranks, from 0 to 4.
     *
     * @example
     * ```ts
     * import { TensorRank } from 'symcrys';
     *
     * TensorRank.ALL; // => ['Zero', 'One', 'Two', 'Three', 'Four']
     * ```
     */
    readonly ALL: readonly TensorRank[];
    /**
     * The number of indices, 0 to 4.
     *
     * @throws TypeError where `x` is no `TensorRank`.
     * @example
     * ```ts
     * import { TensorRank } from 'symcrys';
     *
     * TensorRank.number('Four'); // => 4
     * ```
     */
    number(x: TensorRank): number;
    /**
     * The rank of a number of indices.
     *
     * @throws TypeError where `indices` is no integer; a `RangeError` for a negative number; a
     * {@link SymcrysError} of the kind `InvalidInput` for a number above 4.
     * @example
     * ```ts
     * import { TensorRank } from 'symcrys';
     *
     * TensorRank.from(2); // => 'Two'
     * ```
     */
    from(indices: number): TensorRank;
    /**
     * Compares two ranks by their numbers of indices: −1, 0 or 1.
     *
     * @throws TypeError where `a` or `b` is no `TensorRank`.
     * @example
     * ```ts
     * import { TensorRank } from 'symcrys';
     *
     * TensorRank.compare('Two', 'Four'); // => -1
     * ```
     */
    compare(a: TensorRank, b: TensorRank): -1 | 0 | 1;
};
/**
 * The symmetry of a property tensor under exchange of its own indices, which it has in every
 * crystal.
 *
 * A string; {@link IntrinsicSymmetry.parse} makes it from its name, `symmetric last pair`. The
 * formula with a V is the Jahn symbol, by which tables name the kinds of tensors, here for the rank
 * n:
 *
 * - `'General'`: none, `Vⁿ`, at every rank;
 * - `'SymmetricFirstPair'`: the first two indices can be exchanged, `[V²]Vⁿ⁻²`, at rank 2 a
 *   symmetric tensor, such as the strain, at rank 3 `e_ijk = e_jik`; rank 2 or more;
 * - `'SymmetricLastPair'`: the last two indices can be exchanged, `Vⁿ⁻²[V²]`, `d_ijk = d_ikj` at
 *   rank 3, as of the piezoelectric tensor and the susceptibility of second-harmonic generation;
 *   rank 2 or more, at rank 2 the same as the first pair;
 * - `'TotallySymmetric'`: all indices can be exchanged, `[Vⁿ]`, as of the susceptibility of
 *   second-harmonic generation under Kleinman's condition; rank 2 or more;
 * - `'Antisymmetric'`: the exchange of the two indices changes the sign, `{V²}`, `t_ij = −t_ji`;
 *   rank 2;
 * - `'SymmetricPairs'`: the indices of the first pair can be exchanged and those of the last, but
 *   not the pairs, `[V²][V²]`, as of the photoelastic tensor; rank 4;
 * - `'SymmetricPairsExchangeable'`: the indices of each pair can be exchanged and the pairs as
 *   well, `[[V²][V²]]`, as of the elastic stiffnesses, `c_ijkl = c_jikl = c_klij`; rank 4.
 *
 * Guide: {@link https://manganite.github.io/symcrys/tensors.html#the-kind-of-a-tensor | The kind of a tensor}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#tensors | Tensors}.
 *
 * @example
 * ```ts
 * import { IntrinsicSymmetry } from 'symcrys';
 *
 * const elastic: IntrinsicSymmetry = 'SymmetricPairsExchangeable';
 * IntrinsicSymmetry.appliesAt(elastic, 'Four'); // => true
 * ```
 */
export type IntrinsicSymmetry = 'General' | 'SymmetricFirstPair' | 'SymmetricLastPair' | 'TotallySymmetric' | 'Antisymmetric' | 'SymmetricPairs' | 'SymmetricPairsExchangeable';
/** The functions of {@link IntrinsicSymmetry}. */
export declare const IntrinsicSymmetry: {
    /**
     * The 7 intrinsic symmetries, in the order in which they are listed there.
     *
     * @example
     * ```ts
     * import { IntrinsicSymmetry } from 'symcrys';
     *
     * IntrinsicSymmetry.ALL.length; // => 7
     * ```
     */
    readonly ALL: readonly IntrinsicSymmetry[];
    /**
     * Whether a tensor of a rank has the indices that the symmetry exchanges: a symmetric pair and
     * total symmetry need rank 2 or more, antisymmetry rank 2, two pairs rank 4.
     *
     * @throws TypeError where `x` is no `IntrinsicSymmetry` or `rank` no `TensorRank`.
     * @example
     * ```ts
     * import { IntrinsicSymmetry } from 'symcrys';
     *
     * IntrinsicSymmetry.appliesAt('Antisymmetric', 'Three'); // => false
     * ```
     */
    appliesAt(x: IntrinsicSymmetry, rank: TensorRank): boolean;
    /**
     * Writes the name in lower case, such as `symmetric last pair`, which
     * {@link IntrinsicSymmetry.parse} reads.
     *
     * @throws TypeError where `x` is no `IntrinsicSymmetry`.
     * @example
     * ```ts
     * import { IntrinsicSymmetry } from 'symcrys';
     *
     * IntrinsicSymmetry.format('SymmetricLastPair'); // => 'symmetric last pair'
     * ```
     */
    format(x: IntrinsicSymmetry): string;
    /**
     * Reads the name, such as `symmetric last pair`, in any case and with white space around it, and
     * with white space or a `-` between its words.
     *
     * @throws TypeError where `text` is no string; a {@link SymcrysError} of the kind `Parse` for
     * any other text.
     * @example
     * ```ts
     * import { IntrinsicSymmetry } from 'symcrys';
     *
     * IntrinsicSymmetry.parse('totally symmetric'); // => 'TotallySymmetric'
     * ```
     */
    parse(text: string): IntrinsicSymmetry;
};
/**
 * Whether time reversal leaves a property tensor unchanged, even, or changes its sign, odd.
 *
 * The electric polarization is time-even, the magnetization time-odd. A string, `'Even'` or
 * `'Odd'`; {@link TimeParity.parse} makes it from its name, `odd`.
 *
 * Guide: {@link https://manganite.github.io/symcrys/tensors.html#the-kind-of-a-tensor | The kind of a tensor}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#tensors | Tensors}.
 *
 * @example
 * ```ts
 * import { TimeParity } from 'symcrys';
 *
 * const parity: TimeParity = 'Odd';
 * TimeParity.format(parity); // => 'odd'
 * ```
 */
export type TimeParity = 'Even' | 'Odd';
/** The functions of {@link TimeParity}. */
export declare const TimeParity: {
    /**
     * The two parities, even and odd.
     *
     * @example
     * ```ts
     * import { TimeParity } from 'symcrys';
     *
     * TimeParity.ALL; // => ['Even', 'Odd']
     * ```
     */
    readonly ALL: readonly TimeParity[];
    /**
     * Writes the name in lower case, such as `odd`, which {@link TimeParity.parse} reads.
     *
     * @throws TypeError where `x` is no `TimeParity`.
     * @example
     * ```ts
     * import { TimeParity } from 'symcrys';
     *
     * TimeParity.format('Even'); // => 'even'
     * ```
     */
    format(x: TimeParity): string;
    /**
     * Reads the name, such as `odd`, in any case and with white space around it.
     *
     * @throws TypeError where `text` is no string; a {@link SymcrysError} of the kind `Parse` for
     * any other text.
     * @example
     * ```ts
     * import { TimeParity } from 'symcrys';
     *
     * TimeParity.parse('odd'); // => 'Odd'
     * ```
     */
    parse(text: string): TimeParity;
};
/**
 * A property that a crystal has only if its magnetic symmetry leaves the tensor of the property
 * different from zero.
 *
 * Four are those of a {@link TensorProperty}, whose tensors time reversal leaves unchanged: a
 * magnetic point group has them exactly where its crystal class does. The tensors of the other four
 * change sign under time reversal; a grey group, that of a crystal without magnetic order, has none
 * of them:
 *
 * - `'Ferrotoroidic'`: a spontaneous toroidal moment, a polar vector; it is allowed exactly where
 *   the magnetoelectric tensor need not be symmetric;
 * - `'Ferromagnetic'`: a spontaneous magnetization, of a ferromagnet, a ferrimagnet or a weak
 *   ferromagnet, an axial vector;
 * - `'Magnetoelectric'`: the linear magnetoelectric effect, a polarization linear in the magnetic
 *   field, `P_i = α_ij H_j`, an axial tensor of rank 2;
 * - `'Piezomagnetic'`: a magnetization linear in the stress, `M_i = Λ_ijk T_jk`, an axial tensor of
 *   rank 3, symmetric in j and k.
 *
 * {@link MagneticPointGroup.allowsProperty} answers whether a group has the property. A string;
 * {@link MagneticTensorProperty.parse} makes it from its name, `ferromagnetic`.
 *
 * Guide: {@link https://manganite.github.io/symcrys/tensors.html#the-properties-that-a-group-allows | The properties that a group allows}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#tensors | Tensors}.
 *
 * @example
 * ```ts
 * import { MagneticTensorProperty } from 'symcrys';
 *
 * // The magnetization: an axial vector, time-odd.
 * const property: MagneticTensorProperty = 'Ferromagnetic';
 * MagneticTensorProperty.spec(property).timeParity(); // => 'Odd'
 * ```
 */
export type MagneticTensorProperty = 'Pyroelectric' | 'Ferroaxial' | 'Gyrotropic' | 'Piezoelectric' | 'Ferrotoroidic' | 'Ferromagnetic' | 'Magnetoelectric' | 'Piezomagnetic';
/** The functions of {@link MagneticTensorProperty}. */
export declare const MagneticTensorProperty: {
    /**
     * The 8 properties, the time-even ones first, each half by the rank of its tensors.
     *
     * @example
     * ```ts
     * import { MagneticTensorProperty } from 'symcrys';
     *
     * MagneticTensorProperty.ALL.slice(4); // => ['Ferrotoroidic', 'Ferromagnetic', 'Magnetoelectric', 'Piezomagnetic']
     * ```
     */
    readonly ALL: readonly MagneticTensorProperty[];
    /**
     * The factors of Voigt's notation of the tensor, one for each contracted pair of indices, where
     * they are settled: two for piezomagnetism, `Λ_i4 = 2Λ_i23`; `undefined` for the other
     * properties.
     *
     * The piezoelectric tensor has the factor 2 as the piezoelectric d and 1 as the susceptibility of
     * second-harmonic generation, so that the caller chooses; the tensors of the others have rank 1
     * or 2 and are written with their own indices.
     *
     * @throws TypeError where `x` is no `MagneticTensorProperty`.
     * @example
     * ```ts
     * import { MagneticTensorProperty } from 'symcrys';
     *
     * // Λ_i4 = 2Λ_i23.
     * MagneticTensorProperty.voigtFactors('Piezomagnetic'); // => ['Two']
     * MagneticTensorProperty.voigtFactors('Ferromagnetic'); // => undefined
     * ```
     */
    voigtFactors(x: MagneticTensorProperty): readonly VoigtFactor[] | undefined;
    /**
     * What kind of tensor describes the property, and whether time reversal changes its sign: a polar
     * vector for ferrotoroidic order, an axial vector for ferromagnetism, an axial tensor of rank 2
     * for the magnetoelectric effect and an axial tensor of rank 3, symmetric in its last two
     * indices, for piezomagnetism, all time-odd; those of a {@link TensorProperty} are time-even.
     *
     * @throws TypeError where `x` is no `MagneticTensorProperty`.
     * @example
     * ```ts
     * import { MagneticTensorProperty } from 'symcrys';
     *
     * // The magnetoelectric tensor α_ij: axial, of rank 2, time-odd.
     * const spec = MagneticTensorProperty.spec('Magnetoelectric');
     * [spec.spec().rank(), spec.spec().kind(), spec.timeParity()]; // => ['Two', 'Axial', 'Odd']
     * ```
     */
    spec(x: MagneticTensorProperty): MagneticTensorSpec;
    /**
     * Writes the name in lower case, such as `piezomagnetic`, which
     * {@link MagneticTensorProperty.parse} reads.
     *
     * @throws TypeError where `x` is no `MagneticTensorProperty`.
     * @example
     * ```ts
     * import { MagneticTensorProperty } from 'symcrys';
     *
     * MagneticTensorProperty.format('Piezomagnetic'); // => 'piezomagnetic'
     * ```
     */
    format(x: MagneticTensorProperty): string;
    /**
     * Reads the name, such as `piezomagnetic`, in any case and with white space around it.
     *
     * @throws TypeError where `text` is no string; a {@link SymcrysError} of the kind `Parse` for
     * any other text.
     * @example
     * ```ts
     * import { MagneticTensorProperty } from 'symcrys';
     *
     * MagneticTensorProperty.parse('ferromagnetic'); // => 'Ferromagnetic'
     * ```
     */
    parse(text: string): MagneticTensorProperty;
};
/**
 * The factor between a component in Voigt's notation and the component of the tensor, for the
 * indices 4, 5 and 6 of a pair: one or two.
 *
 * It depends on the quantity. It is two where the component stands for the sum of the two equal
 * ones, as for the strain, `S₄ = 2S₂₃`, the piezoelectric d and the elastic compliances s, one
 * where it is the component itself, as for the stress, `T₄ = T₂₃`, the piezoelectric e, the elastic
 * stiffnesses c and the susceptibility of second-harmonic generation. The caller gives one per pair
 * of indices, two at rank 4. A string, `'One'` or `'Two'`.
 *
 * Guide: {@link https://manganite.github.io/symcrys/tensors.html#voigts-notation | Voigt's notation}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#tensors | Tensors}.
 *
 * @example
 * ```ts
 * import { VoigtFactor } from 'symcrys';
 *
 * const strain: VoigtFactor = 'Two';
 * VoigtFactor.factor(strain); // => 2
 * ```
 */
export type VoigtFactor = 'One' | 'Two';
/** The functions of {@link VoigtFactor}. */
export declare const VoigtFactor: {
    /**
     * The two factors, 1 and 2.
     *
     * @example
     * ```ts
     * import { VoigtFactor } from 'symcrys';
     *
     * VoigtFactor.ALL.map(VoigtFactor.factor); // => [1, 2]
     * ```
     */
    readonly ALL: readonly VoigtFactor[];
    /**
     * The factor as a number, 1 or 2.
     *
     * @throws TypeError where `x` is no `VoigtFactor`.
     * @example
     * ```ts
     * import { VoigtFactor } from 'symcrys';
     *
     * VoigtFactor.factor('One'); // => 1
     * ```
     */
    factor(x: VoigtFactor): number;
};
/** The specification of the fields the crate gave, the first three of `fields`: of a result of
 * the crate, and of the fields of a magnetic one. */
export declare function specOf(fields: readonly string[]): TensorSpec;
/** The fields of a specification of the package, or of the specification of a magnetic one, and
 * the time parity of a magnetic one, as the native module reads them: a `TypeError` for a value
 * that is neither, the argument `name` of `operation`. */
export declare function specArgument(value: unknown, name: string, operation: string): [TensorRank, TensorKind, IntrinsicSymmetry, TimeParity | undefined];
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
export declare class TensorSpec {
    #private;
    /**
     * The specification of a rank, polar or axial, with an intrinsic symmetry.
     *
     * @throws TypeError where a part is no member of its type; a {@link SymcrysError} of the kind
     * `InvalidInput` for an intrinsic symmetry that does not apply at the rank
     * ({@link IntrinsicSymmetry.appliesAt}).
     * @example
     * ```ts
     * import { TensorSpec } from 'symcrys';
     *
     * new TensorSpec('Three', 'Polar', 'SymmetricLastPair').rank(); // => 'Three'
     * ```
     */
    constructor(rank: TensorRank, kind: TensorKind, intrinsicSymmetry: IntrinsicSymmetry);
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
    static fromJSON(json: unknown): TensorSpec;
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
    rank(): TensorRank;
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
    kind(): TensorKind;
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
    intrinsicSymmetry(): IntrinsicSymmetry;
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
    toJSON(): {
        rank: TensorRank;
        kind: TensorKind;
        intrinsicSymmetry: IntrinsicSymmetry;
    };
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
    equals(other: TensorSpec): boolean;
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
export declare class MagneticTensorSpec {
    #private;
    /**
     * The specification with a time parity.
     *
     * @throws TypeError where `spec` is no `TensorSpec` or `timeParity` no `TimeParity`.
     * @example
     * ```ts
     * import { MagneticTensorSpec, TensorSpec } from 'symcrys';
     *
     * new MagneticTensorSpec(new TensorSpec('One', 'Axial', 'General'), 'Odd').timeParity(); // => 'Odd'
     * ```
     */
    constructor(spec: TensorSpec, timeParity: TimeParity);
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
    static from(spec: TensorSpec): MagneticTensorSpec;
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
    static fromJSON(json: unknown): MagneticTensorSpec;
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
    spec(): TensorSpec;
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
    timeParity(): TimeParity;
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
    toJSON(): {
        spec: TensorSpec;
        timeParity: TimeParity;
    };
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
    equals(other: MagneticTensorSpec): boolean;
}
/** The form of a tensor of a result of the crate: its rank, the rows of its basis, its
 * parameters and the rows of its relations. */
export declare function tensorFormOf(data: Float64Array): TensorForm;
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
export declare class ComponentClass {
    #private;
    private constructor();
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
    static fromJSON(json: unknown): ComponentClass;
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
    components(): readonly (readonly number[])[];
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
    factors(): readonly number[];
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
    isIndependent(): boolean;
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
    terms(): readonly (readonly [number, number])[];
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
    toJSON(): {
        components: readonly (readonly number[])[];
        factors: readonly number[];
        terms: readonly (readonly [number, number])[];
    };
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
    equals(other: ComponentClass): boolean;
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
export declare class TensorForm {
    #private;
    private constructor();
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
    static fromJSON(json: unknown): TensorForm;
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
    rank(): TensorRank;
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
    basis(): readonly (readonly number[])[];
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
    parameters(): readonly (readonly number[])[];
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
    relations(): readonly (readonly number[])[];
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
    componentClasses(): readonly ComponentClass[];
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
    toJSON(): {
        rank: TensorRank;
        basis: readonly (readonly number[])[];
        parameters: readonly (readonly number[])[];
        relations: readonly (readonly number[])[];
        componentClasses: readonly ComponentClass[];
    };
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
    equals(other: TensorForm): boolean;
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
export declare class Tensor {
    #private;
    /**
     * The tensor of a specification with the given components, which must have its intrinsic symmetry
     * within a tolerance.
     *
     * The number of components gives the dimension, except at rank 0, where `dimension` is needed.
     * The `tolerance`, 10⁻⁵ (`EPSILON`) where it is not given, bounds the difference of two
     * components that the symmetry makes equal, up to the sign, relative to the largest component:
     * 5.1 and 5.3 beside a largest component of 52 are accepted within 0.004; of a component that it
     * forbids it bounds twice the value. The components are kept as given, their differences within
     * the tolerance included.
     *
     * @throws TypeError where `spec` is no `TensorSpec`, a component no number or an option of the
     * wrong type; a `RangeError` for a number of components that fits no dimension, for rank 0
     * without `dimension` and for a dimension other than 1, 2 and 3; a {@link SymcrysError} of the
     * kind `NotIntrinsicallySymmetric` where two components that the symmetry makes equal, up to the
     * sign, differ by the tolerance or more, or one that it forbids is half the tolerance or more,
     * `NotFinite` for a component that is not finite, `InvalidInput` for a number of components that
     * does not fit `dimension`, `InvalidTolerance` for a tolerance that is not above 0 and below 1
     * (`tolerances.COMPONENTS_TOLERANCE_BOUND`).
     * @example
     * ```ts
     * import { Tensor, TensorSpec } from 'symcrys';
     *
     * // A symmetric tensor of rank 2 in the plane.
     * const t = new Tensor(new TensorSpec('Two', 'Polar', 'TotallySymmetric'), [1, 2, 2, 3]);
     * t.components(); // => [1, 2, 2, 3]
     * new Tensor(new TensorSpec('Zero', 'Polar', 'General'), [5], { dimension: 3 }).components(); // => [5]
     * ```
     */
    constructor(spec: TensorSpec, components: readonly number[], options?: {
        readonly dimension?: number | undefined;
        readonly tolerance?: number | undefined;
    });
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
    static fromJSON(json: unknown): Tensor;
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
    static readVoigt(spec: TensorSpec, voigt: readonly number[] | readonly (readonly number[])[], factors: readonly VoigtFactor[], options?: {
        readonly tolerance?: number | undefined;
    }): Tensor;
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
    spec(): TensorSpec;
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
    components(): readonly number[];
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
    rotated(matrix: OrthogonalMatrix): Tensor;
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
    toVoigt(factors: readonly VoigtFactor[]): readonly number[] | readonly (readonly number[])[];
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
    toJSON(): {
        spec: TensorSpec;
        components: readonly number[];
        dimension: number;
        tolerance?: number;
    };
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
    equals(other: Tensor): boolean;
}
