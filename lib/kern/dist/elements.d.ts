import { Coordinates } from './coordinates.js';
import { Uvw } from './indices.js';
import type { Rational } from './rational.js';
/**
 * The kind of a symmetry element: a mirror, a glide plane or line, a rotation axis or point, a
 * screw axis, a rotoinversion axis or an inversion centre.
 *
 * A mirror is a plane in space, a line in the plane and a point on the line. Given by
 * {@link SymmetryElement.kind}. A string, `'Mirror'`, `'Glide'`, `'Rotation'`, `'Screw'`,
 * `'Rotoinversion'` or `'Centre'`; `SymmetryElementKind.parse` makes it from its name, `mirror`, or
 * a fuller one (`mirror plane`, `rotation axis`, `centre of symmetry`).
 *
 * Guide: {@link https://manganite.github.io/symcrys/groups-with-translations.html#symmetry-elements | Symmetry elements}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#symmetry-elements | Symmetry elements}.
 *
 * @example
 * ```ts
 * import { PlaneGroup } from 'symcrys';
 * import type { SymmetryElementKind } from 'symcrys';
 *
 * const kinds: SymmetryElementKind[] = PlaneGroup.of('p2mg').standardSetting().symmetryElements().map((e) => e.kind);
 * kinds; // => ['Rotation', 'Rotation', 'Rotation', 'Rotation', 'Mirror', 'Mirror', 'Glide', 'Glide']
 * ```
 */
export type SymmetryElementKind = 'Mirror' | 'Glide' | 'Rotation' | 'Screw' | 'Rotoinversion' | 'Centre';
/** The functions of {@link SymmetryElementKind}. */
export declare const SymmetryElementKind: {
    /**
     * The six kinds, from the mirror to the inversion centre. {@link SymmetryElementKind.compare}
     * compares them in this order.
     *
     * @example
     * ```ts
     * import { SymmetryElementKind } from 'symcrys';
     *
     * SymmetryElementKind.ALL; // => ['Mirror', 'Glide', 'Rotation', 'Screw', 'Rotoinversion', 'Centre']
     * ```
     */
    readonly ALL: readonly SymmetryElementKind[];
    /**
     * Compares two kinds in the order of {@link SymmetryElementKind.ALL}: -1, 0 or 1.
     *
     * @throws TypeError where `a` or `b` is no `SymmetryElementKind`.
     * @example
     * ```ts
     * import { SymmetryElementKind } from 'symcrys';
     *
     * SymmetryElementKind.compare('Mirror', 'Centre'); // => -1
     * ```
     */
    compare(a: SymmetryElementKind, b: SymmetryElementKind): -1 | 0 | 1;
    /**
     * The text of the kind, the same in every dimension: `mirror`, `glide`, `rotation`, `screw`,
     * `rotoinversion` or `inversion centre`.
     *
     * @throws TypeError where `x` is no `SymmetryElementKind`.
     * @example
     * ```ts
     * import { SymmetryElementKind } from 'symcrys';
     *
     * SymmetryElementKind.format('Centre'); // => 'inversion centre'
     * ```
     */
    format(x: SymmetryElementKind): string;
    /**
     * Reads the name of a kind, `mirror` or `inversion centre`, or a fuller one: `mirror plane`,
     * `mirror line`, `mirror point` and the same with `reflection`, `glide plane`, `glide line`,
     * `rotation axis`, `rotation point`, `screw axis`, `rotoinversion axis`, `centre` and
     * `centre of symmetry`.
     *
     * It is read in any case and with white space around it, its words also joined by `-`. A name
     * does not tell the kind of a glide plane or the order of an axis.
     *
     * @throws TypeError where `text` is no string; a {@link SymcrysError} of the kind `Parse` for a
     * text that is none of the names.
     * @example
     * ```ts
     * import { SymmetryElementKind } from 'symcrys';
     *
     * SymmetryElementKind.parse('Mirror Line'); // => 'Mirror'
     * ```
     */
    parse(text: string): SymmetryElementKind;
};
/** The symmetry elements of a result of the crate, a list of elements. */
export declare function elementsOf(data: Float64Array): readonly SymmetryElement[];
/**
 * A symmetry element of a group: a point, a line or a plane about which operations of the group
 * rotate, invert or reflect.
 *
 * One element stands for all rotations about it, a fourfold axis for those by 90°, 180° and 270°,
 * and is named after the one of highest order. A rotoinversion axis is an element of its own beside
 * the rotation axis on the same line: `-4` has 4̄ and 2 along 0,0,z. In a grey magnetic point group
 * each element is there twice, once without and once with time reversal. Given by
 * {@link Setting.symmetryElements} and {@link Setting.symmetryElementsIn}.
 *
 * Guide: {@link https://manganite.github.io/symcrys/groups-with-translations.html#symmetry-elements | Symmetry elements}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#symmetry-elements | Symmetry elements}.
 *
 * @example
 * ```ts
 * import { FriezeGroup } from 'symcrys';
 *
 * // p2mg: the twofold points 0,0 and 1/2,0, the mirror lines 1/4,y and 3/4,y and the glide line
 * // x,0.
 * FriezeGroup.of('p2mg').standardSetting().symmetryElements().map((e) => `${e.kind} ${e.location}`); // => ['Rotation 0,0', 'Rotation 1/2,0', 'Mirror 1/4,y', 'Mirror 3/4,y', 'Glide x,0']
 * ```
 */
