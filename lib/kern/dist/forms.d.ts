import { SymbolicIndices } from './indices.js';
import type { CrystalFormType, LineCrystalFormType, PlaneCrystalFormType } from './vocabulary.js';
/** The type of crystal form of any dimension. */
type AnyFormType = CrystalFormType | PlaneCrystalFormType | LineCrystalFormType;
/** The crystal form of a result of the crate. */
export declare function formOf(data: Float64Array): CrystalForm<AnyFormType>;
/** The crystal forms of a result of the crate, a list of forms. */
export declare function formsOf(data: Float64Array): readonly CrystalForm<AnyFormType>[];
/**
 * One crystal form of a point group, a set of equivalent faces: its type, the indices of one face,
 * the number of its faces and their symmetry.
 *
 * In the plane it is an edge form, on the line a form of one or two points. Given by
 * {@link Setting.crystalForms} and {@link Setting.crystalForm}. `F` is the union of the types of
 * forms of its dimension, {@link CrystalFormType}, {@link PlaneCrystalFormType} or
 * {@link LineCrystalFormType}.
 *
 * For the crystal classes and the plane point groups the forms are those of the International
 * Tables. For the settings with unique axis a, `2mm` and `m2m` of `mm2` and `11m` of the plane
 * point group `m` they list no forms; these are those of the listed settings on the changed axes.
 *
 * Guide: {@link https://manganite.github.io/symcrys/point-groups.html#crystal-forms | Crystal forms}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#crystal-forms | Crystal forms}.
 *
 * @example
 * ```ts
 * import { CrystalClass } from 'symcrys';
 *
 * const forms = CrystalClass.of('m-3m').standardSetting().crystalForms();
 * forms.map((f) => f.formType()).slice(0, 3); // => ['Hexaoctahedron', 'TetragonTrioctahedron', 'TrigonTrioctahedron']
 * ```
 */
export declare class CrystalForm<F> {
    #private;
    private constructor();
    /**
     * Reads the JSON form that {@link CrystalForm.toJSON} writes, `{ letter, multiplicity,
     * faceSymmetrySymbol, faceSymmetryOperations, isBasic, formType, millerIndices }`, the Miller
     * indices as the JSON form of `SymbolicIndices`.
     *
     * @throws TypeError where `json` is no object of the fields of their types, or the type is none
     * of the dimension of the indices; a `RangeError` for a letter that is not one character, a
     * multiplicity below 1, a negative index, or operations of the face symmetry that are none or not
     * ascending, each once; a {@link SymcrysError} of the kind `Overflow` for an integer beyond ±(2⁵³
     * − 1); the errors of {@link SymbolicIndices.fromJSON}.
     * @example
     * ```ts
     * import { CrystalForm, PlanePointGroup } from 'symcrys';
     *
     * const [form] = PlanePointGroup.of('4mm').standardSetting().crystalForms();
     * CrystalForm.fromJSON(JSON.parse(JSON.stringify(form))).equals(form!); // => true
     * ```
     */
    static fromJSON(json: unknown): CrystalForm<CrystalFormType | PlaneCrystalFormType | LineCrystalFormType>;
    /**
     * The letter of the Wyckoff position to which the faces belong.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('4/mmm').standardSetting().crystalForms().map((f) => f.letter()).join(''); // => 'gfedcba'
     * ```
     */
    letter(): string;
    /**
     * The number of faces of the form, in the plane of edges, on the line of points.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('4/mmm').standardSetting().crystalForms().map((f) => f.multiplicity()); // => [16, 8, 8, 8, 4, 4, 2]
     * ```
     */
    multiplicity(): number;
    /**
     * The face symmetry as an oriented symbol, such as `..m` or `4mm`: the site symmetry of the
     * Wyckoff position of the faces ({@link WyckoffPosition.siteSymmetrySymbol}).
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('4/mmm').standardSetting().crystalForms().at(-1)?.faceSymmetrySymbol(); // => '4mm'
     * ```
     */
    faceSymmetrySymbol(): string;
    /**
     * The operations of the face symmetry, those that leave the face of
     * {@link CrystalForm.millerIndices} unchanged for every value of its indices: their indices in
     * {@link Setting.operations}, counted from 0 and ascending.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('mm2').standardSetting().crystalForms().at(-1)?.faceSymmetryOperations(); // => [0, 1, 2, 3]
     * ```
     */
    faceSymmetryOperations(): readonly number[];
    /**
     * Whether the form is a basic form of its position; otherwise it is a limiting form, a special
     * shape that the basic form takes at certain indices.
     *
     * A position has one basic form, but two for the faces (hhl) of `-43m` and `m-3m`, for
     * `|h| < |l|` and `|h| > |l|`. A limiting form has the number of faces and the face symmetry of
     * the basic form, but another type: the ditetragonal prism (hk0) of `4mm` beside the ditetragonal
     * pyramid (hkl).
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * // The tetragonal scalenohedron of -42m and its limiting form, the ditetragonal prism.
     * CrystalClass.of('-42m').standardSetting().crystalForms().map((f) => f.isBasic()).slice(0, 2); // => [true, false]
     * ```
     */
    isBasic(): boolean;
    /**
     * The type of the form, such as the tetragonal prism.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('m').standardSetting().crystalForms()[0]?.formType(); // => 'Pinacoid'
     * ```
     */
    formType(): F;
    /**
     * The Miller indices of one face of the form, from which the group makes the others: letters
     * where an index is free, as in `h,h,l`, otherwise numbers, as in `1,0,0`.
     *
     * On hexagonal axes the index i = −(h + k) is added: h, k, i, l in space, as in `h,0,-h,l`, and
     * h, k, i in the plane.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('4/mmm').standardSetting().crystalForms()[0]?.millerIndices().toString(); // => 'h,k,l'
     * ```
     */
    millerIndices(): SymbolicIndices;
    /**
     * The JSON form, which {@link CrystalForm.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * JSON.stringify(LinePointGroup.of('1').standardSetting().crystalForms()[0]); // => '{"letter":"a","multiplicity":1,"faceSymmetrySymbol":"1","faceSymmetryOperations":[0],"isBasic":true,"formType":"Pedion","millerIndices":{"text":"1","dimension":1}}'
     * ```
     */
    toJSON(): {
        letter: string;
        multiplicity: number;
        faceSymmetrySymbol: string;
        faceSymmetryOperations: readonly number[];
        isBasic: boolean;
        formType: F;
        millerIndices: SymbolicIndices;
    };
    /**
     * Whether the two are the same form, field by field.
     *
     * @throws TypeError where `other` is no `CrystalForm`.
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * const [a, b] = CrystalClass.of('mmm').standardSetting().crystalForms();
     * a?.equals(a); // => true
     * a?.equals(b!); // => false
     * ```
     */
    equals(other: CrystalForm<unknown>): boolean;
}
export {};
