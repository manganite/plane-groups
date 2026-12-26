// The class `Setting` (`crates/MAPPING.md`, "Keys and settings", rule G, decisions 3, 6 and 11):
// a setting of a group of the catalogue, an immutable value of its key and its number,
// which it passes to the native module with each question, the key by its ordinal; the native module asks the crate for
// the setting of the key and the number, and every answer is the crate's. A method that the crate
// gives some families only is typed on its receiver, and refused for another family with a
// `TypeError` before the native module is called (decision 23).
import * as native from '../pkg/symcrys_wasm.js';
import { call, within } from './errors.js';
import { Flat, Input } from './flat.js';
import { AFFINE_FAMILIES, CrystalClass, GROUPS_OF, MAGNETIC_FAMILIES, PLAIN_FAMILIES, PLAIN_POINT_FAMILIES, POINT_FAMILIES, SETTING_FAMILIES, SPACE_FAMILIES, familyOf, familyOfType, keyOf, positionOf, } from './keys.js';
import { operationsOf } from './operations.js';
import { jsonIndices, jsonOnto, jsonText, options as optionsOf } from './arguments.js';
import { affineDescriptionsOf, descriptionsOf, positionsOf } from './descriptions.js';
import { elementsOf, unitOf } from './elements.js';
import { formOf, formsOf } from './forms.js';
import { Hkl, Uvw, readDirections } from './indices.js';
import { LatticeBasis } from './lattice.js';
import { readChange } from './change.js';
import { distancesOf, magneticWyckoffPositionOf, magneticWyckoffPositionsOf, wyckoffPositionOf, wyckoffPositionsOf, } from './positions.js';
import { Identified, directionType, identifiedOf, orbitOf, siteSymmetryOf } from './sites.js';
import { cartesianGroupOf, cartesianOperationsOf } from './cartesian.js';
import { pointGroupMapOf } from './groups.js';
import { specArgument, tensorFormOf } from './tensors.js';
import { GIVEN, given, instance, jsonObject, sameNumbers } from './values.js';
import { pointInput, vectorInput } from './vectors.js';
/** The setting of a key and a number that the crate gave. */
export function settingOf(key, number) {
    return given(Setting, key, number);
}
/** The setting that the crate wrote next: the family of its key, the ordinal of the key and the
 * number. */
function readSetting(r) {
    const key = keyOf(r.text(), r.number());
    return settingOf(key, r.number());
}
/** The setting of a result of the crate. */
function settingOfData(data) {
    return Flat.read(data, (r) => readSetting(r));
}
/**
 * A setting of a group: the group described on one choice of axes and, where it has translations,
 * of the origin.
 *
 * All that depends on the axes is asked of a setting: the operations, the symbols, site symmetry
 * and orbits, Wyckoff positions, symmetry elements, crystal forms and the forms of tensors. Most
 * groups have one setting. The monoclinic groups have three, with unique axis b, c or a; groups
 * whose symbol tells their orientation have one for each, such as `321` and `312` or `mm2`, `2mm`
 * and `m2m`; and the trigonal groups have settings on hexagonal and on rhombohedral axes. The
 * settings of a group are numbered from 1, and setting 1 is the standard one. Another cell of the
 * same lattice is no setting, but a change of coordinates ({@link LatticeCell.changeTo}).
 *
 * Given by the key of the group (`standardSetting()`, `setting(2)`, `settingWith(...)`,
 * `settings()`), or read from its text by {@link Setting.parse}. A method that does not apply to a
 * family, such as {@link Setting.asymmetricUnit} to a point group, throws a `TypeError`. Immutable;
 * two settings are compared by {@link Setting.equals}.
 *
 * The operations of the crystal classes, the plane point groups and the plane and frieze groups
 * stand in the order of the International Tables, whose numbers, where they print them, count from
 * 1. For the settings with unique axis a, `2mm` and `m2m` of `mm2` and `11m` of the plane point
 * group `m` they list no operations; symcrys derives these from those of the listed settings by a
 * change of axes.
 *
 * Guide: {@link https://manganite.github.io/symcrys/settings.html | Settings}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#settings | Settings}, {@link https://manganite.github.io/symcrys/conventions.html#operations | Operations}.
 *
 * @example
 * ```ts
 * import { CrystalClass } from 'symcrys';
 *
 * const setting = CrystalClass.of('-42m').setting(2);
 * setting.symbol(); // => '-4m2'
 * setting.number(); // => 2
 * String(setting); // => '-4 m 2'
 * ```
 */
