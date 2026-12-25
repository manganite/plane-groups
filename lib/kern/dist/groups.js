// The groups with translations of a caller (`crates/MAPPING.md`, "Groups of a caller and their
// identification", rule Q, decision 16): `AffineGroup`, closed modulo the lattice once when it is
// made, and `PointGroupMap`, the map of a group onto its point group, which hold the crate's value
// in the WebAssembly module, released by the garbage collector, and write the data they were made
// from as their JSON form; and the group identified, `AffineIdentified`, a result that holds the
// data the crate gave.
//
// The examples show printed values: of p2mg ITA 2016, p. 182, of p4mm p. 186.
import * as native from '../pkg/symcrys_wasm.js';
import { jsonFilled, jsonParts, options as optionsOf } from './arguments.js';
import { changeOfFamily, correspondenceOf, keyAndSetting } from './cartesian.js';
import { CoordinateChange } from './change.js';
import { affineDescriptionsOf } from './descriptions.js';
import { call, within } from './errors.js';
import { Flat } from './flat.js';
import { AFFINE_FAMILIES, familyOf, familyOfType } from './keys.js';
import { SymOp, operationsArgument, operationsInput, operationsOf } from './operations.js';
import { Identified, directionType, identifiedOf, orbitOf, siteSymmetryOf } from './sites.js';
import { GIVEN, given, instance, jsonObject, optional, sameNumbers, sameOptional } from './values.js';
import { pointInput, vectorInput } from './vectors.js';
/**
 * A group with translations made from a list of its operations, such as the operations of a
 * pattern, in a basis of its lattice.
 *
 * The lattice is that of the basis: two operations whose translation parts differ by integers are
 * the same element. A centring is given by its translations, `x+1/2,y+1/2`. The translation parts
 * are fractions; those in floating point are read by {@link SymOp.read}. Questions on lattice
 * directions and faces are asked of its point group ({@link AffineGroup.pointGroupMap}). Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/own-groups.html#a-list-of-operations-and-its-lattice | A list of operations and its lattice}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#groups-given-by-their-operations | Groups given by their operations}.
 *
 * @example
 * ```ts
 * import { AffineGroup, Rational, SymOp } from 'symcrys';
 *
 * // A glide reflection x+1/2,-y generates pg, two operations modulo ℤ².
 * const group = new AffineGroup([new SymOp([[1, 0], [0, -1]], [new Rational(1, 2), Rational.ZERO])]);
 * group.reducedOperations().map(String); // => ['x,y', 'x+1/2,-y']
 * group.spaceGroup().key().toString(); // => 'pg'
 * ```
 */
