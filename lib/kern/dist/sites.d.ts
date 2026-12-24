import { CoordinateChange } from './change.js';
import { Hkl, Uvw } from './indices.js';
import type { CrystalClass, LinePointGroup, MagneticPointGroup, PlanePointGroup, PointGroupKey } from './keys.js';
import { CartesianOp } from './cartesian.js';
import type { AnyCartesianOp } from './cartesian.js';
import type { CartesianIdentified } from './cartesian.js';
import type { AffineOp, PointOp } from './operations.js';
import { Rational } from './rational.js';
import { Setting } from './setting.js';
/**
 * A point, given by its coordinates in the basis of a setting or of a group.
 *
 * It is exact, an array of {@link Rational}s, or in floating point, an array of numbers, and then
 * decided within a tolerance.
 *
 * @example
 * ```ts
 * import { Rational } from 'symcrys';
 * import type { Point } from 'symcrys';
 *
 * const points: Point[] = [[new Rational(1, 2), Rational.ZERO], [0.5, 0]];
 * points.length; // => 2
 * ```
 */
export type Point = readonly Rational[] | readonly number[];
/**
 * A lattice direction or a face, {@link Uvw} or {@link Hkl}; in the plane a direction `[uv]` or an
 * edge (hk).
 *
 * Its indices are not reduced, nor are those of its images: `[220]` is not `[110]`.
 *
 * @example
 * ```ts
 * import { Hkl, Uvw } from 'symcrys';
 * import type { Direction } from 'symcrys';
 *
 * const directions: Direction[] = [new Uvw(0, 0, 1), new Hkl(1, 0, 0)];
 * directions.map(String); // => ['[001]', '(100)']
 * ```
 */
export type Direction = Uvw | Hkl;
/**
 * What a group acts on: a lattice direction {@link Uvw}, a face {@link Hkl}, or a point given by
 * its coordinates.
 *
 * Site symmetry and orbits are asked of it. A point is exact, an array of {@link Rational}s, or in
 * floating point, an array of numbers, which is also a direction in Cartesian coordinates where a
 * {@link CartesianGroup} is asked.
 *
 * @example
 * ```ts
 * import { Hkl } from 'symcrys';
 * import type { Site } from 'symcrys';
 *
 * const site: Site = new Hkl(1, 1, 1);
 * String(site); // => '(111)'
 * ```
 */
export type Site = Uvw | Hkl | Point;
/** An operation of the group of a site, a point operation or an affine one, of any kind of time
 * reversal. */
type PointOrAffineOp = PointOp<boolean | undefined> | AffineOp<boolean | undefined>;
/** The name of the class of a site that is a direction, written in the JSON forms. */
type DirectionType = 'Uvw' | 'Hkl';
/** The kind of a site the crate gave: a direction of its class, or an exact point or one in
 * floating point. */
export type SiteType = DirectionType | 'exact' | 'float';
/** The class of the direction that a caller passes to `operation`: a `TypeError` for a value that
 * is neither a lattice direction nor a face. */
export declare function directionType(direction: unknown, operation: string): DirectionType;
/** The site symmetry of a site of the kind `type` of a result of the crate. */
export declare function siteSymmetryOf(type: SiteType, data: Float64Array): SiteSymmetry<Site, PointOrAffineOp>;
/** The site symmetry of a Cartesian direction of a result of the crate. */
export declare function cartesianSiteSymmetryOf(data: Float64Array): SiteSymmetry<readonly number[], AnyCartesianOp>;
/**
 * The site symmetry of a direction, a face or a point under a group: which operations leave it
 * unchanged, the group they form, and the number of equivalent sites.
 *
 * Given by {@link Setting.siteSymmetry}, {@link PointGroupMap.siteSymmetry},
 * {@link AffineGroup.siteSymmetry} and {@link CartesianGroup.siteSymmetry}. `X` is the type of the
 * site and `O` that of the operations of the group.
 *
 * Guide: {@link https://manganite.github.io/symcrys/point-groups.html#site-symmetry | Site symmetry}.
 *
 * @example
 * ```ts
 * import { CrystalClass, Hkl } from 'symcrys';
 *
 * // The face (001) of 4mm: the pedion, fixed by all eight operations.
 * const site = CrystalClass.of('4mm').standardSetting().siteSymmetry(new Hkl(0, 0, 1));
 * [site.multiplicity, site.operations.length, site.isGeneral]; // => [1, 8, false]
 * ```
 */