export declare class SymmetryElement {
    #private;
    /**
     * What the element is: a mirror, a rotation axis and so on.
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.of('pm').standardSetting().symmetryElements()[0]?.kind; // => 'Mirror'
     * ```
     */
    readonly kind: SymmetryElementKind;
    /**
     * The order of an axis or a rotation point, 4 for a fourfold one and for 4̄, 3 for 3̄; 2 for a
     * mirror or a glide, 1 for an inversion centre.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p6').standardSetting().symmetryElements().map((e) => e.n); // => [6, 3, 3, 2, 2, 2]
     * ```
     */
    readonly n: number;
    /**
     * Where the element lies: the coordinates of its points, such as `0,0` for a point, `1/4,y` for a
     * line and `x,y,0` for a plane.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('pg').standardSetting().symmetryElements()[0]?.location.toString(); // => '0,y'
     * ```
     */
    readonly location: Coordinates;
    /**
     * The direction of an axis, or that of the normal of a mirror or a glide; `undefined` for a
     * rotation point of the plane and for an inversion centre.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('pm').standardSetting().symmetryElements()[0]?.axis?.toString(); // => '[10]'
     * ```
     */
    readonly axis: Uvw | undefined;
    /**
     * The glide vector of a glide, or the screw vector of a screw axis for the rotation by +360°/n
     * about its direction; `undefined` for the other kinds.
     *
     * Adding a lattice translation along the element gives the vectors of the other glides in it, or
     * of the other screw rotations by the same angle; the one given is reduced into the first period
     * of these translations.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('pg').standardSetting().symmetryElements()[0]?.intrinsicTranslation?.map(String); // => ['0', '1/2']
     * ```
     */
    readonly intrinsicTranslation: readonly Rational[] | undefined;
    /**
     * The inversion point of a rotoinversion axis; `undefined` for the other kinds.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('-4').standardSetting().symmetryElements()[0]?.inversionPoint?.map(String); // => ['0', '0', '0']
     * ```
     */
    readonly inversionPoint: readonly Rational[] | undefined;
    /**
     * Whether the element is one with time reversal, such as `m'` or `4'`; `false` in a group without
     * time reversal.
     *
     * The operation of highest order decides: the axis of `4'mm'` is `4'`, although its rotation by
     * 180° does not reverse time.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p4').standardSetting().symmetryElements()[0]?.hasTimeReversal; // => false
     * ```
     */
    readonly hasTimeReversal: boolean;
    private constructor();
    /**
     * Reads the JSON form that {@link SymmetryElement.toJSON} writes, `{ kind, n, location, axis?,
     * intrinsicTranslation?, inversionPoint?, hasTimeReversal }`: the location as the JSON form of
     * `Coordinates`, the axis as that of a `Uvw`, the vectors as those of `Rational`s.
     *
     * @throws TypeError where `json` is no object of the fields of their types; a `RangeError` for
     * fields that cannot be those of an element, such as an n that is negative or above 255, the zero
     * vector as the axis, a mirror with a screw or glide vector, a glide without one, or fields of
     * different dimensions; a {@link SymcrysError} of the kind `Overflow` for an n beyond ±(2⁵³ − 1);
     * the errors of the `fromJSON` of `Coordinates`, `Uvw` and `Rational`.
     * @example
     * ```ts
     * import { PlaneGroup, SymmetryElement } from 'symcrys';
     *
     * const [glide] = PlaneGroup.of('pg').standardSetting().symmetryElements();
     * SymmetryElement.fromJSON(JSON.parse(JSON.stringify(glide))).equals(glide!); // => true
     * ```
     */
    static fromJSON(json: unknown): SymmetryElement;
    /**
     * The dimension of the element: 0 for a point, 1 for a line or an axis, 2 for a plane.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p2mm').standardSetting().symmetryElements().map((e) => e.dimension()); // => [0, 0, 0, 0, 1, 1, 1, 1]
     * ```
     */
    dimension(): number;
    /**
     * The JSON form: the fields, the location as the JSON form of `Coordinates`, the axis as that of
     * a `Uvw`, which {@link SymmetryElement.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * JSON.stringify(LineGroup.of('pm').standardSetting().symmetryElements()[0]); // => '{"kind":"Mirror","n":2,"location":{"linear":[[0]],"constant":[{"numerator":0,"denominator":1}]},"axis":{"indices":[1]},"hasTimeReversal":false}'
     * ```
     */
    toJSON(): {
        kind: SymmetryElementKind;
        n: number;
        location: Coordinates;
        axis?: Uvw;
        intrinsicTranslation?: readonly Rational[];
        inversionPoint?: readonly Rational[];
        hasTimeReversal: boolean;
    };
    /**
     * Whether the two are the same element, field by field; elements of different dimensions never
     * are.
     *
     * @throws TypeError where `other` is no `SymmetryElement`.
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * const [a, b] = PlaneGroup.of('p2mm').standardSetting().symmetryElements();
     * a?.equals(a); // => true
     * a?.equals(b!); // => false
     * ```
     */
    equals(other: SymmetryElement): boolean;
}
/**
 * An inequality a·x ≤ c that bounds an asymmetric unit, in the coordinates of the conventional
 * cell: in the plane a₁x + a₂y ≤ c.
 *
 * Given by {@link AsymmetricUnit.inequalities}, where the numbers are integers without a common
 * factor, so that x ≤ 1/2 is 2x ≤ 1; or made from a and c, or from a text by
 * {@link Inequality.parse}. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/groups-with-translations.html#asymmetric-units | Asymmetric units}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#asymmetric-units | Asymmetric units}.
 *
 * @example
 * ```ts
 * import { FriezeGroup } from 'symcrys';
 *
 * // 0 ≤ x ≤ 1/2 of p2mm: −x ≤ 0 and 2x ≤ 1.
 * const [lower, upper] = FriezeGroup.of('p2mm').standardSetting().asymmetricUnit().inequalities();
 * [lower?.coefficients, lower?.bound]; // => [[-1, 0], 0]
 * [upper?.coefficients, upper?.bound]; // => [[2, 0], 1]
 * [String(lower), String(upper)]; // => ['0 ≤ x', 'x ≤ 1/2']
 * ```
 */