export class Setting {
    #key;
    #number;
    /** The family of the key, by which the native module chooses its type. */
    #keyFamily;
    /** The ordinal of the key, by which the native module reads it. */
    #keyOrdinal;
    constructor(token, key, number) {
        if (token !== GIVEN) {
            throw new TypeError('Setting: a setting is made by its key (settings(), setting(number), settingWith(query)) ' +
                'or by Setting.parse(K, text)');
        }
        this.#key = key;
        this.#number = number;
        this.#keyFamily = familyOf(key);
        this.#keyOrdinal = positionOf(key);
        Object.freeze(this);
    }
    /**
     * The setting that a text names, in the family `type`.
     *
     * The text is a short or full Hermann–Mauguin symbol, `312` or `3 1 2`, followed after a comma,
     * where the symbol alone does not tell the setting, by its axes or its unique axis, as in
     * `3 2, rhombohedral axes` and `2, unique axis c`. A symbol that several settings share is read
     * as the standard setting. The text that {@link Setting.toString} writes is read back as the same
     * setting.
     *
     * @throws TypeError where `type` is no class of keys with settings or `text` no string; a
     * {@link SymcrysError} of the kind `Parse` for a text that names no setting of the family.
     * @example
     * ```ts
     * import { CrystalClass, Setting } from 'symcrys';
     *
     * const setting = Setting.parse(CrystalClass, '3 2, rhombohedral axes');
     * setting.number(); // => 3
     * setting.key() === CrystalClass.of('32'); // => true
     * ```
     */
    static parse(type, text) {
        const family = familyOfType(type, SETTING_FAMILIES, 'Setting.parse');
        return settingOfData(call(() => native.setting_parse(family, text)));
    }
    /**
     * Reads the JSON form that {@link Setting.toJSON} writes, the text of the setting, in the family
     * `type`, as {@link Setting.parse} reads it.
     *
     * @throws TypeError where `type` is no class of keys with settings or `json` no string; the
     * errors of {@link Setting.parse}.
     * @example
     * ```ts
     * import { PlanePointGroup, Setting } from 'symcrys';
     *
     * Setting.fromJSON(PlanePointGroup, JSON.parse('"3 1 m"')).symbol(); // => '31m'
     * ```
     */
    static fromJSON(type, json) {
        const family = familyOfType(type, SETTING_FAMILIES, 'Setting.fromJSON');
        return settingOfData(call(() => native.setting_from_json(family, json)));
    }
    /**
     * The group that the setting describes.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('mm2').setting(2).key() === CrystalClass.of('mm2'); // => true
     * ```
     */
    key() {
        return this.#key;
    }
    /**
     * The number of the setting among those of its group, counted from 1.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('mm2').settingWith({ symbol: 'm2m' }).number(); // => 3
     * ```
     */
    number() {
        return this.#number;
    }
    /**
     * Whether this is the standard setting of the group, setting 1.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('4mm').standardSetting().isStandard(); // => true
     * ```
     */
    isStandard() {
        return call(() => native.setting_is_standard(this.#family(), this.#ordinal(), this.#number));
    }
    /**
     * The short Hermann–Mauguin symbol of the setting, such as `-3m1`, `-31m` or `pm`.
     *
     * It tells the orientation of `-3m1` and `-31m`, but not the unique axis of a monoclinic setting,
     * `2` in all three; the full symbol does ({@link Setting.fullSymbol}). Neither symbol always
     * tells hexagonal from rhombohedral axes, `3` on both; the text of the setting does
     * ({@link Setting.toString}).
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('-3m').standardSetting().symbol(); // => '-3m1'
     * ```
     */
    symbol() {
        return call(() => native.setting_symbol(this.#family(), this.#ordinal(), this.#number));
    }
    /**
     * The full Hermann–Mauguin symbol of the setting, its entries separated by spaces, such as
     * `-3 2/m 1`, `1 1 2` or `p 1 m 1`.
     *
     * A `1` stands for directions along which there is no symmetry.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('-3m').standardSetting().fullSymbol(); // => '-3 2/m 1'
     * ```
     */
    fullSymbol() {
        return call(() => native.setting_full_symbol(this.#family(), this.#ordinal(), this.#number));
    }
    operations() {
        return operationsOf(call(() => native.setting_operations(this.#family(), this.#ordinal(), this.#number)));
    }
    generators() {
        return operationsOf(call(() => native.setting_generators(this.#family(), this.#ordinal(), this.#number)));
    }
    /**
     * The change of coordinates from the standard setting of the group to this one, exact.
     *
     * The columns of its matrix P are the basis vectors of this setting in the basis of the standard
     * one, (a′, b′, c′) = (a, b, c)·P; the origin stays where it is. For the standard setting it is
     * the identity. The operations of the standard setting changed by it ({@link SymOp.transformed})
     * are those of this setting, for some settings in another order.
     *
     * Guide: {@link https://manganite.github.io/symcrys/settings.html#the-change-from-the-standard-setting | The change from the standard setting}.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * // 312: a′ = a − b, b′ = a + 2b, c′ = c, the triple hexagonal cell H₁.
     * const change = CrystalClass.of('32').setting(2).changeFromStandard();
     * change.linearPart().map((row) => row.map(String)); // => [['1', '1', '0'], ['-1', '2', '0'], ['0', '0', '1']]
     * ```
     * @example
     * ```ts
     * import { CoordinateChange, CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('mmm').standardSetting().changeFromStandard().equals(CoordinateChange.identity(3)); // => true
     * ```
     */
    changeFromStandard() {
        return Flat.read(call(() => native.setting_change_from_standard(this.#family(), this.#ordinal(), this.#number)), readChange);
    }
    /**
     * The basis vectors of the setting in the frame of its {@link Setting.cartesianOperations}, the
     * columns of a matrix B, so that R = B·W·B⁻¹ for the matrix W of an operation.
     *
     * Their lengths are 1, for rhombohedral axes those of the obverse cell of a hexagonal cell with
     * edges 1: (2a + b + c)/3, (−a + b + c)/3 and (−a − 2b + c)/3. It is not the cell of a crystal,
     * which {@link CellParameters.latticeBasis} gives.
     *
     * @throws TypeError for a setting of a group with translations.
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('4mm').standardSetting().latticeBasis().basis(); // => [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
     * ```
     */
    latticeBasis() {
        this.#of(POINT_FAMILIES, 'Setting.latticeBasis');
        return given(LatticeBasis, Flat.read(call(() => native.setting_lattice_basis(this.#family(), this.#ordinal(), this.#number)), (r) => r.rows()));
    }
    cartesianOperations() {
        this.#of(POINT_FAMILIES, 'Setting.cartesianOperations');
        return cartesianOperationsOf(call(() => native.setting_cartesian_operations(this.#family(), this.#ordinal(), this.#number)));
    }
    cartesianGenerators() {
        this.#of(POINT_FAMILIES, 'Setting.cartesianGenerators');
        return cartesianOperationsOf(call(() => native.setting_cartesian_generators(this.#family(), this.#ordinal(), this.#number)));
    }
    cartesianGroup() {
        this.#of(POINT_FAMILIES, 'Setting.cartesianGroup');
        return cartesianGroupOf(call(() => native.setting_cartesian_group(this.#family(), this.#ordinal(), this.#number)));
    }
    cartesianWyckoffPosition(direction, options) {
        const operation = 'Setting.cartesianWyckoffPosition';
        this.#of(POINT_FAMILIES, operation);
        const { tolerance } = optionsOf(options, operation, ['tolerance']);
        const input = Input.of(operation, (w) => w.numbers(direction, 'the direction'));
        return (this.#isMagnetic() ? magneticWyckoffPositionOf : wyckoffPositionOf)(call(() => native.setting_cartesian_wyckoff_position(this.#family(), this.#ordinal(), this.#number, input, tolerance)));
    }
    /**
     * The map of the operations onto the point group, (W, w) ↦ W: the operations of the point group,
     * and which of them each of the {@link Setting.operations} has as its linear part.
     *
     * @throws TypeError for a setting of a point group.
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * // c2mm: four linear parts, each the part of two operations modulo ℤ².
     * const map = PlaneGroup.of('c2mm').standardSetting().pointGroupMap();
     * [map.operations().length, map.coset(2)]; // => [4, [2, 6]]
     * ```
     */
    pointGroupMap() {
        this.#of(AFFINE_FAMILIES, 'Setting.pointGroupMap');
        return pointGroupMapOf(call(() => native.setting_point_group_map(this.#family(), this.#ordinal(), this.#number)), () => this.operations());
    }
    /**
     * What the point group in this setting fixes of the parameters of its conventional cell, and what
     * is left to be determined.
     *
     * A magnetic point group has the restrictions of its family group.
     *
     * @throws TypeError for a setting of a group with translations.
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('2').standardSetting().cellRestrictions(); // => { parameters: ['A', 'B', 'Gamma'], equalParameters: [], fixedAngles: [], nonAcuteAngles: ['Gamma'] }
     * ```
     */
    cellRestrictions() {
        this.#of(POINT_FAMILIES, 'Setting.cellRestrictions');
        return Flat.read(call(() => native.setting_cell_restrictions(this.#family(), this.#ordinal(), this.#number)), (r) => {
            const parameters = r.list((t) => t.text());
            const equalParameters = r.list((t) => t.list((u) => u.text()));
            const fixedAngles = r.list((t) => {
                const angle = t.text();
                return Object.freeze([angle, t.number()]);
            });
            const nonAcuteAngles = r.list((t) => t.text());
            return Object.freeze({ parameters, equalParameters, fixedAngles, nonAcuteAngles });
        });
    }
    /**
     * The axes of a setting of a trigonal or hexagonal group, hexagonal or rhombohedral; `undefined`
     * for every other group.
     *
     * @throws TypeError for a setting of a group of another family than the crystal classes and the
     * magnetic point groups.
     * @example
     * ```ts
     * import { CrystalClass, MagneticPointGroup } from 'symcrys';
     *
     * CrystalClass.of('3').setting(2).axes(); // => 'Rhombohedral'
     * CrystalClass.of('mmm').standardSetting().axes(); // => undefined
     * MagneticPointGroup.of("-3'm").standardSetting().axes(); // => 'Hexagonal'
     * ```
     */
    axes() {
        this.#of(SPACE_FAMILIES, 'Setting.axes');
        return call(() => native.setting_axes(this.#family(), this.#ordinal(), this.#number));
    }
    /**
     * The unique axis of a setting of a monoclinic group, the one along the twofold axis or normal to
     * the mirror plane; `undefined` for every other group.
     *
     * @throws TypeError for a setting of a group of another family than the crystal classes and the
     * magnetic point groups.
     * @example
     * ```ts
     * import { CrystalClass, MagneticPointGroup } from 'symcrys';
     *
     * CrystalClass.of('2').standardSetting().uniqueAxis(); // => 'B'
     * MagneticPointGroup.of("2'/m").setting(2).uniqueAxis(); // => 'C'
     * ```
     */
    uniqueAxis() {
        this.#of(SPACE_FAMILIES, 'Setting.uniqueAxis');
        return call(() => native.setting_unique_axis(this.#family(), this.#ordinal(), this.#number));
    }
    describeOperations() {
        if (this.#isAffine()) {
            return affineDescriptionsOf(call(() => native.setting_describe_affine_operations(this.#family(), this.#ordinal(), this.#number)));
        }
        return descriptionsOf(call(() => native.setting_describe_operations(this.#family(), this.#ordinal(), this.#number)));
    }
    /**
     * The positions of the Hermann–Mauguin symbol of a point group in this setting, each with its
     * symmetry directions and the elements along them.
     *
     * A triclinic class, and in the plane the groups `1` and `2`, have no positions. In the plane the
     * positions are those after the rotation point; a point group of the line has one, the direction
     * `[1]` of the line. In a magnetic point group the entries carry the primes of time reversal,
     * `4'/m`, and a grey group has the entries of its class, without its `1'`; the elements are those
     * of the operations with and without time reversal alike.
     *
     * The positions are those of the axes of the setting: the twofold axes of `321` lie along the
     * second set of hexagonal axes, those of `312` along the third.
     *
     * @throws TypeError for a setting of a group with translations.
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('3m').standardSetting().symbolPositions().map((p) => p.symbol); // => ['m', '1']
     * ```
     */
    symbolPositions() {
        this.#of(POINT_FAMILIES, 'Setting.symbolPositions');
        return positionsOf(call(() => native.setting_symbol_positions(this.#family(), this.#ordinal(), this.#number)));
    }
    /**
     * The polar axes of a point group in this setting: the axes of its rotations whose two senses are
     * not equivalent.
     *
     * They are equivalent to each other, each given in the sense that an operation carries the first
     * one onto. A direction can be polar without being an axis: every direction is that is not among
     * the {@link Setting.nonpolarDirections}, so that the classes `1` and `m` have polar directions
     * but no polar axis. In the plane and on a line no rotation has an axis, and the list is empty. A
     * magnetic point group has the polar axes of its crystal class: the two senses are compared as
     * directions, which time reversal leaves as they are.
     *
     * @throws TypeError for a setting of a group with translations.
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * // The twofold axes of quartz, class 32, are polar, its threefold axis is not.
     * CrystalClass.of('32').standardSetting().polarAxes().map(String); // => ['[100]', '[010]', '[-1-10]']
     * ```
     */
    polarAxes() {
        this.#of(POINT_FAMILIES, 'Setting.polarAxes');
        const data = call(() => native.setting_polar_axes(this.#family(), this.#ordinal(), this.#number));
        return Flat.read(data, (r) => r.list((t) => given(Uvw, t.numbers())));
    }
    /**
     * The nonpolar directions of a point group in this setting: those that an operation carries onto
     * their opposites, as sets with free letters, equivalent sets together.
     *
     * A set is a plane of directions, such as those normal to a twofold axis, or one direction, the
     * normal of a mirror plane or the axis of a rotoinversion that lies in no such plane. Every other
     * direction is polar. Where the group holds the inversion every direction is nonpolar, `[u,v,w]`,
     * and there is no set where every direction is polar. The sets are in the order of the symmetry
     * directions to which they belong. A magnetic point group has the nonpolar directions of its
     * crystal class.
     *
     * @throws TypeError for a setting of a group with translations.
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * // In quartz the directions normal to a twofold axis.
     * const sets = CrystalClass.of('32').standardSetting().nonpolarDirections();
     * sets.map((equivalent) => equivalent.map(String)); // => [['[u,2u,w]', '[2u,u,w]', '[u,-u,w]']]
     * ```
     */
    nonpolarDirections() {
        this.#of(POINT_FAMILIES, 'Setting.nonpolarDirections');
        const data = call(() => native.setting_nonpolar_directions(this.#family(), this.#ordinal(), this.#number));
        return Flat.read(data, (r) => r.list((sets) => sets.list(readDirections)));
    }
    siteSymmetry(x, options) {
        const operation = 'Setting.siteSymmetry';
        if (x instanceof Uvw || x instanceof Hkl) {
            this.#ofPointGroup(operation);
            this.#noOptions(options, operation);
            const type = directionType(x, operation);
            return siteSymmetryOf(type, call(() => native.setting_site_symmetry(this.#family(), this.#ordinal(), this.#number, type, vectorInput('indices', x.indices, 'the indices of the site', operation))));
        }
        const [kind, point] = pointInput(x, operation);
        const { tolerance } = optionsOf(options, operation, ['tolerance']);
        return siteSymmetryOf(kind, call(() => native.setting_site_symmetry_point(this.#family(), this.#ordinal(), this.#number, kind, point, tolerance)));
    }
    orbit(x, options) {
        const operation = 'Setting.orbit';
        if (x instanceof Uvw || x instanceof Hkl) {
            this.#ofPointGroup(operation);
            this.#noOptions(options, operation);
            const type = directionType(x, operation);
            return orbitOf(type, call(() => native.setting_orbit(this.#family(), this.#ordinal(), this.#number, type, vectorInput('indices', x.indices, 'the indices of the site', operation))));
        }
        const [kind, point] = pointInput(x, operation);
        const { tolerance } = optionsOf(options, operation, ['tolerance']);
        return orbitOf(kind, call(() => native.setting_orbit_point(this.#family(), this.#ordinal(), this.#number, kind, point, tolerance)));
    }
    wyckoffPosition(x, options) {
        const operation = 'Setting.wyckoffPosition';
        const [kind, point] = pointInput(x, operation);
        const { tolerance } = optionsOf(options, operation, ['tolerance']);
        return (this.#isMagnetic() ? magneticWyckoffPositionOf : wyckoffPositionOf)(call(() => native.setting_wyckoff_position(this.#family(), this.#ordinal(), this.#number, kind, point, tolerance)));
    }
    wyckoffPositions() {
        return (this.#isMagnetic() ? magneticWyckoffPositionsOf : wyckoffPositionsOf)(call(() => native.setting_wyckoff_positions(this.#family(), this.#ordinal(), this.#number)));
    }
    wyckoffDistances(x, options) {
        const operation = 'Setting.wyckoffDistances';
        this.#of(PLAIN_FAMILIES, operation);
        const [kind, point] = pointInput(x, operation);
        const { latticeBasis, tolerance } = optionsOf(options, operation, ['latticeBasis', 'tolerance']);
        if (latticeBasis !== undefined)
            instance(latticeBasis, LatticeBasis, 'the lattice basis', operation);
        return distancesOf(kind === 'exact', call(() => native.setting_wyckoff_distances(this.#family(), this.#ordinal(), this.#number, kind, point, Input.of(operation, (w) => w.option(latticeBasis?.basis(), (w, b) => w.rows(b, 'the lattice basis', 'numbers'))), tolerance)));
    }
    /**
     * The symmetry elements of the group: the points, lines and planes about which its operations
     * rotate, invert or reflect.
     *
     * In a group with translations each stands once for all its translates by the lattice and the
     * centring, given as the one with its constants in [0, 1) along the lattice;
     * {@link Setting.symmetryElementsIn} gives every one that meets a box. In a point group all pass
     * through the origin. A magnetic point group has the elements of its family group, each with or
     * without time reversal; a grey one has each twice, first without and then with it.
     *
     * Points come before lines and lines before planes, and among those of one dimension the axes and
     * points of higher order first.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * // p4: the fourfold points 0,0 and 1/2,1/2, the twofold points 1/2,0 and 0,1/2.
     * PlaneGroup.of('p4').standardSetting().symmetryElements().map((e) => `${e.n} ${e.location}`); // => ['4 0,0', '4 1/2,1/2', '2 1/2,0', '2 0,1/2']
     * ```
     */
    symmetryElements() {
        return elementsOf(call(() => native.setting_symmetry_elements(this.#family(), this.#ordinal(), this.#number)));
    }
    /**
     * The symmetry elements of a group with translations that meet a box, such as all those of the
     * unit cell from 0,0 to 1,1.
     *
     * The box is given by its corners `lower` and `upper`, exact coordinates in the basis of the
     * setting, no coordinate of `lower` above that of `upper`; its boundary belongs to it. Every
     * translate is an element of its own here. A line that crosses or touches the box is given as a
     * line, not cut off at the boundary. The order is that of {@link Setting.symmetryElements}.
     *
     * @throws TypeError for a setting of a point group or corners that are no arrays of `Rational`s;
     * a `RangeError` for a corner of another dimension; a {@link SymcrysError} of the kind
     * `InvalidInput` where a coordinate of `lower` is above that of `upper`,
     * `SymmetryElementsExceeded` where the box meets more than 10⁶ elements
     * (`tolerances.SYMMETRY_ELEMENT_COUNT`), `Overflow` where a coordinate does not fit.
     * @example
     * ```ts
     * import { PlaneGroup, Rational } from 'symcrys';
     *
     * // p4 in the unit cell: the fourfold points at the corners and the centre, the twofold ones on
     * // the edges.
     * const [zero, one] = [Rational.ZERO, Rational.ONE];
     * const cell = PlaneGroup.of('p4').standardSetting().symmetryElementsIn([zero, zero], [one, one]);
     * [cell.filter((e) => e.n === 4).length, cell.filter((e) => e.n === 2).length]; // => [5, 4]
     * ```
     */
    symmetryElementsIn(lower, upper) {
        const operation = 'Setting.symmetryElementsIn';
        this.#of(AFFINE_FAMILIES, operation);
        return elementsOf(call(() => native.setting_symmetry_elements_in(this.#family(), this.#ordinal(), this.#number, Input.of(operation, (w) => w.rationals(lower, 'lower')), Input.of(operation, (w) => w.rationals(upper, 'upper')))));
    }
    /**
     * The asymmetric unit of a group with translations: a region that holds a point of every orbit,
     * and two points of one orbit only on its boundary.
     *
     * It is given by inequalities in the coordinates of the conventional cell, and by its vertices,
     * edges and unbounded directions: that of `p2mm` as a plane group is a rectangle, 0 ≤ x ≤ 1/2,
     * 0 ≤ y ≤ 1/2, as a frieze group the half-strip 0 ≤ x ≤ 1/2, 0 ≤ y.
     *
     * @throws TypeError for a setting of a point group.
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * // p2mm: 0 ≤ x ≤ 1/2 and 0 ≤ y, as −x ≤ 0, 2x ≤ 1 and −y ≤ 0.
     * FriezeGroup.of('p2mm').standardSetting().asymmetricUnit().inequalities().map((e) => [...e.coefficients, e.bound]); // => [[-1, 0, 0], [2, 0, 1], [0, -1, 0]]
     * ```
     */
    asymmetricUnit() {
        this.#of(AFFINE_FAMILIES, 'Setting.asymmetricUnit');
        return unitOf(call(() => native.setting_asymmetric_unit(this.#family(), this.#ordinal(), this.#number)));
    }
    pointGroup() {
        this.#of(AFFINE_FAMILIES, 'Setting.pointGroup');
        return settingOfData(call(() => native.setting_point_group(this.#family(), this.#ordinal(), this.#number)));
    }
    crystalForms() {
        this.#of(PLAIN_POINT_FAMILIES, 'Setting.crystalForms');
        return formsOf(call(() => native.setting_crystal_forms(this.#family(), this.#ordinal(), this.#number)));
    }
    crystalForm(face) {
        const operation = 'Setting.crystalForm';
        this.#of(PLAIN_POINT_FAMILIES, operation);
        const { indices } = instance(face, Hkl, 'face', operation);
        const given = vectorInput('indices', indices, 'the indices of the face', operation);
        return formOf(call(() => native.setting_crystal_form(this.#family(), this.#ordinal(), this.#number, given)));
    }
    tensorForm(spec) {
        // The components of the examples: ITC Vol. D § 1.1.4.10.6.7, p. 29; Table 1.5.8.1, p. 139.
        const operation = 'Setting.tensorForm';
        this.#of(SPACE_FAMILIES, operation);
        // A specification of the other kind than the group takes is refused by the native module, as
        // that of a Cartesian group (`TakesSpec` of `src/tensors.rs`).
        const [rank, kind, intrinsic, parity] = specArgument(spec, 'the specification', operation);
        return tensorFormOf(call(() => native.setting_tensor_form(this.#family(), this.#ordinal(), this.#number, rank, kind, intrinsic, parity)));
    }
    /**
     * The family group F of the magnetic group, time reversal dropped from its operations, and which
     * of its operations each operation of the magnetic group becomes.
     *
     * @throws TypeError for a setting of a group without time reversal.
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * // 41' maps each operation of 4 and the same one with time reversal onto it.
     * const map = MagneticPointGroup.of("41'").standardSetting().familyGroupMap();
     * [map.setting().toString(), map.correspondence()]; // => ['4', [0, 1, 2, 3, 0, 1, 2, 3]]
     * ```
     */
    familyGroupMap() {
        this.#of(MAGNETIC_FAMILIES, 'Setting.familyGroupMap');
        return familyGroupMapOf(call(() => native.setting_family_group_map(this.#family(), this.#ordinal(), this.#number)));
    }
    /**
     * The subgroup of the operations without time reversal, identified: its group, and the change of
     * basis from the standard setting of that group to the axes of this setting.
     *
     * Of a white or a grey group it is the crystal class, of a black-and-white group a subgroup with
     * half of the operations, on axes that need not be those of one of its settings.
     *
     * Guide: {@link https://manganite.github.io/symcrys/magnetic-point-groups.html#the-family-group-and-the-unitary-subgroup | The family group and the unitary subgroup}.
     *
     * @throws TypeError for a setting of a group without time reversal.
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * // The operations of 4'/mmm' without time reversal are those of mmm.
     * const d = MagneticPointGroup.of("4'/mmm'").standardSetting().unitarySubgroup();
     * [d.key().toString(), d.correspondence().length]; // => ['mmm', 8]
     * ```
     */
    unitarySubgroup() {
        this.#of(MAGNETIC_FAMILIES, 'Setting.unitarySubgroup');
        return identifiedOf(Identified, call(() => native.setting_unitary_subgroup(this.#family(), this.#ordinal(), this.#number)));
    }
    /**
     * The text of the setting: its full symbol, followed after a comma by the axes where the symbol
     * alone names another setting, such as `3 2, rhombohedral axes`.
     *
     * {@link Setting.parse} reads it back as the same setting.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('32').setting(3).toString(); // => '3 2, rhombohedral axes'
     * ```
     */
    toString() {
        return call(() => native.setting_to_string(this.#family(), this.#ordinal(), this.#number));
    }
    /**
     * The JSON form, the text of the setting, which {@link Setting.fromJSON} reads in the family of
     * its key.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * JSON.stringify(CrystalClass.of('m').setting(2)); // => '"1 1 m"'
     * ```
     */
    toJSON() {
        return this.toString();
    }
    /**
     * Whether the two are the same setting: the same group, and the same number.
     *
     * @throws TypeError where `other` is no `Setting`.
     * @example
     * ```ts
     * import { CrystalClass, Setting } from 'symcrys';
     *
     * Setting.parse(CrystalClass, '-4 m 2').equals(CrystalClass.of('-42m').setting(2)); // => true
     * ```
     */
    equals(other) {
        const o = instance(other, Setting, 'other', 'Setting.equals');
        return o.#key === this.#key && o.#number === this.#number;
    }
    /** The family of the key. */
    #family() {
        return this.#keyFamily;
    }
    /** The ordinal of the key, by which the native module reads it. */
    #ordinal() {
        return this.#keyOrdinal;
    }
    /** Whether the key is one of a group with translations. */
    #isAffine() {
        return AFFINE_FAMILIES.includes(this.#family());
    }
    /** Whether the key is one of a magnetic point group. */
    #isMagnetic() {
        return MAGNETIC_FAMILIES.includes(this.#family());
    }
    /** Refuses a call of `operation` that the crate gives the settings of the `families` only. */
    #of(families, operation) {
        const own = this.#family();
        if (!families.includes(own)) {
            throw new TypeError(`${operation}: is asked of the settings of ${GROUPS_OF.get(families) ?? 'other groups'}; ` +
                `this is a setting of the family ${own}`);
        }
    }
    /** Refuses a lattice direction or a face that `operation` is asked of for a setting of a group
     * with translations, whose settings answer it of points. */
    #ofPointGroup(operation) {
        if (this.#isAffine()) {
            throw new TypeError(`${operation}: a lattice direction or a face is asked of the settings of a point group; ` +
                `this is a setting of the family ${this.#family()}: ask its pointGroupMap()`);
        }
    }
    /** Refuses a tolerance of `operation` with a lattice direction or a face, which the crate
     * decides exactly: as with an exact point, only an option given that does not apply. */
    #noOptions(options, operation) {
        if (optionsOf(options, operation, ['tolerance']).tolerance !== undefined) {
            throw new TypeError(`${operation}: a lattice direction or a face is decided exactly: pass a tolerance with a ` +
                'point in floating point only');
        }
    }
}
/** The map onto a family group of a result of the crate: the setting of the group, with its
 * family, and the correspondence. */
function familyGroupMapOf(data) {
    return Flat.read(data, (r) => {
        const setting = readSetting(r);
        return given(FamilyGroupMap, setting, r.numbers());
    });
}
/**
 * The family group F of a magnetic group, time reversal dropped from its operations, and for each
 * operation of the magnetic group the operation of F that it becomes.
 *
 * That of a magnetic point group is its crystal class: `4/mmm` of `4'/mmm'`, `4` of the grey group
 * `41'`. Given by {@link Setting.familyGroupMap}.
 *
 * Guide: {@link https://manganite.github.io/symcrys/magnetic-point-groups.html#the-family-group-and-the-unitary-subgroup | The family group and the unitary subgroup}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#magnetic-groups | Magnetic groups}.
 *
 * @example
 * ```ts
 * import { MagneticPointGroup } from 'symcrys';
 *
 * // 4'/mmm': each operation onto itself in 4/mmm, time reversal dropped.
 * const map = MagneticPointGroup.of("4'/mmm'").standardSetting().familyGroupMap();
 * map.setting().fullSymbol(); // => '4/m 2/m 2/m'
 * ```
 */
export class FamilyGroupMap {
    #setting;
    #correspondence;
    constructor(token, setting, correspondence) {
        if (token !== GIVEN) {
            throw new TypeError('FamilyGroupMap: a map is given by familyGroupMap() of a setting of a magnetic group');
        }
        this.#setting = setting;
        this.#correspondence = correspondence;
        Object.freeze(this);
    }
    /**
     * Reads the JSON form that {@link FamilyGroupMap.toJSON} writes, `{ setting, correspondence }`,
     * where `type` is the family of the family group, such as `CrystalClass`.
     *
     * @throws TypeError where `type` is no class of keys of a family group of a magnetic family or
     * `json` no object of the fields of their types; a `RangeError` for an index of no operation of
     * the setting, a negative index, or a correspondence that does not map onto each operation of the
     * setting; a {@link SymcrysError} of the kind `Overflow` for an index beyond ±(2⁵³ − 1); the
     * errors of {@link Setting.fromJSON}.
     * @example
     * ```ts
     * import { CrystalClass, FamilyGroupMap, MagneticPointGroup } from 'symcrys';
     *
     * const map = MagneticPointGroup.of("m'm'm").standardSetting().familyGroupMap();
     * FamilyGroupMap.fromJSON(CrystalClass, JSON.parse(JSON.stringify(map))).equals(map); // => true
     * ```
     */
    static fromJSON(type, json) {
        const operation = 'FamilyGroupMap.fromJSON';
        return within(operation, () => {
            // The families of the family groups, each asked of the standard setting of the first key of
            // a magnetic family.
            const groups = MAGNETIC_FAMILIES.map((f) => familyOf(keyOf(f, 0).standardSetting().familyGroupMap().setting().key()));
            familyOfType(type, groups, operation);
            const fields = jsonObject(json, 'FamilyGroupMap', '{ setting, correspondence }', operation);
            const setting = jsonText(fields['setting'], 'setting', operation, (s) => Setting.fromJSON(type, s));
            // The operations of the setting, which the overloads of `operations` type per family.
            const order = setting.operations().length;
            const correspondence = jsonIndices(fields['correspondence'], 'correspondence', order, operation);
            // The crate documents no order of the operations of the magnetic group, which is not checked.
            jsonOnto(correspondence, order, `the setting ${String(setting)}`, operation);
            return given(FamilyGroupMap, setting, correspondence);
        });
    }
    /**
     * The setting of the family group on the axes of the magnetic group.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("2'/m").setting(2).familyGroupMap().setting().fullSymbol(); // => '1 1 2/m'
     * ```
     */
    setting() {
        return this.#setting;
    }
    /**
     * For each operation of the magnetic group, in its order, the index of the operation of
     * {@link FamilyGroupMap.setting} that it becomes, counted from 0.
     *
     * In a white or black-and-white group, operation k becomes operation k. A grey group lists the
     * operations without time reversal first and then the same ones with it, so that two of its
     * operations become one.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("-11'").standardSetting().familyGroupMap().correspondence(); // => [0, 1, 0, 1]
     * ```
     */
    correspondence() {
        return this.#correspondence;
    }
    /**
     * The JSON form: the setting as its text and the correspondence, which
     * {@link FamilyGroupMap.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * JSON.stringify(MagneticPointGroup.of("2'").standardSetting().familyGroupMap()); // => '{"setting":"1 2 1","correspondence":[0,1]}'
     * ```
     */
    toJSON() {
        return { setting: this.#setting, correspondence: this.#correspondence };
    }
    /**
     * Whether the two are the same map, field by field.
     *
     * @throws TypeError where `other` is no `FamilyGroupMap`.
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * const grey = MagneticPointGroup.of("21'").standardSetting().familyGroupMap();
     * grey.equals(MagneticPointGroup.of("2'").standardSetting().familyGroupMap()); // => false
     * ```
     */
    equals(other) {
        const o = instance(other, FamilyGroupMap, 'other', 'FamilyGroupMap.equals');
        return o.#setting.equals(this.#setting) && sameNumbers(o.#correspondence, this.#correspondence);
    }
}