export declare class SiteSymmetry<X extends Site, O> {
    /**
     * The site itself: a direction or a face as it was given, a point in a group with translations as
     * its translate in the cell, with coordinates along the lattice in [0, 1).
     *
     * A point in floating point is the one moved onto the symmetry element it lies on within the
     * tolerance; a direction in Cartesian coordinates is moved alike, and a unit vector.
     *
     * @example
     * ```ts
     * import { CrystalClass, Uvw } from 'symcrys';
     *
     * CrystalClass.of('mmm').standardSetting().siteSymmetry(new Uvw(1, 0, 0)).site.toString(); // => '[100]'
     * // 10⁻⁶ from the twofold axis along z, the line 0,0,z.
     * CrystalClass.of('mmm').standardSetting().siteSymmetry([1e-6, 0, 0.5]).site; // => [0, 0, 0.5]
     * ```
     */
    readonly site: X;
    /**
     * The operations that leave the site unchanged: their indices, counted from 0 and ascending.
     *
     * They count in the list of the operations of the group asked: {@link Setting.operations},
     * {@link PointGroupMap.operations}, {@link AffineGroup.reducedOperations} or
     * {@link CartesianGroup.exactOperations}.
     *
     * @example
     * ```ts
     * import { CrystalClass, Uvw } from 'symcrys';
     *
     * CrystalClass.of('mmm').standardSetting().siteSymmetry(new Uvw(0, 0, 1)).operations; // => [0, 1, 6, 7]
     * ```
     */
    readonly operations: readonly number[];
    /**
     * The site-symmetry group: the operations that leave the site unchanged, in the order of
     * {@link SiteSymmetry.operations}.
     *
     * In a group with translations each is taken with the lattice translation that brings the point
     * back ({@link SiteSymmetry.translations}), so that it leaves the point itself unchanged, not
     * only modulo the lattice.
     *
     * @example
     * ```ts
     * import { CrystalClass, Uvw } from 'symcrys';
     *
     * CrystalClass.of('mmm').standardSetting().siteSymmetry(new Uvw(0, 0, 1)).group.map(String); // => ['x,y,z', '-x,-y,z', 'x,-y,z', '-x,y,z']
     * ```
     */
    readonly group: readonly O[];
    /**
     * For each operation, in the same order, the lattice translation that brings the image of the
     * point back onto it: t with W·x + w + t = x.
     *
     * It is zero for a direction or a face, and in a point group.
     *
     * @example
     * ```ts
     * import { PlaneGroup, PlanePointGroup, Rational, Uvw } from 'symcrys';
     *
     * PlanePointGroup.of('m').standardSetting().siteSymmetry(new Uvw(0, 1)).translations; // => [[0, 0], [0, 0]]
     * // -y,-x maps 1/3,2/3 of p4mm onto -2/3,-1/3, which the translation (1, 1) brings back.
     * const site = PlaneGroup.of('p4mm').standardSetting().siteSymmetry([new Rational(1, 3), new Rational(2, 3)]);
     * site.translations; // => [[0, 0], [1, 1]]
     * ```
     */
    readonly translations: readonly (readonly number[])[];
    /**
     * The number of equivalent sites, the length of the orbit: the order of the group divided by that
     * of the site symmetry.
     *
     * In a group with translations it counts the points in one cell, in a frieze group those in one
     * period a.
     *
     * @example
     * ```ts
     * import { CrystalClass, Hkl } from 'symcrys';
     *
     * CrystalClass.of('m-3m').standardSetting().siteSymmetry(new Hkl(1, 1, 1)).multiplicity; // => 8
     * ```
     */
    readonly multiplicity: number;
    /**
     * Whether the site is in general position: only the identity leaves it unchanged, in a grey group
     * also the identity combined with time reversal, 1′.
     *
     * @example
     * ```ts
     * import { CrystalClass, Hkl } from 'symcrys';
     *
     * CrystalClass.of('m-3m').standardSetting().siteSymmetry(new Hkl(1, 2, 3)).isGeneral; // => true
     * ```
     */
    readonly isGeneral: boolean;
    private constructor();
    /**
     * Reads the JSON form that {@link SiteSymmetry.toJSON} writes: the fields, with the class of a
     * direction or a face in `siteType`.
     *
     * @throws TypeError where `json` is no object of the fields of their types, or the operations of
     * the group are of different kinds; a `RangeError` for fields that cannot be those of a site
     * symmetry, such as the zero vector as a direction, operations of another dimension than the
     * site, lists of different lengths, or indices that are not ascending; a {@link SymcrysError} of
     * the kind `Overflow` for an integer beyond ±(2⁵³ − 1); the errors of {@link Uvw.fromJSON},
     * {@link Hkl.fromJSON}, {@link Rational.fromJSON}, {@link SymOp.fromJSON} and
     * {@link CartesianOp.fromJSON}.
     * @example
     * ```ts
     * import { CrystalClass, Hkl, PlaneGroup, Rational, SiteSymmetry } from 'symcrys';
     *
     * const site = CrystalClass.of('-42m').standardSetting().siteSymmetry(new Hkl(1, 1, 0));
     * SiteSymmetry.fromJSON(JSON.parse(JSON.stringify(site))).equals(site); // => true
     * const point = PlaneGroup.of('p4mm').standardSetting().siteSymmetry([new Rational(1, 2), Rational.ZERO]);
     * SiteSymmetry.fromJSON(JSON.parse(JSON.stringify(point))).equals(point); // => true
     * ```
     */
    static fromJSON(json: unknown): SiteSymmetry<Site, PointOp<boolean | undefined> | AffineOp<boolean | undefined>> | SiteSymmetry<readonly number[], CartesianOp<boolean | undefined>>;
    /**
     * The point group of the site symmetry, identified, with the change of basis from its standard
     * setting.
     *
     * That of a face is the point group of the surface with this face, and its tensors are those of
     * the surface; in a magnetic crystal it is a magnetic point group: `m'm'2` for the surface (001)
     * of `m'm'm`. That of a point in a group with translations is the group of the linear parts,
     * which acts about the point. Of a direction in Cartesian coordinates it is a
     * {@link CartesianIdentified}, with the orientation of the group, or `undefined` where the group
     * is no crystallographic point group.
     *
     * @throws a {@link SymcrysError} of the kind `NotGroup` or `OrderExceeded` for a site symmetry,
     * read from a JSON form, whose operations form no group, and the errors of the constructor of
     * {@link CartesianGroup} for Cartesian ones; a `RangeError` for operations with time reversal of
     * the plane or the line, whose magnetic point groups the package does not hold.
     * @example
     * ```ts
     * import { CrystalClass, Hkl } from 'symcrys';
     *
     * // The face (110) of -42m keeps the mirror normal to [1-10]: its point group is m.
     * const identified = CrystalClass.of('-42m').standardSetting().siteSymmetry(new Hkl(1, 1, 0)).pointGroup();
     * identified.key().toString(); // => 'm'
     * ```
     * @example
     * ```ts
     * import { PlaneGroup, Rational } from 'symcrys';
     *
     * // The point 1/2,0 of p4mm, the position c of site symmetry 2mm.
     * const half = new Rational(1, 2);
     * PlaneGroup.of('p4mm').standardSetting().siteSymmetry([half, Rational.ZERO]).pointGroup().key().toString(); // => '2mm'
     * ```
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * // The direction [110] of m-3m has the site symmetry mm2.
     * const site = CrystalClass.of('m-3m').standardSetting().cartesianGroup().siteSymmetry([1, 1, 0]);
     * site.pointGroup()?.key().toString(); // => 'mm2'
     * ```
     * @example
     * ```ts
     * import { Hkl, MagneticPointGroup, Setting } from 'symcrys';
     *
     * // m'm'm holds the inversion, its surface (001) keeps 2 along z and the primed mirrors: m'm'2.
     * const surface = Setting.parse(MagneticPointGroup, "m'm'm").siteSymmetry(new Hkl(0, 0, 1)).pointGroup();
     * [surface.key().toString(), surface.key().allowsProperty('Piezoelectric')]; // => ["m'm'2", true]
     * ```
     */
    pointGroup(this: SiteSymmetry<Site, PointOp | AffineOp>): Identified<CrystalClass> | Identified<PlanePointGroup> | Identified<LinePointGroup>;
    pointGroup(this: SiteSymmetry<Site, PointOp<boolean>>): Identified<MagneticPointGroup>;
    pointGroup(this: SiteSymmetry<Site, PointOp<boolean | undefined> | AffineOp<boolean | undefined>>): Identified<CrystalClass> | Identified<PlanePointGroup> | Identified<LinePointGroup> | Identified<MagneticPointGroup>;
    pointGroup(this: SiteSymmetry<readonly number[], CartesianOp>): CartesianIdentified<LinePointGroup> | CartesianIdentified<PlanePointGroup> | CartesianIdentified<CrystalClass> | undefined;
    pointGroup(this: SiteSymmetry<readonly number[], CartesianOp<boolean>>): CartesianIdentified<MagneticPointGroup> | undefined;
    pointGroup(this: SiteSymmetry<Site, PointOp<boolean | undefined> | AffineOp<boolean | undefined>> | SiteSymmetry<readonly number[], CartesianOp<boolean | undefined>>): Identified<CrystalClass> | Identified<PlanePointGroup> | Identified<LinePointGroup> | Identified<MagneticPointGroup> | CartesianIdentified<LinePointGroup> | CartesianIdentified<PlanePointGroup> | CartesianIdentified<CrystalClass> | CartesianIdentified<MagneticPointGroup> | undefined;
    /**
     * The JSON form: the fields, with the class of a direction or a face in `siteType`, which
     * {@link SiteSymmetry.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { LineGroup, LinePointGroup, Uvw } from 'symcrys';
     *
     * JSON.stringify(LinePointGroup.of('1').standardSetting().siteSymmetry(new Uvw(1))); // => '{"site":{"indices":[1]},"siteType":"Uvw","operations":[0],"group":[{"linear":[[1]]}],"translations":[[0]],"multiplicity":1,"isGeneral":true}'
     * JSON.stringify(LineGroup.of('p1').standardSetting().siteSymmetry([0.25])); // => '{"site":[0.25],"operations":[0],"group":[{"linear":[[1]],"translation":[{"numerator":0,"denominator":1}]}],"translations":[[0]],"multiplicity":1,"isGeneral":true}'
     * ```
     */
    toJSON(): {
        site: X;
        siteType?: 'Uvw' | 'Hkl';
        operations: readonly number[];
        group: readonly O[];
        translations: readonly (readonly number[])[];
        multiplicity: number;
        isGeneral: boolean;
    };
    /**
     * Whether the two are the same site symmetry, field by field; a site of another class or kind
     * never is.
     *
     * @throws TypeError where `other` is no `SiteSymmetry`.
     * @example
     * ```ts
     * import { CrystalClass, Hkl, Uvw } from 'symcrys';
     *
     * const s = CrystalClass.of('6mm').standardSetting();
     * s.siteSymmetry(new Hkl(0, 0, 1)).equals(s.siteSymmetry(new Hkl(0, 0, 1))); // => true
     * s.siteSymmetry(new Hkl(0, 0, 1)).equals(s.siteSymmetry(new Uvw(0, 0, 1))); // => false
     * ```
     */
    equals(other: SiteSymmetry<Site, unknown>): boolean;
}
/** The orbit of a site of the kind `type` of a result of the crate, a list of its entries. */
export declare function orbitOf(type: SiteType, data: Float64Array): readonly OrbitEntry<Site>[];
/**
 * One member of the orbit of a direction, a face or a point: an image of it, and the operations
 * that map it there.
 *
 * Given by {@link Setting.orbit}, {@link PointGroupMap.orbit}, {@link AffineGroup.orbit} and
 * {@link CartesianGroup.orbit}. `X` is the type of the site.
 *
 * Guide: {@link https://manganite.github.io/symcrys/point-groups.html#orbits | Orbits}.
 *
 * @example
 * ```ts
 * import { CrystalClass, Hkl } from 'symcrys';
 *
 * // The tetragonal prism {100} of 4/mmm.
 * CrystalClass.of('4/mmm').standardSetting().orbit(new Hkl(1, 0, 0)).map((e) => String(e.image)); // => ['(100)', '(-100)', '(010)', '(0-10)']
 * ```
 */