export class AffineGroup {
    #held;
    constructor(...args) {
        this.#held =
            args[0] === GIVEN
                ? args[1]
                : call(() => native.affine_group_new(operationsArgument(args[0], 'the operations', 'AffineGroup')));
        Object.freeze(this);
    }
    /**
     * Reads the JSON form that {@link AffineGroup.toJSON} writes, `{ operations }`, and makes the
     * group again from its operations.
     *
     * @throws TypeError where `json` is no object of the operations; the errors of
     * {@link SymOp.fromJSON} and of the constructor.
     * @example
     * ```ts
     * import { AffineGroup, PlaneGroup } from 'symcrys';
     *
     * const group = new AffineGroup(PlaneGroup.of('p2mg').standardSetting().generators());
     * AffineGroup.fromJSON(JSON.parse(JSON.stringify(group))).equals(group); // => true
     * ```
     */
    static fromJSON(json) {
        const operation = 'AffineGroup.fromJSON';
        return within(operation, () => {
            const fields = jsonObject(json, 'AffineGroup', '{ operations }', operation);
            return groupOfField(fields, 'operations', operation);
        });
    }
    /**
     * The operations from which the group was made, as they were given.
     *
     * @example
     * ```ts
     * import { AffineGroup, Rational, SymOp } from 'symcrys';
     *
     * new AffineGroup([new SymOp([[-1]], [new Rational(1, 2)])]).operations().map(String); // => ['-x+1/2']
     * ```
     */
    operations() {
        return operationsOf(call(() => this.#held.operations()));
    }
    /**
     * The elements of the group, each once, with the components of its translation part in [0, 1).
     *
     * They stand in the order of the list from which the group was made where that is the whole
     * group, and otherwise as the constructor states. The indices of a site symmetry or an orbit of a
     * point refer to them.
     *
     * @example
     * ```ts
     * import { AffineGroup, Rational, SymOp } from 'symcrys';
     *
     * new AffineGroup([new SymOp([[-1]], [new Rational(3, 2)])]).reducedOperations().map(String); // => ['x', '-x+1/2']
     * ```
     */
    reducedOperations() {
        return operationsOf(call(() => this.#held.reduced_operations()));
    }
    /**
     * Whether the list from which the group was made holds every element of the group once, so that
     * the elements keep its order.
     *
     * @example
     * ```ts
     * import { AffineGroup, Rational, SymOp } from 'symcrys';
     *
     * new AffineGroup([new SymOp([[-1]], [Rational.ZERO])]).isComplete(); // => false
     * ```
     */
    isComplete() {
        return this.#held.is_complete();
    }
    /**
     * What each operation of the group is, in the order of {@link AffineGroup.reducedOperations},
     * each described by itself as {@link SymOp.describe} describes it.
     *
     * @example
     * ```ts
     * import { AffineGroup, PlaneGroup } from 'symcrys';
     *
     * // p2mg: the mirror line 1/4,y and the glide line x,0.
     * const group = new AffineGroup(PlaneGroup.of('p2mg').standardSetting().operations());
     * group.describeOperations().map((d) => [d.kind, String(d.location)]); // => [['Identity', 'undefined'], ['Rotation', '0,0'], ['Reflection', '1/4,y'], ['GlideReflection', 'x,0']]
     * ```
     */
    describeOperations() {
        return affineDescriptionsOf(call(() => this.#held.describe_operations()));
    }
    /**
     * The point group of the group, that of the linear parts of its operations, with the change of
     * basis from its standard setting.
     *
     * It is found in every basis of the lattice. The operations are those of the
     * {@link AffineGroup.pointGroupMap}.
     *
     * @throws a {@link SymcrysError} of the kind `Overflow` where an entry of the change does not
     * fit.
     * @example
     * ```ts
     * import { AffineGroup, Rational, SymOp } from 'symcrys';
     *
     * // The threefold rotation of the plane in the hexagonal basis: 3.
     * new AffineGroup([new SymOp([[0, -1], [1, -1]], [Rational.ZERO, Rational.ZERO])]).pointGroup().key().toString(); // => '3'
     * ```
     */
    pointGroup() {
        return identifiedOf(Identified, call(() => this.#held.point_group()));
    }
    /**
     * The plane group of the operations, on a line the line group, with the change of coordinates
     * from its standard setting.
     *
     * The origin can lie anywhere. The basis must be that of a conventional cell, or follow from one
     * by a matrix P of determinant 1 with the entries −1, 0 and 1. A group with its axes a and b
     * exchanged is found, but not a centred group in a primitive basis: `y,x` alone, a reflection of
     * `cm`, is refused.
     *
     * Where several changes (P, p) lead from the standard setting to the operations, the identity is
     * preferred as P, then the first matrix in the order of the entries, row by row and −1 before 0
     * before 1; of the origins p it is the one with the least coordinates in [0, 1).
     *
     * @throws a `RangeError` for a group of space: the package has no space groups; a
     * {@link SymcrysError} of the kind `NotConventional` for operations that no such change reaches,
     * `Overflow` where an entry of the change does not fit.
     * @example
     * ```ts
     * import { AffineGroup, CoordinateChange, PlaneGroup, Rational } from 'symcrys';
     *
     * // p2mg with its origin moved to 3/4,0, on a mirror line; the translation (1/2, 0) maps p2mg
     * // onto itself, so that the least origin is 1/4,0.
     * const change = new CoordinateChange([[Rational.ONE, Rational.ZERO], [Rational.ZERO, Rational.ONE]], [new Rational(3, 4), Rational.ZERO]);
     * const ops = PlaneGroup.of('p2mg').standardSetting().operations().map((op) => op.transformed(change));
     * const found = new AffineGroup(ops).spaceGroup();
     * [found.key().toString(), found.setting()]; // => ['p2mg', undefined]
     * found.changeFromStandard().originShift().map(String); // => ['1/4', '0']
     * ```
     */
    spaceGroup() {
        return identifiedOf(AffineIdentified, call(() => this.#held.space_group()));
    }
    siteSymmetry(x, options) {
        const operation = 'AffineGroup.siteSymmetry';
        const [kind, point] = pointInput(x, operation);
        const { tolerance } = optionsOf(options, operation, ['tolerance']);
        return siteSymmetryOf(kind, call(() => this.#held.site_symmetry(kind, point, tolerance)));
    }
    orbit(x, options) {
        const operation = 'AffineGroup.orbit';
        const [kind, point] = pointInput(x, operation);
        const { tolerance } = optionsOf(options, operation, ['tolerance']);
        return orbitOf(kind, call(() => this.#held.orbit(kind, point, tolerance)));
    }
    /**
     * The point group and the map of the elements onto it, (W, w) ↦ W; the site symmetry and the
     * orbit of a lattice direction or a face are asked of it.
     *
     * @example
     * ```ts
     * import { AffineGroup, PlaneGroup } from 'symcrys';
     *
     * // c2mm: four linear parts, each the part of two elements modulo ℤ².
     * const map = new AffineGroup(PlaneGroup.of('c2mm').standardSetting().operations()).pointGroupMap();
     * map.correspondence(); // => [0, 1, 2, 3, 0, 1, 2, 3]
     * ```
     */
    pointGroupMap() {
        return given(PointGroupMap, this.#held.point_group_map(), () => this.reducedOperations());
    }
    /**
     * The JSON form, the operations from which the group was made, which {@link AffineGroup.fromJSON}
     * reads.
     *
     * @example
     * ```ts
     * import { AffineGroup, Rational, SymOp } from 'symcrys';
     *
     * JSON.stringify(new AffineGroup([new SymOp([[-1]], [Rational.ZERO])])); // => '{"operations":[{"linear":[[-1]],"translation":[{"numerator":0,"denominator":1}]}]}'
     * ```
     */
    toJSON() {
        return { operations: this.operations() };
    }
    /**
     * Whether the two were made from the same list of operations; the same group made from another
     * list is not equal.
     *
     * @throws TypeError where `other` is no `AffineGroup`.
     * @example
     * ```ts
     * import { AffineGroup, Rational, SymOp } from 'symcrys';
     *
     * const op = new SymOp([[-1]], [Rational.ZERO]);
     * new AffineGroup([op]).equals(new AffineGroup([op])); // => true
     * new AffineGroup([op]).equals(new AffineGroup([SymOp.identity(1, { affine: true }), op])); // => false
     * ```
     */
    equals(other) {
        const o = instance(other, AffineGroup, 'other', 'AffineGroup.equals');
        return this.#held.equals(o.#held);
    }
}
/** The group of the operations that the field `name` of a JSON form lists, which `operation`
 * reads: their list holds the identity at least. */
function groupOfField(fields, name, operation) {
    const listed = jsonFilled(jsonParts(fields[name], name, operation, SymOp.fromJSON), name, operation);
    const operations = operationsInput(listed, name, operation);
    return given(AffineGroup, call(() => native.affine_group_new(operations, name)));
}
/** The map the native module holds (`HeldPointGroupMap`), the result of a call of the crate,
 * with the operations of the group whose map it is; taken as `unknown`, so that the declarations
 * name no type of the native module. */
export function pointGroupMapOf(held, group) {
    return given(PointGroupMap, held, group);
}
/**
 * The point group of a group with translations, with the map of the operations onto it, (W, w) ↦ W.
 *
 * Each operation of the group has an operation of the point group as its linear part. The
 * operations with the same linear part differ by a translation, in a centred cell by the centring
 * translations; they are a coset of the translations. The point group answers the questions on
 * lattice directions and faces, which depend on the linear parts alone. Given by
 * {@link Setting.pointGroupMap} and {@link AffineGroup.pointGroupMap}. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/groups-with-translations.html#the-point-group-as-a-map | The point group as a map}.
 *
 * @example
 * ```ts
 * import { PlaneGroup, Uvw } from 'symcrys';
 *
 * // c2mm: the direction [01] lies on the mirror line x = 0, the operation -x,y.
 * const map = PlaneGroup.of('c2mm').standardSetting().pointGroupMap();
 * map.siteSymmetry(new Uvw(0, 1)).operations; // => [0, 2]
 * ```
 */
export class PointGroupMap {
    #held;
    #group;
    constructor(token, held, group) {
        if (token !== GIVEN) {
            throw new TypeError('PointGroupMap: the map is given by pointGroupMap() of a setting of a group with translations or of an AffineGroup');
        }
        this.#held = held;
        this.#group = group;
        Object.freeze(this);
    }
    /**
     * Reads the JSON form that {@link PointGroupMap.toJSON} writes, `{ group }`, and makes the map
     * again from the operations of the group.
     *
     * @throws TypeError where `json` is no object of the operations of the group; the errors of
     * {@link SymOp.fromJSON} and of the constructor of {@link AffineGroup}.
     * @example
     * ```ts
     * import { PlaneGroup, PointGroupMap } from 'symcrys';
     *
     * const map = PlaneGroup.of('p4gm').standardSetting().pointGroupMap();
     * PointGroupMap.fromJSON(JSON.parse(JSON.stringify(map))).equals(map); // => true
     * ```
     */
    static fromJSON(json) {
        const operation = 'PointGroupMap.fromJSON';
        return within(operation, () => {
            const fields = jsonObject(json, 'PointGroupMap', '{ group }', operation);
            return groupOfField(fields, 'group', operation).pointGroupMap();
        });
    }
    siteSymmetry(direction) {
        const operation = 'PointGroupMap.siteSymmetry';
        const type = directionType(direction, operation);
        const indices = vectorInput('indices', direction.indices, 'the indices of the direction', operation);
        return siteSymmetryOf(type, call(() => this.#held.site_symmetry(type, indices)));
    }
    orbit(direction) {
        const operation = 'PointGroupMap.orbit';
        const type = directionType(direction, operation);
        const indices = vectorInput('indices', direction.indices, 'the indices of the direction', operation);
        return orbitOf(type, call(() => this.#held.orbit(type, indices)));
    }
    /**
     * The operations of the point group, in the basis of the group.
     *
     * They stand in the order in which the operations of the group first have them as linear parts;
     * for a setting that is the order of the operations of its point group.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p2mg').standardSetting().pointGroupMap().operations().map(String); // => ['x,y', '-x,-y', '-x,y', 'x,-y']
     * ```
     */
    operations() {
        return operationsOf(call(() => this.#held.operations()));
    }
    /**
     * For each operation of the group, in its order, the index of its linear part in
     * {@link PointGroupMap.operations}, counted from 0.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('cm').standardSetting().pointGroupMap().correspondence(); // => [0, 1, 0, 1]
     * ```
     */
    correspondence() {
        return Flat.read(call(() => this.#held.correspondence()), (r) => r.numbers());
    }
    /**
     * The operations of the group whose linear part is the operation `index` of the point group, by
     * their indices, counted from 0 and ascending; an empty list for an index beyond the point group.
     *
     * They are one coset of the translations: one operation in a primitive cell, two in the centred
     * cell `c`.
     *
     * @throws TypeError where `index` is no integer; a `RangeError` for a negative one; a
     * {@link SymcrysError} of the kind `Overflow` beyond 2⁵³ − 1.
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('c2mm').standardSetting().pointGroupMap().coset(2); // => [2, 6]
     * ```
     */
    coset(index) {
        return Flat.read(call(() => this.#held.coset(index)), (r) => r.numbers());
    }
    /**
     * The JSON form, the operations of the group, which {@link PointGroupMap.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * JSON.stringify(LineGroup.of('p1').standardSetting().pointGroupMap()); // => '{"group":[{"linear":[[1]],"translation":[{"numerator":0,"denominator":1}]}]}'
     * ```
     */
    toJSON() {
        return { group: this.#group() };
    }
    /**
     * Whether the two have the same operations of the point group and the same correspondence; maps
     * of different dimensions never have.
     *
     * @throws TypeError where `other` is no `PointGroupMap`.
     * @example
     * ```ts
     * import { AffineGroup, PlaneGroup } from 'symcrys';
     *
     * const setting = PlaneGroup.of('p6mm').standardSetting();
     * setting.pointGroupMap().equals(new AffineGroup(setting.operations()).pointGroupMap()); // => true
     * ```
     */
    equals(other) {
        const o = instance(other, PointGroupMap, 'other', 'PointGroupMap.equals');
        return this.#held.equals(o.#held);
    }
}
/**
 * The plane group or the line group of a list of operations, with the change of coordinates that
 * carries its standard setting onto them.
 *
 * Given by {@link AffineGroup.spaceGroup}. `K` is the class of the group. Immutable.
 *
 * Guide: {@link https://manganite.github.io/symcrys/own-groups.html#the-plane-group-of-a-list | The plane group of a list}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#groups-given-by-their-operations | Groups given by their operations}.
 *
 * @example
 * ```ts
 * import { AffineGroup, PlaneGroup } from 'symcrys';
 *
 * const found = new AffineGroup(PlaneGroup.of('p4gm').standardSetting().operations()).spaceGroup();
 * [found.key().toString(), found.setting()?.isStandard()]; // => ['p4gm', true]
 * ```
 */
export class AffineIdentified {
    #key;
    #setting;
    #changeFromStandard;
    #correspondence;
    constructor(token, key, setting, change, correspondence) {
        if (token !== GIVEN) {
            throw new TypeError('AffineIdentified: a group is identified by symcrys, as spaceGroup() of an AffineGroup');
        }
        this.#key = key;
        this.#setting = setting;
        this.#changeFromStandard = change;
        this.#correspondence = correspondence;
        Object.freeze(this);
    }
    /**
     * Reads the JSON form that {@link AffineIdentified.toJSON} writes,
     * `{ key, setting?, changeFromStandard, correspondence }`; `type` is the class of the group,
     * `PlaneGroup` or `LineGroup`.
     *
     * @throws TypeError where `type` is no class of groups with translations or `json` no object of
     * the fields of their types; a `RangeError` for a change of another dimension than the group, a
     * setting of another group, or a correspondence that does not name each operation of the standard
     * setting once; a {@link SymcrysError} of the kind `Overflow` for an index beyond ±(2⁵³ − 1); the
     * errors of the `fromJSON` of the group, {@link Setting.fromJSON} and
     * {@link CoordinateChange.fromJSON}.
     * @example
     * ```ts
     * import { AffineGroup, AffineIdentified, LineGroup } from 'symcrys';
     *
     * const found = new AffineGroup(LineGroup.of('pm').standardSetting().operations()).spaceGroup();
     * AffineIdentified.fromJSON(LineGroup, JSON.parse(JSON.stringify(found))).equals(found); // => true
     * ```
     */
    static fromJSON(type, json) {
        const operation = 'AffineIdentified.fromJSON';
        return within(operation, () => {
            const family = familyOfType(type, AFFINE_FAMILIES, operation);
            const fields = jsonObject(json, 'AffineIdentified', '{ key, setting?, changeFromStandard, correspondence }', operation);
            const { key, setting } = keyAndSetting(type, family, fields, operation);
            const change = changeOfFamily(fields['changeFromStandard'], family, operation);
            const correspondence = correspondenceOf(fields['correspondence'], key, operation);
            return given(AffineIdentified, key, setting, change, correspondence);
        });
    }
    /**
     * The plane group or the line group.
     *
     * @example
     * ```ts
     * import { AffineGroup, LineGroup } from 'symcrys';
     *
     * new AffineGroup(LineGroup.of('pm').standardSetting().operations()).spaceGroup().key().toString(); // => 'pm'
     * ```
     */
    key() {
        return this.#key;
    }
    /**
     * The setting whose operations the group has, translations modulo the lattice; `undefined` where
     * the group has another origin or other axes.
     *
     * @example
     * ```ts
     * import { AffineGroup, PlaneGroup } from 'symcrys';
     *
     * new AffineGroup(PlaneGroup.of('p31m').standardSetting().operations()).spaceGroup().setting()?.toString(); // => 'p 3 1 m'
     * ```
     */
    setting() {
        return this.#setting;
    }
    /**
     * The change of coordinates (P, p) that carries the operations of the standard setting onto those
     * of the group, modulo the lattice ({@link SymOp.transformed}).
     *
     * The change is not unique: another one that maps the group onto itself can be put before it. How
     * the one given is chosen is stated at {@link AffineGroup.spaceGroup}.
     *
     * @example
     * ```ts
     * import { AffineGroup, PlaneGroup } from 'symcrys';
     *
     * new AffineGroup(PlaneGroup.of('p2').standardSetting().operations()).spaceGroup().changeFromStandard().originShift().map(String); // => ['0', '0']
     * ```
     */
    changeFromStandard() {
        return this.#changeFromStandard;
    }
    /**
     * For each element of the group, in the order of {@link AffineGroup.reducedOperations}, the index
     * of the operation of the standard setting that the change carries onto it, counted from 0.
     *
     * @example
     * ```ts
     * import { AffineGroup, PlaneGroup } from 'symcrys';
     *
     * new AffineGroup(PlaneGroup.of('pm').standardSetting().operations()).spaceGroup().correspondence(); // => [0, 1]
     * ```
     */
    correspondence() {
        return this.#correspondence;
    }
    /**
     * The JSON form, which {@link AffineIdentified.fromJSON} reads with the class of the group.
     *
     * @example
     * ```ts
     * import { AffineGroup, LineGroup } from 'symcrys';
     *
     * JSON.stringify(new AffineGroup(LineGroup.of('p1').standardSetting().operations()).spaceGroup()); // => '{"key":"p1","setting":"p 1","changeFromStandard":{"linear":[[{"numerator":1,"denominator":1}]],"shift":[{"numerator":0,"denominator":1}]},"correspondence":[0]}'
     * ```
     */
    toJSON() {
        return {
            key: this.#key,
            ...optional('setting', this.#setting),
            changeFromStandard: this.#changeFromStandard,
            correspondence: this.#correspondence,
        };
    }
    /**
     * Whether the two are the same identification: the same group with the same change and
     * correspondence.
     *
     * @throws TypeError where `other` is no `AffineIdentified`.
     * @example
     * ```ts
     * import { AffineGroup, PlaneGroup } from 'symcrys';
     *
     * const a = new AffineGroup(PlaneGroup.of('p2').standardSetting().operations()).spaceGroup();
     * const b = new AffineGroup(PlaneGroup.of('p4').standardSetting().operations()).spaceGroup();
     * [a.equals(a), a.equals(b)]; // => [true, false]
     * ```
     */
    equals(other) {
        const o = instance(other, AffineIdentified, 'other', 'AffineIdentified.equals');
        return (familyOf(o.#key) === familyOf(this.#key) &&
            o.#key === this.#key &&
            sameOptional(this.#setting, o.#setting, (a, b) => a.equals(b)) &&
            this.#changeFromStandard.equals(o.#changeFromStandard) &&
            sameNumbers(this.#correspondence, o.#correspondence));
    }
}