export declare class Inequality {
    /**
     * The factors a of the coordinates x, y, z, as many as the dimension.
     *
     * @example
     * ```ts
     * import { Inequality } from 'symcrys';
     *
     * Inequality.parse('x ≤ y', 2).coefficients; // => [1, -1]
     * ```
     */
    readonly coefficients: readonly number[];
    /**
     * The bound c.
     *
     * @example
     * ```ts
     * import { Inequality } from 'symcrys';
     *
     * Inequality.parse('x ≤ 1/2', 2).bound; // => 1
     * ```
     */
    readonly bound: number;
    /**
     * The inequality a·x ≤ c of the factors a, `coefficients`, and the bound c, `bound`.
     *
     * @throws TypeError where `inequality` is no object or a number no integer; a `RangeError` for
     * another number of coefficients than 1, 2 or 3; a {@link SymcrysError} of the kind `Overflow` for
     * an integer beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { Inequality } from 'symcrys';
     *
     * new Inequality({ coefficients: [2, -1], bound: 1 }).toString(); // => 'x ≤ (1 + y)/2'
     * ```
     */
    constructor(inequality: {
        readonly coefficients: readonly number[];
        readonly bound: number;
    });
    /**
     * Reads one inequality of the dimension, 1, 2 or 3, as {@link Inequality.toString} writes it,
     * `x ≤ 1/2`, with `<=` for `≤` as well and solved for any coordinate or for none, `x - y <= 0`.
     * White space may be left out, and may stand anywhere but within a number and between a number and
     * its letter.
     *
     * Each side is a sum of terms in the coordinates and a constant, with integers or fractions
     * (`1/2 - x`, `x/2`), or such a sum in parentheses with a number before them or a divisor after
     * them (`(1 + x)/2`). The numbers read have no common factor. A double inequality such as
     * `0 ≤ x ≤ 1/2` is two inequalities and is refused.
     *
     * @throws TypeError where `text` is no string or `dimension` no integer; a `RangeError` for a
     * dimension other than 1, 2 and 3; a {@link SymcrysError} of the kind `Parse` for any other text,
     * `InvalidInput` where no coordinate remains, `DivisionByZero` for a denominator of 0, `Overflow`
     * for a number that does not fit.
     * @example
     * ```ts
     * import { Inequality } from 'symcrys';
     *
     * Inequality.parse('2x - y <= 1', 2).toString(); // => 'x ≤ (1 + y)/2'
     * ```
     */
    static parse(text: string, dimension: number): Inequality;
    /**
     * Reads the JSON form that {@link Inequality.toJSON} writes, `{ coefficients, bound }`.
     *
     * @throws TypeError where `json` is no object; the errors of the constructor.
     * @example
     * ```ts
     * import { Inequality } from 'symcrys';
     *
     * Inequality.fromJSON({ coefficients: [-1, 0], bound: 0 }).toString(); // => '0 ≤ x'
     * ```
     */
    static fromJSON(json: unknown): Inequality;
    /**
     * The JSON form, the coefficients and the bound, which {@link Inequality.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { Inequality } from 'symcrys';
     *
     * JSON.stringify(Inequality.parse('x ≤ 1/2', 1)); // => '{"coefficients":[2],"bound":1}'
     * ```
     */
    toJSON(): {
        coefficients: readonly number[];
        bound: number;
    };
    /**
     * Writes the inequality solved for one coordinate, as the tables print it: `x ≤ 1/2`, `0 ≤ y`,
     * `y ≤ (1 + x)/2`, which {@link Inequality.parse} reads.
     *
     * The coordinate is the last one with a positive coefficient, or, where there is none, the last
     * one that occurs, which then has a lower bound.
     *
     * @example
     * ```ts
     * import { Inequality } from 'symcrys';
     *
     * new Inequality({ coefficients: [2, 2], bound: 1 }).toString(); // => 'y ≤ 1/2 - x'
     * ```
     */
    toString(): string;
    /**
     * Whether the two are the same inequality, number by number: 2x ≤ 2 and x ≤ 1 bound the same
     * region and are not equal.
     *
     * @throws TypeError where `other` is no `Inequality`.
     * @example
     * ```ts
     * import { Inequality } from 'symcrys';
     *
     * Inequality.parse('2x ≤ 2', 1).equals(Inequality.parse('x ≤ 1', 1)); // => true
     * ```
     */
    equals(other: Inequality): boolean;
}
/**
 * A condition of an asymmetric unit as the tables print it: one inequality, a double inequality
 * such as 0 ≤ x ≤ 1/2, or a bound by the least of several values, y ≤ min(1 − x, 2x).
 *
 * Given by {@link AsymmetricUnit.conditions}.
 *
 * Guide: {@link https://manganite.github.io/symcrys/groups-with-translations.html#asymmetric-units | Asymmetric units}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#asymmetric-units | Asymmetric units}.
 *
 * @example
 * ```ts
 * import { PlaneGroup } from 'symcrys';
 *
 * const condition = PlaneGroup.of('p31m').standardSetting().asymmetricUnit().conditions().at(-1);
 * String(condition); // => 'y ≤ min(1 - x, x)'
 * condition?.inequalities().map(String); // => ['y ≤ 1 - x', 'y ≤ x']
 * ```
 */