export declare class OrbitEntry<X> {
    /**
     * The image: of a direction or a face with its indices not reduced, of a point in a group with
     * translations its translate in the cell, with coordinates along the lattice in [0, 1).
     *
     * @example
     * ```ts
     * import { LineGroup, PlanePointGroup, Rational, Uvw } from 'symcrys';
     *
     * PlanePointGroup.of('3').standardSetting().orbit(new Uvw(1, 0))[1]?.image.toString(); // => '[01]'
     * LineGroup.of('pm').standardSetting().orbit([new Rational(1, 4)])[1]?.image.map(String); // => ['3/4']
     * ```
     */
    readonly image: X;
    /**
     * The operations that map the given site onto the image: their indices, counted from 0 and
     * ascending, in the same list as {@link SiteSymmetry.operations}.
     *
     * @example
     * ```ts
     * import { CrystalClass, Uvw } from 'symcrys';
     *
     * CrystalClass.of('mmm').standardSetting().orbit(new Uvw(0, 0, 1)).map((e) => e.operations); // => [[0, 1, 6, 7], [2, 3, 4, 5]]
     * ```
     */
    readonly operations: readonly number[];
    private constructor();
    /**
     * Reads the JSON form that {@link OrbitEntry.toJSON} writes: the image, with the class of a
     * direction or a face in `imageType`, and the operations.
     *
     * @throws TypeError where `json` is no object of the fields of their types; a `RangeError` for
     * fields that cannot be those of an entry, such as the zero vector as a direction, a coordinate
     * that is not finite, no operations, or indices that are not ascending; a {@link SymcrysError} of
     * the kind `Overflow` for an integer beyond ±(2⁵³ − 1); the errors of {@link Uvw.fromJSON},
     * {@link Hkl.fromJSON} and {@link Rational.fromJSON}.
     * @example
     * ```ts
     * import { OrbitEntry } from 'symcrys';
     *
     * const entry = OrbitEntry.fromJSON({ image: { indices: [1, 1] }, imageType: 'Uvw', operations: [0] });
     * String(entry.image); // => '[11]'
     * OrbitEntry.fromJSON({ image: [0.5, 0.25], operations: [1] }).image; // => [0.5, 0.25]
     * ```
     */
    static fromJSON(json: unknown): OrbitEntry<Site>;
    /**
     * The JSON form: the image, with the class of a direction or a face in `imageType`, and the
     * operations, which {@link OrbitEntry.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { LinePointGroup, Hkl } from 'symcrys';
     *
     * JSON.stringify(LinePointGroup.of('m').standardSetting().orbit(new Hkl(1))[1]); // => '{"image":{"indices":[-1]},"imageType":"Hkl","operations":[1]}'
     * JSON.stringify(LinePointGroup.of('m').standardSetting().orbit([0.5])[1]); // => '{"image":[-0.5],"operations":[1]}'
     * ```
     */
    toJSON(): {
        image: X;
        imageType?: 'Uvw' | 'Hkl';
        operations: readonly number[];
    };
    /**
     * Whether the two are the same entry, field by field; an image of another class or kind never
     * is.
     *
     * @throws TypeError where `other` is no `OrbitEntry`.
     * @example
     * ```ts
     * import { CrystalClass, Uvw } from 'symcrys';
     *
     * const [a, b] = CrystalClass.of('2').standardSetting().orbit(new Uvw(1, 0, 0));
     * a?.equals(a); // => true
     * a?.equals(b!); // => false
     * ```
     */
    equals(other: OrbitEntry<unknown>): boolean;
}
/** The group identified of a result of the crate, an instance of `type`, `Identified` of a point
 * group or `AffineIdentified` of a group with translations: its family, the ordinal of its key,
 * the number of its setting where it has one, the change and the correspondence. Both are read
 * here. */
export declare function identifiedOf<T>(type: Function & {
    readonly prototype: T;
}, data: Float64Array): T;
/**
 * The point group that a list of point operations makes, with the change of basis that carries its
 * standard setting onto them.
 *
 * It names the point group of a group with translations ({@link AffineGroup.pointGroup}), of a site
 * ({@link SiteSymmetry.pointGroup}) or of the operations without time reversal of a magnetic group
 * ({@link Setting.unitarySubgroup}). Operations that carry time reversal have a magnetic point
 * group. `K` is the class of the group. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/own-groups.html#the-point-group-of-a-list | The point group of a list}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#groups-of-a-list-of-operations | Groups of a list of operations}.
 *
 * @example
 * ```ts
 * import { CrystalClass, Hkl } from 'symcrys';
 *
 * const surface = CrystalClass.of('m-3m').standardSetting().siteSymmetry(new Hkl(0, 0, 1)).pointGroup();
 * surface.key().toString(); // => '4mm'
 * surface.setting()?.isStandard(); // => true
 * ```
 */
export declare class Identified<K extends PointGroupKey> {
    #private;
    private constructor();
    /**
     * Reads the JSON form that {@link Identified.toJSON} writes,
     * `{ key, setting?, changeFromStandard, correspondence }`, in the family `type`: the key and the
     * setting as their JSON forms, the change as that of a `CoordinateChange`.
     *
     * @throws TypeError where `type` is no class of keys of a point group or `json` no object of the
     * fields of their types; a `RangeError` for a setting of another group than the key, a change of
     * another dimension than the family's or a correspondence that does not name each operation of
     * the standard setting once; a {@link SymcrysError} of the kind `Overflow` for an index beyond
     * ±(2⁵³ − 1); the errors of the `fromJSON` of the key, {@link Setting.fromJSON} and
     * {@link CoordinateChange.fromJSON}.
     * @example
     * ```ts
     * import { CrystalClass, Hkl, Identified } from 'symcrys';
     *
     * const identified = CrystalClass.of('mmm').standardSetting().siteSymmetry(new Hkl(1, 1, 0)).pointGroup();
     * Identified.fromJSON(CrystalClass, JSON.parse(JSON.stringify(identified))).equals(identified); // => true
     * ```
     */
    static fromJSON<K extends PointGroupKey>(type: {
        readonly prototype: K;
    }, json: unknown): Identified<K>;
    /**
     * The point group.
     *
     * @example
     * ```ts
     * import { PlanePointGroup, Uvw } from 'symcrys';
     *
     * // The direction [10] of the plane, in the mirror line of 2mm, keeps the reflection of the line.
     * PlanePointGroup.of('2mm').standardSetting().siteSymmetry(new Uvw(1, 0)).pointGroup().key().toString(); // => 'm'
     * ```
     */
    key(): K;
    /**
     * The setting whose operations they are, matrix and time reversal; `undefined` where they are
     * those of the group on other axes, such as the reflection y, x of the plane.
     *
     * @example
     * ```ts
     * import { CrystalClass, Hkl } from 'symcrys';
     *
     * CrystalClass.of('m-3m').standardSetting().siteSymmetry(new Hkl(1, 1, 1)).pointGroup().setting()?.toString(); // => '3 m, rhombohedral axes'
     * ```
     */
    setting(): Setting<K> | undefined;
    /**
     * A change of basis (P, 0) that carries the operations of the standard setting onto those
     * identified: each is P⁻¹WP for an operation W of the standard setting, with the same time
     * reversal ({@link SymOp.transformed}).
     *
     * Where they are the operations of a {@link Identified.setting}, it is the change of that setting
     * from the standard one ({@link Setting.changeFromStandard}), the identity for the standard
     * setting itself. Otherwise the columns of P⁻¹ are the edge vectors, in the basis of the
     * operations, of the smallest cell of their lattice in which the group has the operations of its
     * standard setting: for a cubic group given in a primitive basis, the cubic cell. Several changes
     * do this; which one is given is stated in the conventions, "Groups of a list of operations".
     *
     * @example
     * ```ts
     * import { CrystalClass, Hkl } from 'symcrys';
     *
     * CrystalClass.of('m-3m').standardSetting().siteSymmetry(new Hkl(0, 0, 1)).pointGroup().changeFromStandard().linearPart().map((r) => r.map(String)); // => [['1', '0', '0'], ['0', '1', '0'], ['0', '0', '1']]
     * ```
     */
    changeFromStandard(): CoordinateChange;
    /**
     * For each operation identified, in its order, the index of the operation of the standard setting
     * that the change carries onto it, counted from 0.
     *
     * The operations are for {@link AffineGroup.pointGroup} those of the
     * {@link AffineGroup.pointGroupMap}, for {@link SiteSymmetry.pointGroup} those of the
     * {@link SiteSymmetry.group} of the site, and for {@link Setting.unitarySubgroup} the operations
     * of the setting without time reversal, each in its order.
     *
     * @example
     * ```ts
     * import { CrystalClass, Hkl } from 'symcrys';
     *
     * CrystalClass.of('4/mmm').standardSetting().siteSymmetry(new Hkl(0, 0, 1)).pointGroup().correspondence().length; // => 8
     * ```
     */
    correspondence(): readonly number[];
    /**
     * The JSON form: the key and the setting as their JSON forms, the change as that of a
     * `CoordinateChange`, and the correspondence, which {@link Identified.fromJSON} reads in the
     * family of the key.
     *
     * @example
     * ```ts
     * import { LinePointGroup, Hkl } from 'symcrys';
     *
     * JSON.stringify(LinePointGroup.of('m').standardSetting().siteSymmetry(new Hkl(1)).pointGroup()); // => '{"key":"1","setting":"1","changeFromStandard":{"linear":[[{"numerator":1,"denominator":1}]],"shift":[{"numerator":0,"denominator":1}]},"correspondence":[0]}'
     * ```
     */
    toJSON(): {
        key: K;
        setting?: Setting<K>;
        changeFromStandard: CoordinateChange;
        correspondence: readonly number[];
    };
    /**
     * Whether the two are the same identification, field by field; groups of different families
     * never are.
     *
     * @throws TypeError where `other` is no `Identified`.
     * @example
     * ```ts
     * import { CrystalClass, Hkl } from 'symcrys';
     *
     * const s = CrystalClass.of('m-3m').standardSetting();
     * s.siteSymmetry(new Hkl(1, 0, 0)).pointGroup().equals(s.siteSymmetry(new Hkl(0, 0, 1)).pointGroup()); // => false
     * ```
     */
    equals(other: Identified<PointGroupKey>): boolean;
}
export {};