export declare class AsymmetricUnitCondition {
    #private;
    private constructor();
    /**
     * Reads the JSON form that {@link AsymmetricUnitCondition.toJSON} writes, `{ text, inequalities }`.
     *
     * @throws TypeError where `json` is no object of the fields of their types; a `RangeError` for no
     * inequalities or inequalities of different dimensions; the errors of {@link Inequality.fromJSON}.
     * @example
     * ```ts
     * import { AsymmetricUnitCondition, PlaneGroup } from 'symcrys';
     *
     * const [condition] = PlaneGroup.of('p2').standardSetting().asymmetricUnit().conditions();
     * AsymmetricUnitCondition.fromJSON(JSON.parse(JSON.stringify(condition))).toString(); // => '0 ≤ x ≤ 1/2'
     * ```
     */
    static fromJSON(json: unknown): AsymmetricUnitCondition;
    /**
     * The inequalities of the condition, which hold together: one, the lower and the upper bound of a
     * double inequality, or one for each value of a `min`.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * const [condition] = PlaneGroup.of('p2').standardSetting().asymmetricUnit().conditions();
     * condition?.inequalities().map(String); // => ['0 ≤ x', 'x ≤ 1/2']
     * ```
     */
    inequalities(): readonly Inequality[];
    /**
     * The JSON form, the text and the inequalities, which {@link AsymmetricUnitCondition.fromJSON}
     * reads.
     *
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * const conditions = FriezeGroup.of('p11m').standardSetting().asymmetricUnit().conditions();
     * JSON.stringify(conditions[1]); // => '{"text":"0 ≤ y","inequalities":[{"coefficients":[0,-1],"bound":0}]}'
     * ```
     */
    toJSON(): {
        text: string;
        inequalities: readonly Inequality[];
    };
    /**
     * Writes the condition as the tables print it: `0 ≤ x ≤ 1/2`, `x ≤ 2y`, `y ≤ min(1 - x, 2x)`.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p3m1').standardSetting().asymmetricUnit().conditions().map(String); // => ['0 ≤ x ≤ 2/3', '0 ≤ y ≤ 2/3', 'x ≤ 2y', 'y ≤ min(1 - x, 2x)']
     * ```
     */
    toString(): string;
    /**
     * Whether the two are the same condition, field by field.
     *
     * @throws TypeError where `other` is no `AsymmetricUnitCondition`.
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * const [a, b] = PlaneGroup.of('p2').standardSetting().asymmetricUnit().conditions();
     * a?.equals(a); // => true
     * a?.equals(b!); // => false
     * ```
     */
    equals(other: AsymmetricUnitCondition): boolean;
}
/**
 * A side of an asymmetric unit: in the plane an edge, on the line an end point.
 *
 * Given by {@link AsymmetricUnit.facets}.
 *
 * Guide: {@link https://manganite.github.io/symcrys/groups-with-translations.html#asymmetric-units | Asymmetric units}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#asymmetric-units | Asymmetric units}.
 *
 * @example
 * ```ts
 * import { LineGroup } from 'symcrys';
 * import type { Facet } from 'symcrys';
 *
 * // The end points 0 and 1/2 of the asymmetric unit of pm.
 * const facets: readonly Facet[] = LineGroup.of('pm').standardSetting().asymmetricUnit().facets();
 * facets; // => [{ inequality: 0, vertices: [0] }, { inequality: 1, vertices: [1] }]
 * ```
 */
export interface Facet {
    /**
     * The index of the inequality on whose limit the side lies, in
     * {@link AsymmetricUnit.inequalities}, counted from 0; of several the first.
     */
    readonly inequality: number;
    /**
     * The indices of the corners on the side, in {@link AsymmetricUnit.vertices}, counted from 0 and
     * ascending.
     *
     * An edge that runs to infinity has one, and so has each line of a strip.
     */
    readonly vertices: readonly number[];
}
/** The asymmetric unit of a result of the crate: its text, its inequalities, vertices, facets,
 * directions, conditions and, in the plane, edges. */
export declare function unitOf(data: Float64Array): AsymmetricUnit;
/**
 * The asymmetric unit of a group with translations: a region that holds a point of every orbit, and
 * two points of one orbit only on its boundary.
 *
 * It is given by its inequalities and by the region they bound: its vertices, its sides (facets)
 * and the directions in which it extends to infinity, all exact, in the coordinates of the
 * conventional cell. Another region would serve as well; this is the one that the International
 * Tables give for a plane or frieze group, and the tables of Litvin for a line group. Given by
 * {@link Setting.asymmetricUnit}.
 *
 * Guide: {@link https://manganite.github.io/symcrys/groups-with-translations.html#asymmetric-units | Asymmetric units}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#asymmetric-units | Asymmetric units}.
 *
 * @example
 * ```ts
 * import { PlaneGroup } from 'symcrys';
 *
 * // p4mm: the triangle 0,0; 1/2,1/2; 0,1/2.
 * const unit = PlaneGroup.of('p4mm').standardSetting().asymmetricUnit();
 * unit.toString(); // => '0 ≤ x ≤ 1/2; 0 ≤ y ≤ 1/2; x ≤ y'
 * unit.vertices().map((v) => v.map(String).join(',')); // => ['0,0', '1/2,1/2', '0,1/2']
 * ```
 */
export declare class AsymmetricUnit {
    #private;
    private constructor();
    /**
     * Reads the JSON form that {@link AsymmetricUnit.toJSON} writes, `{ text, inequalities, vertices,
     * facets, directions, conditions, edges? }`, the vertices as JSON forms of `Rational`s, the edges
     * in the plane only.
     *
     * @throws TypeError where `json` is no object of the fields of their types; a `RangeError` for
     * fields that cannot be those of a unit, such as no inequalities, vertices of different
     * dimensions, an index of no inequality or vertex, conditions of other inequalities than those of
     * the unit, or a unit of the plane without its edges; a
     * {@link SymcrysError} of the kind `Overflow` for an integer beyond ±(2⁵³ − 1); the errors of
     * {@link Rational.fromJSON}.
     * @example
     * ```ts
     * import { AsymmetricUnit, PlaneGroup } from 'symcrys';
     *
     * const unit = PlaneGroup.of('p3m1').standardSetting().asymmetricUnit();
     * AsymmetricUnit.fromJSON(JSON.parse(JSON.stringify(unit))).equals(unit); // => true
     * ```
     */
    static fromJSON(json: unknown): AsymmetricUnit;
    /**
     * For each edge of a unit of the plane between two successive {@link AsymmetricUnit.vertices},
     * the index of its inequality, counted from 0.
     *
     * Edge i runs from vertex i to vertex i + 1, in a bounded unit the last one back to the first. A
     * strip has no edge between vertices, and the list is empty.
     *
     * @throws RangeError for a unit not of the plane.
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p4mm').standardSetting().asymmetricUnit().edges(); // => [4, 3, 0]
     * ```
     */
    edges(): readonly number[];
    /**
     * The inequalities that bound the unit, two for a condition such as 0 ≤ x ≤ 1/2: −x ≤ 0 and
     * 2x ≤ 1.
     *
     * They are those printed for the group, also where one touches no side, such as x ≤ 2/3 of `p3`.
     * {@link AsymmetricUnit.conditions} joins them as the tables print them.
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * // 0 ≤ x ≤ 1/2 of pm.
     * LineGroup.of('pm').standardSetting().asymmetricUnit().inequalities().map(String); // => ['0 ≤ x', 'x ≤ 1/2']
     * ```
     */
    inequalities(): readonly Inequality[];
    /**
     * The conditions of the unit as the tables print them, each with its inequalities, in the order of
     * {@link AsymmetricUnit.inequalities}.
     *
     * Each inequality of the unit belongs to one condition. A coordinate that no condition bounds is
     * free, as in a strip of a frieze group.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p3').standardSetting().asymmetricUnit().conditions().map(String); // => ['0 ≤ x ≤ 2/3', '0 ≤ y ≤ 2/3', 'x ≤ (1 + y)/2', 'y ≤ min(1 - x, (1 + x)/2)']
     * ```
     */
    conditions(): readonly AsymmetricUnitCondition[];
    /**
     * The corners of the unit, in the plane counter-clockwise (from a towards b), on the line its end
     * points.
     *
     * In the plane they begin with the lowest corner, the smallest y and then the smallest x; in a
     * half-strip with the corner where the boundary comes in from infinity. A strip has no corners:
     * given is the point with y = 0 on each of its two lines, 0,0 and 1,0 for 0 ≤ x ≤ 1.
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.of('pm').standardSetting().asymmetricUnit().vertices().map((v) => v.map(String)); // => [['0'], ['1/2']]
     * ```
     */
    vertices(): readonly (readonly Rational[])[];
    /**
     * The sides of the unit, in the order of their inequalities: in the plane its edges, those that
     * run to infinity included, on the line its end points.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p4mm').standardSetting().asymmetricUnit().facets().length; // => 3
     * ```
     */
    facets(): readonly Facet[];
    /**
     * The directions in which the unit extends to infinity, each the shortest integer vector along
     * it; empty for a bounded unit.
     *
     * A half-strip of a frieze group has one, 0,1; a strip has both senses, 0,−1 and 0,1.
     *
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * // The half-strip 0 ≤ x ≤ 1/2, 0 ≤ y of p2mm.
     * FriezeGroup.of('p2mm').standardSetting().asymmetricUnit().directions(); // => [[0, 1]]
     * ```
     */
    directions(): readonly (readonly number[])[];
    /**
     * The JSON form: the text, the inequalities, the vertices as JSON forms of `Rational`s, the
     * facets, the directions, the conditions and, in the plane, the edges, which
     * {@link AsymmetricUnit.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * JSON.stringify(LineGroup.of('p1').standardSetting().asymmetricUnit()); // => '{"text":"0 ≤ x ≤ 1","inequalities":[{"coefficients":[-1],"bound":0},{"coefficients":[1],"bound":1}],"vertices":[[{"numerator":0,"denominator":1}],[{"numerator":1,"denominator":1}]],"facets":[{"inequality":0,"vertices":[0]},{"inequality":1,"vertices":[1]}],"directions":[],"conditions":[{"text":"0 ≤ x ≤ 1","inequalities":[{"coefficients":[-1],"bound":0},{"coefficients":[1],"bound":1}]}]}'
     * ```
     */
    toJSON(): {
        text: string;
        inequalities: readonly Inequality[];
        vertices: readonly (readonly Rational[])[];
        facets: readonly Facet[];
        directions: readonly (readonly number[])[];
        conditions: readonly AsymmetricUnitCondition[];
        edges?: readonly number[];
    };
    /**
     * Writes the conditions as the tables print them, separated by semicolons.
     *
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * // The half-strip of p2mm has no upper bound of y.
     * FriezeGroup.of('p2mm').standardSetting().asymmetricUnit().toString(); // => '0 ≤ x ≤ 1/2; 0 ≤ y'
     * ```
     */
    toString(): string;
    /**
     * Whether the two are the same asymmetric unit, field by field.
     *
     * @throws TypeError where `other` is no `AsymmetricUnit`.
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * const unit = (symbol: string) => FriezeGroup.of(symbol).standardSetting().asymmetricUnit();
     * unit('p11m').equals(unit('p11g')); // => true
     * unit('p11m').equals(unit('p1')); // => false
     * ```
     */
    equals(other: AsymmetricUnit): boolean;
}
