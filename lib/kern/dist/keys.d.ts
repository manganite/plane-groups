import type { AxialSystem, LatticeSystem, PlaneBravaisLattice, PlaneLatticeSystem, UniqueAxis } from './cells.js';
import type { Rational } from './rational.js';
import type { MagneticTensorProperty } from './tensors.js';
import type { Setting } from './setting.js';
import type { CrystalSystem, PlaneCrystalSystem, TensorProperty } from './vocabulary.js';
/**
 * The symbol of a crystal class, such as `'4/mmm'`: what {@link CrystalClass.symbol} gives.
 *
 * @example
 * ```ts
 * import { CrystalClass } from 'symcrys';
 * import type { CrystalClassSymbol } from 'symcrys';
 *
 * const symbol: CrystalClassSymbol = CrystalClass.of('4/m 2/m 2/m').toString();
 * symbol; // => '4/mmm'
 * ```
 */
export type CrystalClassSymbol = '1' | '-1' | '2' | 'm' | '2/m' | '222' | 'mm2' | 'mmm' | '4' | '-4' | '4/m' | '422' | '4mm' | '-42m' | '4/mmm' | '3' | '-3' | '32' | '3m' | '-3m' | '6' | '-6' | '6/m' | '622' | '6mm' | '-6m2' | '6/mmm' | '23' | 'm-3' | '432' | '-43m' | 'm-3m';
/**
 * The symbol of a plane point group, such as `'2mm'`: what {@link PlanePointGroup.symbol} gives.
 *
 * @example
 * ```ts
 * import { PlanePointGroup } from 'symcrys';
 * import type { PlanePointGroupSymbol } from 'symcrys';
 *
 * const symbol: PlanePointGroupSymbol = PlanePointGroup.of('3m1').toString();
 * symbol; // => '3m'
 * ```
 */
export type PlanePointGroupSymbol = '1' | '2' | 'm' | '2mm' | '4' | '4mm' | '3' | '3m' | '6' | '6mm';
/**
 * The symbol of a point group of the line, `'1'` or `'m'`.
 *
 * @example
 * ```ts
 * import { LinePointGroup } from 'symcrys';
 * import type { LinePointGroupSymbol } from 'symcrys';
 *
 * const symbol: LinePointGroupSymbol = LinePointGroup.of('m').toString();
 * symbol; // => 'm'
 * ```
 */
export type LinePointGroupSymbol = '1' | 'm';
/**
 * The symbol of a plane group, such as `'p2mg'`: what {@link PlaneGroup.symbol} gives.
 *
 * @example
 * ```ts
 * import { PlaneGroup } from 'symcrys';
 * import type { PlaneGroupSymbol } from 'symcrys';
 *
 * const symbol: PlaneGroupSymbol = PlaneGroup.of('p 2 m g').toString();
 * symbol; // => 'p2mg'
 * ```
 */
export type PlaneGroupSymbol = 'p1' | 'p2' | 'pm' | 'pg' | 'cm' | 'p2mm' | 'p2mg' | 'p2gg' | 'c2mm' | 'p4' | 'p4mm' | 'p4gm' | 'p3' | 'p3m1' | 'p31m' | 'p6' | 'p6mm';
/**
 * The symbol of a frieze group, such as `'p2mg'`: what {@link FriezeGroup.symbol} gives.
 *
 * @example
 * ```ts
 * import { FriezeGroup } from 'symcrys';
 * import type { FriezeGroupSymbol } from 'symcrys';
 *
 * const symbol: FriezeGroupSymbol = FriezeGroup.of('p 1 1 m').toString();
 * symbol; // => 'p11m'
 * ```
 */
export type FriezeGroupSymbol = 'p1' | 'p211' | 'p1m1' | 'p11m' | 'p11g' | 'p2mm' | 'p2mg';
/**
 * The symbol of a line group, `'p1'` or `'pm'`.
 *
 * @example
 * ```ts
 * import { LineGroup } from 'symcrys';
 * import type { LineGroupSymbol } from 'symcrys';
 *
 * const symbol: LineGroupSymbol = LineGroup.of('pm').toString();
 * symbol; // => 'pm'
 * ```
 */
export type LineGroupSymbol = 'p1' | 'pm';
/** The families of the keys, by the names of their classes, as the native module reads them
 * ({@link FAMILIES}). */
export type Family = keyof typeof FAMILIES;
/** The argument `name` of `operation` that is to be a key of the class `type`: a `TypeError` for a
 * value that is no instance of the class, and for an instance that is none of its singletons,
 * which a caller makes only by forging one (`Object.create(CrystalClass.prototype)`), a value of
 * the wrong type as well. */
export declare function keyArgument<K>(value: unknown, type: Function & {
    readonly prototype: K;
}, name: string, operation: string): K;
/**
 * One of the 32 crystal classes, the crystallographic point groups of space.
 *
 * It names the class, not its orientation: `-6m2` and `-62m` are one class. Operations, positions,
 * crystal forms and tensors are asked of one of its settings ({@link CrystalClass.standardSetting},
 * {@link CrystalClass.settings}). Made by {@link CrystalClass.of} from its symbol; there is one
 * object for each class, so that `===` compares.
 *
 * Guide: {@link https://manganite.github.io/symcrys/families.html#keys | Keys}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#groups-and-symbols | Groups and symbols}.
 *
 * @example
 * ```ts
 * import { CrystalClass } from 'symcrys';
 *
 * const m3m = CrystalClass.of('m-3m');
 * m3m === CrystalClass.of('4/m -3 2/m'); // => true
 * m3m.order(); // => 48
 * String(m3m); // => 'm-3m'
 * ```
 */
export declare class CrystalClass {
    #private;
    private constructor();
    /**
     * The 32 crystal classes, from triclinic to cubic.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.ALL.length; // => 32
     * CrystalClass.ALL.slice(0, 5).map(String); // => ['1', '-1', '2', 'm', '2/m']
     * ```
     */
    static readonly ALL: readonly CrystalClass[];
    /**
     * The crystal class of a symbol: its Hermann–Mauguin symbol, short or full and in any setting
     * (`-62m` is `-6m2`), a spelling such as `m3m` for `m-3m`, or its Schoenflies symbol, such as
     * `D4h`; `S6` and `C3i` are both `-3`.
     *
     * An overbar is read also over its digit (`3̅`) or in LaTeX, white space anywhere; letters in
     * their own case. `6̅` alone is refused, since in Shubnikov's notation it is the class `-3`:
     * write `-6` or `-3`. A symbol with a prime or `1'` is one of a {@link MagneticPointGroup}.
     *
     * @throws TypeError where `symbol` is no string; a {@link SymcrysError} of the kind `Parse` for
     * a text that names no crystal class.
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('-6 2 m').toString(); // => '-6m2'
     * CrystalClass.of('D4h').toString(); // => '4/mmm'
     * ```
     */
    static of(symbol: string): CrystalClass;
    /**
     * Compares two classes in the order of {@link CrystalClass.ALL}: -1, 0 or 1.
     *
     * @throws TypeError where `a` or `b` is no `CrystalClass`.
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.compare(CrystalClass.of('m-3m'), CrystalClass.of('1')); // => 1
     * ```
     */
    static compare(a: CrystalClass, b: CrystalClass): -1 | 0 | 1;
    /**
     * Reads the JSON form, the symbol, as {@link CrystalClass.of} reads it.
     *
     * @throws TypeError where `json` is no string; a {@link SymcrysError} of the kind `Parse` for a
     * text that names no crystal class.
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.fromJSON(JSON.parse('"-42m"')) === CrystalClass.of('-42m'); // => true
     * ```
     */
    static fromJSON(json: unknown): CrystalClass;
    /**
     * The JSON form, the symbol, which {@link CrystalClass.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * JSON.stringify([CrystalClass.of('mmm')]); // => '["mmm"]'
     * ```
     */
    toJSON(): CrystalClassSymbol;
    /**
     * The symbol, as {@link CrystalClass.symbol} gives it.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('2/m 2/m 2/m').toString(); // => 'mmm'
     * ```
     */
    toString(): CrystalClassSymbol;
    /**
     * The short Hermann–Mauguin symbol, without a `1` that only fixes the orientation: `-3m`, not
     * `-3m1`.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('-3 2/m 1').symbol(); // => '-3m'
     * ```
     */
    symbol(): CrystalClassSymbol;
    /**
     * Whether the two are the same class, as `===` tells.
     *
     * @throws TypeError where `other` is no `CrystalClass`.
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('mm2').equals(CrystalClass.of('2mm')); // => true
     * ```
     */
    equals(other: CrystalClass): boolean;
    /**
     * The position of the class in {@link CrystalClass.ALL}, counted from 0.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('-1').ordinal(); // => 1
     * ```
     */
    ordinal(): number;
    /**
     * The Schoenflies symbol, such as `D2d`, its subscripts written on the line; the same in every
     * setting. That of `-3` is `C3i`, which is also written `S6`.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('-42m').schoenfliesSymbol(); // => 'D2d'
     * ```
     */
    schoenfliesSymbol(): string;
    /**
     * The Shubnikov symbol, such as `m·2:m` for `mmm`; the same in every setting.
     *
     * An overbar marks a rotoreflection, not a rotoinversion as in a Hermann–Mauguin symbol: `6̅` is
     * the class `-3`. It is the combining character U+0305 after its digit.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('mmm').shubnikovSymbol(); // => 'm·2:m'
     * ```
     */
    shubnikovSymbol(): string;
    /**
     * Whether a crystal of the class can have the property, such as piezoelectricity: whether its
     * symmetry leaves a component of the tensor of the property different from zero. It is the same
     * in every setting.
     *
     * @throws TypeError where `property` is no `TensorProperty`.
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('4mm').allowsProperty('Pyroelectric'); // => true
     * CrystalClass.of('432').allowsProperty('Piezoelectric'); // => false
     * ```
     */
    allowsProperty(property: TensorProperty): boolean;
    /**
     * The tensor properties that a crystal of the class can have, in the order of
     * {@link TensorProperty.ALL}.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('6mm').allowedProperties(); // => ['Pyroelectric', 'Piezoelectric']
     * ```
     */
    allowedProperties(): readonly TensorProperty[];
    /**
     * The settings of the class, the standard setting first, in the order of their numbers.
     *
     * A monoclinic class has one for each unique axis, b, c and a; `mm2` one for each direction of
     * the twofold axis, c, a and b; `-42m` and `-6m2` a second orientation, `-4m2` and `-62m`. A
     * trigonal class has one on rhombohedral axes, the last, after those on hexagonal axes: two for
     * `32`, `3m` and `-3m` (`321`, `312`), one for `3` and `-3`. Every other class has one.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('32').settings().map(String); // => ['3 2 1', '3 1 2', '3 2, rhombohedral axes']
     * ```
     */
    settings(): readonly Setting<CrystalClass>[];
    /**
     * The standard setting, setting 1: with unique axis b for a monoclinic class, on hexagonal axes
     * for a trigonal one.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('2/m').standardSetting().fullSymbol(); // => '1 2/m 1'
     * ```
     */
    standardSetting(): Setting<CrystalClass>;
    /**
     * The setting with a given number; the standard setting has number 1.
     *
     * @throws TypeError where `number` is no integer; a {@link SymcrysError} of the kind
     * `UnknownSetting` for a number that no setting of the group has, but a `RangeError` for a
     * negative one or one above 2³² − 1, and the kind `Overflow` for one beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('-3m').setting(3).toString(); // => '-3 2/m'
     * ```
     */
    setting(number: number): Setting<CrystalClass>;
    /**
     * The setting that meets the given criteria, each optional: a symbol, the axes of a trigonal or
     * hexagonal class, the unique axis of a monoclinic one.
     *
     * Where several settings meet them, it is the standard setting, as it is without criteria. The
     * symbol is that of the class or of one of its settings, short or full, without the axes that the
     * text of a setting may add (`3 2, rhombohedral axes`): give those as `axes`. The whole text is
     * read by {@link Setting.parse}.
     *
     * @throws TypeError where the query is no object of the options `symbol`, `axes` and `uniqueAxis`
     * or an option is of another type; a {@link SymcrysError} of the kind `InvalidInput` for a
     * criterion that does not apply to the class, such as axes of a cubic one, or that none of its
     * settings meets, `Parse` for a symbol of none of its settings, or of none that meets the other
     * criteria.
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * const m = CrystalClass.of('m');
     * m.settingWith({ uniqueAxis: 'C' }).fullSymbol(); // => '1 1 m'
     * CrystalClass.of('-3m').settingWith({ axes: 'Rhombohedral' }).axes(); // => 'Rhombohedral'
     * ```
     */
    settingWith(query?: {
        readonly symbol?: string | undefined;
        readonly axes?: AxialSystem | undefined;
        readonly uniqueAxis?: UniqueAxis | undefined;
    }): Setting<CrystalClass>;
    /**
     * The number of operations of the class.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('-43m').order(); // => 24
     * ```
     */
    order(): number;
    /**
     * The crystal system: cubic with more than one threefold axis, hexagonal with a sixfold one,
     * trigonal with one threefold axis, tetragonal with a fourfold one, orthorhombic with three
     * twofold axes, monoclinic with one, triclinic otherwise.
     *
     * An axis of rotoinversion counts as one of rotation, and the normal of a mirror plane as a
     * twofold axis.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('-3m').crystalSystem(); // => 'Trigonal'
     * ```
     */
    crystalSystem(): CrystalSystem;
    /**
     * The lattice systems on whose lattices the class acts, the same in every setting: the hexagonal
     * and the rhombohedral one for a trigonal class, that of its crystal system for every other.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('3').latticeSystems(); // => ['Hexagonal', 'Rhombohedral']
     * ```
     */
    latticeSystems(): readonly LatticeSystem[];
    /**
     * Whether the class contains the inversion.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('-3').isCentrosymmetric(); // => true
     * ```
     */
    isCentrosymmetric(): boolean;
    /**
     * Whether the class is polar: whether there is a direction that every operation leaves unchanged,
     * along which a crystal can have a spontaneous electric polarization.
     *
     * The 10 polar classes are `1`, `2`, `m`, `mm2`, `4`, `4mm`, `3`, `3m`, `6` and `6mm`.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('mm2').isPolar(); // => true
     * CrystalClass.of('-4').isPolar(); // => false
     * ```
     */
    isPolar(): boolean;
    /**
     * Whether the class contains rotations only, so that its crystals can occur in a right- and a
     * left-handed form.
     *
     * The 11 enantiomorphic classes are `1`, `2`, `222`, `4`, `422`, `3`, `32`, `6`, `622`, `23` and
     * `432`.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('432').isEnantiomorphic(); // => true
     * ```
     */
    isEnantiomorphic(): boolean;
    /**
     * The Laue class, the class with the inversion added: `m-3m` for `-43m`.
     *
     * There are 11: `-1`, `2/m`, `mmm`, `4/m`, `4/mmm`, `-3`, `-3m`, `6/m`, `6/mmm`, `m-3` and
     * `m-3m`.
     *
     * @example
     * ```ts
     * import { CrystalClass } from 'symcrys';
     *
     * CrystalClass.of('-6m2').laueClass().toString(); // => '6/mmm'
     * ```
     */
    laueClass(): CrystalClass;
}
/**
 * The symbol of a magnetic point group, such as `'32'` (white), `"321'"` (grey) or `"4'/mmm'"`
 * (black-and-white): what {@link MagneticPointGroup.symbol} gives.
 *
 * @example
 * ```ts
 * import { MagneticPointGroup } from 'symcrys';
 * import type { MagneticPointGroupSymbol } from 'symcrys';
 *
 * const symbol: MagneticPointGroupSymbol = MagneticPointGroup.of("4'/m 2/m 2'/m'").toString();
 * symbol; // => "4'/mmm'"
 * ```
 */
export type MagneticPointGroupSymbol = '1' | '-1' | '2' | 'm' | '2/m' | '222' | 'mm2' | 'mmm' | '4' | '-4' | '4/m' | '422' | '4mm' | '-42m' | '4/mmm' | '3' | '-3' | '32' | '3m' | '-3m' | '6' | '-6' | '6/m' | '622' | '6mm' | '-6m2' | '6/mmm' | '23' | 'm-3' | '432' | '-43m' | 'm-3m' | '11\'' | '-11\'' | '21\'' | 'm1\'' | '2/m1\'' | '2221\'' | 'mm21\'' | 'mmm1\'' | '41\'' | '-41\'' | '4/m1\'' | '4221\'' | '4mm1\'' | '-42m1\'' | '4/mmm1\'' | '31\'' | '-31\'' | '321\'' | '3m1\'' | '-3m1\'' | '61\'' | '-61\'' | '6/m1\'' | '6221\'' | '6mm1\'' | '-6m21\'' | '6/mmm1\'' | '231\'' | 'm-31\'' | '4321\'' | '-43m1\'' | 'm-3m1\'' | '-1\'' | '2\'' | 'm\'' | '2\'/m\'' | '2/m\'' | '2\'/m' | '2\'2\'2' | 'm\'m\'2' | '2\'m\'m' | 'mm\'m\'' | 'm\'m\'m\'' | 'mmm\'' | '4\'' | '-4\'' | '4\'/m' | '4/m\'' | '4\'/m\'' | '4\'22\'' | '42\'2\'' | '4\'mm\'' | '4m\'m\'' | '-4\'2m\'' | '-4\'m2\'' | '-42\'m\'' | '4\'/mmm\'' | '4/mm\'m\'' | '4/m\'m\'m\'' | '4/m\'mm' | '4\'/m\'m\'m' | '-3\'' | '32\'' | '3m\'' | '-3m\'' | '-3\'m\'' | '-3\'m' | '6\'' | '-6\'' | '6\'/m\'' | '6/m\'' | '6\'/m' | '6\'22\'' | '62\'2\'' | '6\'mm\'' | '6m\'m\'' | '-6\'2m\'' | '-6\'m2\'' | '-6m\'2\'' | '6\'/m\'mm\'' | '6/mm\'m\'' | '6/m\'m\'m\'' | '6/m\'mm' | '6\'/mmm\'' | 'm\'-3\'' | '4\'32\'' | '-4\'3m\'' | 'm-3m\'' | 'm\'-3\'m\'' | 'm\'-3\'m';
/**
 * One of the 122 magnetic point groups: a white, a grey or a black-and-white group.
 *
 * A white group is a crystal class, none of its operations combined with time reversal; a grey
 * group holds every operation of a class with and without time reversal, the symmetry of a crystal
 * without magnetic order; in a black-and-white group, half of the operations of a class are
 * combined with time reversal. Thus `32` is the white group, and a crystal of the class `32`
 * without magnetic order has the grey group `321'`. Made by {@link MagneticPointGroup.of} from its
 * symbol; there is one object for each group, so that `===` compares.
 *
 * Guide: {@link https://manganite.github.io/symcrys/magnetic-point-groups.html#the-magnetic-groups-of-a-crystal-class | The magnetic groups of a crystal class}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#groups-and-symbols | Groups and symbols}.
 *
 * @example
 * ```ts
 * import { MagneticPointGroup } from 'symcrys';
 *
 * // 4'/mmm' = 4'/m 2/m 2'/m', D4h(D2h).
 * const group = MagneticPointGroup.of("4'/m 2/m 2'/m'");
 * [group.kind, group.order(), group.schoenfliesSymbol()]; // => ['BlackWhite', 16, 'D4h(D2h)']
 * ```
 */
export declare class MagneticPointGroup {
    #private;
    private constructor();
    /**
     * The 122 magnetic point groups: the 32 white, the 32 grey and the 58 black-and-white groups,
     * each from triclinic to cubic.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.ALL.length; // => 122
     * MagneticPointGroup.ALL.filter((g) => g.kind === 'BlackWhite').length; // => 58
     * ```
     */
    static readonly ALL: readonly MagneticPointGroup[];
    /**
     * The magnetic point group of a symbol: its Hermann–Mauguin symbol, short or full and in any
     * setting, its Schoenflies symbol, such as `D4h(D2h)` or `D4R`, or a spelling such as `m'3m`,
     * `21'/m` or `1'`.
     *
     * A symbol without a prime or `1'` is that of the white group. A prime is read also as `’` or
     * `′`, an overbar also over its digit or in LaTeX, white space anywhere; letters in their own
     * case. `6̅` alone is refused, since in Shubnikov's notation it is the class `-3`: write `-6` or
     * `-3`.
     *
     * @throws TypeError where `symbol` is no string; a {@link SymcrysError} of the kind `Parse` for
     * a text that names no magnetic point group.
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("4'/m 2/m 2'/m'").toString(); // => "4'/mmm'"
     * MagneticPointGroup.of('32').kind; // => 'White'
     * ```
     */
    static of(symbol: string): MagneticPointGroup;
    /**
     * The white group of a crystal class: its operations, none combined with time reversal.
     *
     * @throws TypeError where `crystalClass` is no `CrystalClass`.
     * @example
     * ```ts
     * import { CrystalClass, MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.white(CrystalClass.of('422')) === MagneticPointGroup.of('422'); // => true
     * ```
     */
    static white(crystalClass: CrystalClass): MagneticPointGroup;
    /**
     * The grey group of a crystal class: every operation of the class with and without time reversal,
     * the symmetry of a crystal without magnetic order.
     *
     * @throws TypeError where `crystalClass` is no `CrystalClass`.
     * @example
     * ```ts
     * import { CrystalClass, MagneticPointGroup } from 'symcrys';
     *
     * const grey = MagneticPointGroup.grey(CrystalClass.of('422'));
     * [grey.toString(), grey.schoenfliesSymbol()]; // => ["4221'", 'D4R']
     * ```
     */
    static grey(crystalClass: CrystalClass): MagneticPointGroup;
    /**
     * The magnetic point group of a black-and-white point group.
     *
     * @throws TypeError where `group` is no `BlackWhitePointGroup`.
     * @example
     * ```ts
     * import { BlackWhitePointGroup, MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.blackWhite(BlackWhitePointGroup.of("4'22'")).kind; // => 'BlackWhite'
     * ```
     */
    static blackWhite(group: BlackWhitePointGroup): MagneticPointGroup;
    /**
     * Compares two groups in the order of {@link MagneticPointGroup.ALL}: -1, 0 or 1.
     *
     * @throws TypeError where `a` or `b` is no `MagneticPointGroup`.
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.compare(MagneticPointGroup.of("21'"), MagneticPointGroup.of('m-3m')); // => 1
     * ```
     */
    static compare(a: MagneticPointGroup, b: MagneticPointGroup): -1 | 0 | 1;
    /**
     * Reads the JSON form, the symbol, as {@link MagneticPointGroup.of} reads it.
     *
     * @throws TypeError where `json` is no string; a {@link SymcrysError} of the kind `Parse` for a
     * text that names no magnetic point group.
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.fromJSON(JSON.parse('"m\'m\'m"')) === MagneticPointGroup.of("m'm'm"); // => true
     * ```
     */
    static fromJSON(json: unknown): MagneticPointGroup;
    /**
     * Whether the group is white, grey or black-and-white (types I, II and III).
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * ['4', "41'", "4'"].map((s) => MagneticPointGroup.of(s).kind); // => ['White', 'Grey', 'BlackWhite']
     * ```
     */
    get kind(): 'White' | 'Grey' | 'BlackWhite';
    /**
     * The JSON form, the symbol, which {@link MagneticPointGroup.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * // The setting m'm'm of the group mm'm'.
     * JSON.stringify([MagneticPointGroup.of("m'm'm")]); // => '["mm\'m\'"]'
     * ```
     */
    toJSON(): MagneticPointGroupSymbol;
    /**
     * The symbol, as {@link MagneticPointGroup.symbol} gives it.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * // The full symbol of the setting m'm'm of the group mm'm'.
     * MagneticPointGroup.of("2'/m' 2'/m' 2/m").toString(); // => "mm'm'"
     * ```
     */
    toString(): MagneticPointGroupSymbol;
    /**
     * The symbol: of a white group that of its crystal class (`32`), of a grey group the same
     * followed by `1'` (`321'`), of a black-and-white group the short Hermann–Mauguin symbol with its
     * primes (`4'/mmm'`).
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("3 2 1 1'").symbol(); // => "321'"
     * ```
     */
    symbol(): MagneticPointGroupSymbol;
    /**
     * Whether the two are the same group, as `===` tells.
     *
     * @throws TypeError where `other` is no `MagneticPointGroup`.
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("m'm2'").equals(MagneticPointGroup.of("2'mm'")); // => true
     * ```
     */
    equals(other: MagneticPointGroup): boolean;
    /**
     * The position of the group in {@link MagneticPointGroup.ALL}, counted from 0.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("11'").ordinal(); // => 32
     * ```
     */
    ordinal(): number;
    /**
     * The crystal class: the group with time reversal dropped from its operations, `4/mmm` for
     * `4'/mmm'`.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("4'/mmm'").crystalClass().toString(); // => '4/mmm'
     * ```
     */
    crystalClass(): CrystalClass;
    /**
     * The key of a black-and-white group as a {@link BlackWhitePointGroup}; `undefined` for a white
     * or a grey group.
     *
     * @example
     * ```ts
     * import { BlackWhitePointGroup, MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("4'/mmm'").blackWhitePointGroup() === BlackWhitePointGroup.of("4'/mmm'"); // => true
     * MagneticPointGroup.of("4/mmm1'").blackWhitePointGroup(); // => undefined
     * MagneticPointGroup.of('4/mmm').blackWhitePointGroup(); // => undefined
     * ```
     */
    blackWhitePointGroup(): BlackWhitePointGroup | undefined;
    /**
     * The Schoenflies symbol, its subscripts written on the line; the same in every setting.
     *
     * A white group has that of its crystal class (`S6` for `-3`), a grey group the same with `R`
     * added (`D4R`), a black-and-white group that of its crystal class and, in brackets, that of the
     * class of its operations without time reversal (`D4h(D2h)`).
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("42'2'").schoenfliesSymbol(); // => 'D4(C4)'
     * ```
     */
    schoenfliesSymbol(): string;
    /**
     * The Shubnikov symbol, such as `m·4̲:m` for `4'/mmm'`; the same in every setting.
     *
     * An underlined element is combined with time reversal; a grey group is its crystal class
     * followed by `·1̲`. An overbar marks a rotoreflection, not a rotoinversion as in a
     * Hermann–Mauguin symbol: `6̅` is the class `-3`. Underline and overbar are the combining
     * characters U+0332 and U+0305 after their character.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * // 4'22', 4̲:2.
     * MagneticPointGroup.of("4'22'").shubnikovSymbol(); // => '4\u0332:2'
     * ```
     */
    shubnikovSymbol(): string;
    /**
     * Whether a crystal of the group can have the property, time-even or time-odd, such as
     * ferromagnetism: whether its symmetry leaves a component of the tensor of the property different
     * from zero. It is the same in every setting.
     *
     * @throws TypeError where `property` is no `MagneticTensorProperty`.
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * // 4/mm'm' admits ferromagnetism along the fourfold axis.
     * MagneticPointGroup.of("4/mm'm'").allowsProperty('Ferromagnetic'); // => true
     * MagneticPointGroup.of("41'").allowsProperty('Ferromagnetic'); // => false
     * ```
     */
    allowsProperty(property: MagneticTensorProperty): boolean;
    /**
     * The tensor properties that a crystal of the group can have, in the order of
     * {@link MagneticTensorProperty.ALL}.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * // m'-3'm' admits the magnetoelectric effect.
     * MagneticPointGroup.of("m'-3'm'").allowedProperties(); // => ['Magnetoelectric']
     * ```
     */
    allowedProperties(): readonly MagneticTensorProperty[];
    /**
     * The settings of the group, the standard setting first, in the order of their numbers.
     *
     * A white or a grey group has those of its crystal class. A black-and-white group has, if
     * monoclinic, one for each unique axis, b, c and a; if orthorhombic, one for each different
     * orientation to the axes a, b, c (six for `2'm'm`, one for `m'm'm'`, three for the others); if
     * tetragonal, a second one in the axes a′ = a − b, b′ = a + b, and if trigonal or hexagonal in
     * a′ = a − b, b′ = a + 2b, where it differs from the first; if trigonal, a last one on
     * rhombohedral axes; if triclinic or cubic, one.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * // The six orientations of 2'm'm, the twofold axis along each basis vector.
     * MagneticPointGroup.of("m'm2'").settings().map(String); // => ["2' m' m", "m' 2' m", "m 2' m'", "m m' 2'", "m' m 2'", "2' m m'"]
     * ```
     */
    settings(): readonly Setting<MagneticPointGroup>[];
    /**
     * The standard setting, setting 1: with unique axis b for a monoclinic group, on hexagonal axes
     * for a trigonal one.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * // 4'/m 2/m 2'/m'.
     * MagneticPointGroup.of("4'/mmm'").standardSetting().fullSymbol(); // => "4'/m 2/m 2'/m'"
     * ```
     */
    standardSetting(): Setting<MagneticPointGroup>;
    /**
     * The setting with a given number; the standard setting has number 1.
     *
     * @throws TypeError where `number` is no integer; a {@link SymcrysError} of the kind
     * `UnknownSetting` for a number that no setting of the group has, but a `RangeError` for a
     * negative one or one above 2³² − 1, and the kind `Overflow` for one beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("m'm2'").setting(2).symbol(); // => "m'2'm"
     * ```
     */
    setting(number: number): Setting<MagneticPointGroup>;
    /**
     * The setting that meets the given criteria, each optional: a symbol, the axes of a trigonal or
     * hexagonal group, the unique axis of a monoclinic one.
     *
     * Where several settings meet them, it is the standard setting, as it is without criteria. The
     * symbol is that of the group or of one of its settings, short or full, without the axes that the
     * text of a setting may add (`3 2, rhombohedral axes`): give those as `axes`. The whole text is
     * read by {@link Setting.parse}.
     *
     * @throws TypeError where the query is no object of the options `symbol`, `axes` and `uniqueAxis`
     * or an option is of another type; a {@link SymcrysError} of the kind `InvalidInput` for a
     * criterion that does not apply to the group, such as axes of a cubic one, or that none of its
     * settings meets, `Parse` for a symbol of none of its settings, or of none that meets the other
     * criteria.
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("2'/m").settingWith({ uniqueAxis: 'C' }).fullSymbol(); // => "1 1 2'/m"
     * MagneticPointGroup.of("-3'm").settingWith({ axes: 'Rhombohedral' }).axes(); // => 'Rhombohedral'
     * ```
     */
    settingWith(query?: {
        readonly symbol?: string | undefined;
        readonly axes?: AxialSystem | undefined;
        readonly uniqueAxis?: UniqueAxis | undefined;
    }): Setting<MagneticPointGroup>;
    /**
     * The number of operations of the group, with and without time reversal.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * [MagneticPointGroup.of('4/mmm').order(), MagneticPointGroup.of("4/mmm1'").order()]; // => [16, 32]
     * ```
     */
    order(): number;
    /**
     * The crystal system, that of its crystal class.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("-3'm").crystalSystem(); // => 'Trigonal'
     * ```
     */
    crystalSystem(): CrystalSystem;
    /**
     * The lattice systems on whose lattices the group acts, those of its crystal class.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("3m'").latticeSystems(); // => ['Hexagonal', 'Rhombohedral']
     * ```
     */
    latticeSystems(): readonly LatticeSystem[];
    /**
     * Whether the group contains the inversion without time reversal: `m'm'm'`, which holds it only
     * combined with time reversal, is not centrosymmetric.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * [MagneticPointGroup.of("m'm'm").isCentrosymmetric(), MagneticPointGroup.of("m'm'm'").isCentrosymmetric()]; // => [true, false]
     * ```
     */
    isCentrosymmetric(): boolean;
    /**
     * Whether the crystal class of the group is polar; time reversal changes no electric
     * polarization.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("m'm2'").isPolar(); // => true
     * ```
     */
    isPolar(): boolean;
    /**
     * Whether the crystal class of the group contains rotations only; time reversal changes no
     * handedness.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("4'22'").isEnantiomorphic(); // => true
     * ```
     */
    isEnantiomorphic(): boolean;
    /**
     * The Laue class of its crystal class, the class with the inversion added.
     *
     * @example
     * ```ts
     * import { MagneticPointGroup } from 'symcrys';
     *
     * MagneticPointGroup.of("-4'2m'").laueClass().toString(); // => '4/mmm'
     * ```
     */
    laueClass(): CrystalClass;
}
/**
 * The symbol of a black-and-white point group, such as `"4'/mmm'"`: what
 * {@link BlackWhitePointGroup.symbol} gives.
 *
 * @example
 * ```ts
 * import { BlackWhitePointGroup } from 'symcrys';
 * import type { BlackWhitePointGroupSymbol } from 'symcrys';
 *
 * const symbol: BlackWhitePointGroupSymbol = BlackWhitePointGroup.of("4'/m 2/m 2'/m'").toString();
 * symbol; // => "4'/mmm'"
 * ```
 */
export type BlackWhitePointGroupSymbol = '-1\'' | '2\'' | 'm\'' | '2\'/m\'' | '2/m\'' | '2\'/m' | '2\'2\'2' | 'm\'m\'2' | '2\'m\'m' | 'mm\'m\'' | 'm\'m\'m\'' | 'mmm\'' | '4\'' | '-4\'' | '4\'/m' | '4/m\'' | '4\'/m\'' | '4\'22\'' | '42\'2\'' | '4\'mm\'' | '4m\'m\'' | '-4\'2m\'' | '-4\'m2\'' | '-42\'m\'' | '4\'/mmm\'' | '4/mm\'m\'' | '4/m\'m\'m\'' | '4/m\'mm' | '4\'/m\'m\'m' | '-3\'' | '32\'' | '3m\'' | '-3m\'' | '-3\'m\'' | '-3\'m' | '6\'' | '-6\'' | '6\'/m\'' | '6/m\'' | '6\'/m' | '6\'22\'' | '62\'2\'' | '6\'mm\'' | '6m\'m\'' | '-6\'2m\'' | '-6\'m2\'' | '-6m\'2\'' | '6\'/m\'mm\'' | '6/mm\'m\'' | '6/m\'m\'m\'' | '6/m\'mm' | '6\'/mmm\'' | 'm\'-3\'' | '4\'32\'' | '-4\'3m\'' | 'm-3m\'' | 'm\'-3\'m\'' | 'm\'-3\'m';
/**
 * One of the 58 black-and-white point groups, the magnetic point groups in which half of the
 * operations are combined with time reversal.
 *
 * It names the group only; settings, operations and tensors are asked of its magnetic point group
 * ({@link MagneticPointGroup.blackWhite}). Made by {@link BlackWhitePointGroup.of} from its symbol;
 * there is one object for each group, so that `===` compares.
 *
 * Guide: {@link https://manganite.github.io/symcrys/magnetic-point-groups.html#the-magnetic-groups-of-a-crystal-class | The magnetic groups of a crystal class}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#groups-and-symbols | Groups and symbols}.
 *
 * @example
 * ```ts
 * import { BlackWhitePointGroup, MagneticPointGroup } from 'symcrys';
 *
 * const group = BlackWhitePointGroup.of("m'm2'");
 * MagneticPointGroup.blackWhite(group).settings().length; // => 6
 * ```
 */
export declare class BlackWhitePointGroup {
    #private;
    private constructor();
    /**
     * The 58 black-and-white point groups, from triclinic to cubic.
     *
     * @example
     * ```ts
     * import { BlackWhitePointGroup } from 'symcrys';
     *
     * BlackWhitePointGroup.ALL.length; // => 58
     * BlackWhitePointGroup.ALL.slice(0, 3).map(String); // => ["-1'", "2'", "m'"]
     * ```
     */
    static readonly ALL: readonly BlackWhitePointGroup[];
    /**
     * The black-and-white point group of a symbol, which is read as by {@link MagneticPointGroup.of}.
     *
     * @throws TypeError where `symbol` is no string; a {@link SymcrysError} of the kind `Parse` for
     * a text that names no black-and-white point group.
     * @example
     * ```ts
     * import { BlackWhitePointGroup } from 'symcrys';
     *
     * // The full symbol of the setting m'm'm of the group mm'm'.
     * BlackWhitePointGroup.of("2'/m' 2'/m' 2/m").toString(); // => "mm'm'"
     * ```
     */
    static of(symbol: string): BlackWhitePointGroup;
    /**
     * Compares two groups in the order of {@link BlackWhitePointGroup.ALL}: -1, 0 or 1.
     *
     * @throws TypeError where `a` or `b` is no `BlackWhitePointGroup`.
     * @example
     * ```ts
     * import { BlackWhitePointGroup } from 'symcrys';
     *
     * BlackWhitePointGroup.compare(BlackWhitePointGroup.of("-1'"), BlackWhitePointGroup.of("2'")); // => -1
     * ```
     */
    static compare(a: BlackWhitePointGroup, b: BlackWhitePointGroup): -1 | 0 | 1;
    /**
     * Reads the JSON form, the symbol, as {@link BlackWhitePointGroup.of} reads it.
     *
     * @throws TypeError where `json` is no string; a {@link SymcrysError} of the kind `Parse` for a
     * text that names no black-and-white point group.
     * @example
     * ```ts
     * import { BlackWhitePointGroup } from 'symcrys';
     *
     * BlackWhitePointGroup.fromJSON(JSON.parse('"2\'"')) === BlackWhitePointGroup.of("2'"); // => true
     * ```
     */
    static fromJSON(json: unknown): BlackWhitePointGroup;
    /**
     * The JSON form, the symbol, which {@link BlackWhitePointGroup.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { BlackWhitePointGroup } from 'symcrys';
     *
     * JSON.stringify(BlackWhitePointGroup.of("4'")); // => '"4\'"'
     * ```
     */
    toJSON(): BlackWhitePointGroupSymbol;
    /**
     * The symbol, as {@link BlackWhitePointGroup.symbol} gives it.
     *
     * @example
     * ```ts
     * import { BlackWhitePointGroup } from 'symcrys';
     *
     * BlackWhitePointGroup.of("4'/m 2/m 2'/m'").toString(); // => "4'/mmm'"
     * ```
     */
    toString(): BlackWhitePointGroupSymbol;
    /**
     * The short Hermann–Mauguin symbol with its primes, such as `4'/mmm'`.
     *
     * @example
     * ```ts
     * import { BlackWhitePointGroup } from 'symcrys';
     *
     * BlackWhitePointGroup.of("4'/m 2/m 2'/m'").symbol(); // => "4'/mmm'"
     * ```
     */
    symbol(): BlackWhitePointGroupSymbol;
    /**
     * Whether the two are the same group, as `===` tells.
     *
     * @throws TypeError where `other` is no `BlackWhitePointGroup`.
     * @example
     * ```ts
     * import { BlackWhitePointGroup } from 'symcrys';
     *
     * BlackWhitePointGroup.of("m'm2'").equals(BlackWhitePointGroup.of("2'mm'")); // => true
     * ```
     */
    equals(other: BlackWhitePointGroup): boolean;
    /**
     * The position of the group in {@link BlackWhitePointGroup.ALL}, counted from 0.
     *
     * @example
     * ```ts
     * import { BlackWhitePointGroup } from 'symcrys';
     *
     * BlackWhitePointGroup.of("2'").ordinal(); // => 1
     * ```
     */
    ordinal(): number;
    /**
     * The crystal class: the group with time reversal dropped from its operations, `4/mmm` for
     * `4'/mmm'`.
     *
     * @example
     * ```ts
     * import { BlackWhitePointGroup } from 'symcrys';
     *
     * BlackWhitePointGroup.of("m'-3'm").crystalClass().toString(); // => 'm-3m'
     * ```
     */
    crystalClass(): CrystalClass;
}
/**
 * One of the 10 plane point groups, the crystallographic point groups of the plane.
 *
 * It names the group, not its orientation: `3m1` and `31m` are the group `3m`. Operations,
 * positions and edge forms are asked of one of its settings
 * ({@link PlanePointGroup.standardSetting}, {@link PlanePointGroup.settings}). Made by
 * {@link PlanePointGroup.of} from its symbol; there is one object for each group, so that `===`
 * compares.
 *
 * Guide: {@link https://manganite.github.io/symcrys/families.html#keys | Keys}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#groups-and-symbols | Groups and symbols}.
 *
 * @example
 * ```ts
 * import { PlanePointGroup } from 'symcrys';
 *
 * const p4mm = PlanePointGroup.of('4mm');
 * p4mm.order(); // => 8
 * p4mm.crystalSystem(); // => 'Square'
 * ```
 */
export declare class PlanePointGroup {
    #private;
    private constructor();
    /**
     * The 10 plane point groups, from oblique to hexagonal.
     *
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.ALL.map(String); // => ['1', '2', 'm', '2mm', '4', '4mm', '3', '3m', '6', '6mm']
     * ```
     */
    static readonly ALL: readonly PlanePointGroup[];
    /**
     * The plane point group of a symbol: its own, or that of one of its settings (`3m1`, `31m`,
     * `11m`), white space anywhere; letters in lower case.
     *
     * @throws TypeError where `symbol` is no string; a {@link SymcrysError} of the kind `Parse` for
     * a text that names no plane point group.
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('31m').toString(); // => '3m'
     * ```
     */
    static of(symbol: string): PlanePointGroup;
    /**
     * Compares two groups in the order of {@link PlanePointGroup.ALL}: -1, 0 or 1.
     *
     * @throws TypeError where `a` or `b` is no `PlanePointGroup`.
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.compare(PlanePointGroup.of('2'), PlanePointGroup.of('m')); // => -1
     * ```
     */
    static compare(a: PlanePointGroup, b: PlanePointGroup): -1 | 0 | 1;
    /**
     * Reads the JSON form, the symbol, as {@link PlanePointGroup.of} reads it.
     *
     * @throws TypeError where `json` is no string; a {@link SymcrysError} of the kind `Parse` for a
     * text that names no plane point group.
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.fromJSON('6mm') === PlanePointGroup.of('6mm'); // => true
     * ```
     */
    static fromJSON(json: unknown): PlanePointGroup;
    /**
     * The JSON form, the symbol, which {@link PlanePointGroup.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * JSON.stringify(PlanePointGroup.of('2mm')); // => '"2mm"'
     * ```
     */
    toJSON(): PlanePointGroupSymbol;
    /**
     * The symbol, as {@link PlanePointGroup.symbol} gives it.
     *
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('3m1').toString(); // => '3m'
     * ```
     */
    toString(): PlanePointGroupSymbol;
    /**
     * The symbol, without a `1` that only fixes the orientation: `3m`, not `3m1`.
     *
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('3m1').symbol(); // => '3m'
     * ```
     */
    symbol(): PlanePointGroupSymbol;
    /**
     * Whether the two are the same group, as `===` tells.
     *
     * @throws TypeError where `other` is no `PlanePointGroup`.
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('3m1').equals(PlanePointGroup.of('31m')); // => true
     * ```
     */
    equals(other: PlanePointGroup): boolean;
    /**
     * The position of the group in {@link PlanePointGroup.ALL}, counted from 0.
     *
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('6mm').ordinal(); // => 9
     * ```
     */
    ordinal(): number;
    /**
     * The settings of the group, the standard setting first, in the order of their numbers.
     *
     * `3m` has two, `3m1`, whose mirror lines are normal to a, b and a + b, and `31m`, whose mirror
     * lines lie along them. `m` has two, `m`, whose mirror line lies along b, and `11m`, whose mirror
     * line lies along a, the orientation of the frieze groups `p11m` and `p11g`. Every other group
     * has one.
     *
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('3m').settings().map((s) => s.symbol()); // => ['3m1', '31m']
     * ```
     */
    settings(): readonly Setting<PlanePointGroup>[];
    /**
     * The standard setting, setting 1.
     *
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('m').standardSetting().symbol(); // => 'm'
     * ```
     */
    standardSetting(): Setting<PlanePointGroup>;
    /**
     * The setting with a given number; the standard setting has number 1.
     *
     * @throws TypeError where `number` is no integer; a {@link SymcrysError} of the kind
     * `UnknownSetting` for a number that no setting of the group has, but a `RangeError` for a
     * negative one or one above 2³² − 1, and the kind `Overflow` for one beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('3m').setting(2).symbol(); // => '31m'
     * ```
     */
    setting(number: number): Setting<PlanePointGroup>;
    /**
     * The setting of a symbol, that of the group or of one of its settings, short or full; the
     * standard setting where several have the symbol, or without one.
     *
     * @throws TypeError where the query is no object of the option `symbol` or the symbol no string;
     * a {@link SymcrysError} of the kind `Parse` for a symbol that is not one of the group.
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('3m').settingWith({ symbol: '31m' }).number(); // => 2
     * ```
     */
    settingWith(query?: {
        readonly symbol?: string | undefined;
    }): Setting<PlanePointGroup>;
    /**
     * The number of operations of the group.
     *
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('6mm').order(); // => 12
     * ```
     */
    order(): number;
    /**
     * The crystal system: hexagonal with a threefold or sixfold rotation, square with a fourfold one,
     * rectangular with a reflection, oblique otherwise.
     *
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('2mm').crystalSystem(); // => 'Rectangular'
     * ```
     */
    crystalSystem(): PlaneCrystalSystem;
    /**
     * The lattice systems on whose lattices the group acts: one, that of its crystal system.
     *
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('3m').latticeSystems(); // => ['Hexagonal']
     * ```
     */
    latticeSystems(): readonly PlaneLatticeSystem[];
    /**
     * Whether the group contains the twofold rotation, which is the inversion of the plane: `2`,
     * `2mm`, `4`, `4mm`, `6` and `6mm`.
     *
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('3m').isCentrosymmetric(); // => false
     * ```
     */
    isCentrosymmetric(): boolean;
    /**
     * Whether there is a direction of the plane that every operation leaves unchanged: `1` and `m`.
     *
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('m').isPolar(); // => true
     * ```
     */
    isPolar(): boolean;
    /**
     * Whether the group contains rotations only, so that its patterns can occur in two forms, mirror
     * images of each other: `1`, `2`, `4`, `3` and `6`.
     *
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('4').isEnantiomorphic(); // => true
     * ```
     */
    isEnantiomorphic(): boolean;
    /**
     * The Laue class, the group with the twofold rotation added, which is the inversion of the plane:
     * `2`, `2mm`, `4`, `4mm`, `6` or `6mm`.
     *
     * @example
     * ```ts
     * import { PlanePointGroup } from 'symcrys';
     *
     * PlanePointGroup.of('3m').laueClass().toString(); // => '6mm'
     * ```
     */
    laueClass(): PlanePointGroup;
}
/**
 * One of the 2 point groups of the line: `1`, or `m`, the reflection through the origin, which on a
 * line is the inversion `-1` as well.
 *
 * Operations, positions and crystal forms are asked of its one setting
 * ({@link LinePointGroup.standardSetting}). Made by {@link LinePointGroup.of} from its symbol;
 * there is one object for each group, so that `===` compares.
 *
 * Guide: {@link https://manganite.github.io/symcrys/families.html#keys | Keys}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#the-plane-and-the-line | The plane and the line}.
 *
 * @example
 * ```ts
 * import { LinePointGroup } from 'symcrys';
 *
 * LinePointGroup.of('m').order(); // => 2
 * ```
 */
export declare class LinePointGroup {
    #private;
    private constructor();
    /**
     * The 2 point groups of the line, `1` and `m`.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.ALL.map(String); // => ['1', 'm']
     * ```
     */
    static readonly ALL: readonly LinePointGroup[];
    /**
     * The point group of the line of a symbol, `1` or `m`; `-1` is read as `m`.
     *
     * @throws TypeError where `symbol` is no string; a {@link SymcrysError} of the kind `Parse` for
     * a text that names no point group of the line.
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('1').toString(); // => '1'
     * ```
     */
    static of(symbol: string): LinePointGroup;
    /**
     * Compares two groups in the order of {@link LinePointGroup.ALL}: -1, 0 or 1.
     *
     * @throws TypeError where `a` or `b` is no `LinePointGroup`.
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.compare(LinePointGroup.of('m'), LinePointGroup.of('1')); // => 1
     * ```
     */
    static compare(a: LinePointGroup, b: LinePointGroup): -1 | 0 | 1;
    /**
     * Reads the JSON form, the symbol, as {@link LinePointGroup.of} reads it.
     *
     * @throws TypeError where `json` is no string; a {@link SymcrysError} of the kind `Parse` for a
     * text that names no point group of the line.
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.fromJSON('m') === LinePointGroup.of('m'); // => true
     * ```
     */
    static fromJSON(json: unknown): LinePointGroup;
    /**
     * The JSON form, the symbol, which {@link LinePointGroup.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * JSON.stringify(LinePointGroup.of('m')); // => '"m"'
     * ```
     */
    toJSON(): LinePointGroupSymbol;
    /**
     * The symbol, as {@link LinePointGroup.symbol} gives it.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * `${LinePointGroup.of('m')}`; // => 'm'
     * ```
     */
    toString(): LinePointGroupSymbol;
    /**
     * The symbol, `1` or `m`.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('m').symbol(); // => 'm'
     * ```
     */
    symbol(): LinePointGroupSymbol;
    /**
     * Whether the two are the same group, as `===` tells.
     *
     * @throws TypeError where `other` is no `LinePointGroup`.
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('m').equals(LinePointGroup.of('1')); // => false
     * ```
     */
    equals(other: LinePointGroup): boolean;
    /**
     * The position of the group in {@link LinePointGroup.ALL}, counted from 0.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('m').ordinal(); // => 1
     * ```
     */
    ordinal(): number;
    /**
     * The settings of the group: one, the standard setting.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('m').settings().length; // => 1
     * ```
     */
    settings(): readonly Setting<LinePointGroup>[];
    /**
     * The standard setting, the only one.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('m').standardSetting().isStandard(); // => true
     * ```
     */
    standardSetting(): Setting<LinePointGroup>;
    /**
     * The setting with a given number: 1, the only one.
     *
     * @throws TypeError where `number` is no integer; a {@link SymcrysError} of the kind
     * `UnknownSetting` for a number that no setting of the group has, but a `RangeError` for a
     * negative one or one above 2³² − 1, and the kind `Overflow` for one beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('1').setting(1).symbol(); // => '1'
     * ```
     */
    setting(number: number): Setting<LinePointGroup>;
    /**
     * The one setting of the group, for a symbol of the group, short or full, or without one.
     *
     * @throws TypeError where the query is no object of the option `symbol` or the symbol no string;
     * a {@link SymcrysError} of the kind `Parse` for a symbol that is not one of the group.
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('m').settingWith({ symbol: 'm' }).isStandard(); // => true
     * ```
     */
    settingWith(query?: {
        readonly symbol?: string | undefined;
    }): Setting<LinePointGroup>;
    /**
     * The number of operations of the group.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('1').order(); // => 1
     * ```
     */
    order(): number;
    /**
     * Whether the group contains the reflection, which is the inversion of the line: `m`.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('m').isCentrosymmetric(); // => true
     * ```
     */
    isCentrosymmetric(): boolean;
    /**
     * Whether every operation leaves the direction of the line unchanged: `1`.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('1').isPolar(); // => true
     * ```
     */
    isPolar(): boolean;
    /**
     * Whether the group contains no reflection, so that its patterns can occur in two forms, mirror
     * images of each other: `1`.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('m').isEnantiomorphic(); // => false
     * ```
     */
    isEnantiomorphic(): boolean;
    /**
     * The Laue class, the group with the reflection added, which is the inversion of the line: `m`.
     *
     * @example
     * ```ts
     * import { LinePointGroup } from 'symcrys';
     *
     * LinePointGroup.of('1').laueClass().toString(); // => 'm'
     * ```
     */
    laueClass(): LinePointGroup;
}
/**
 * One of the 17 plane groups, the space groups of the plane.
 *
 * Operations, Wyckoff positions, symmetry elements and the asymmetric unit are asked of its one
 * setting ({@link PlaneGroup.standardSetting}). Made by {@link PlaneGroup.of} from its symbol;
 * there is one object for each group, so that `===` compares.
 *
 * Guide: {@link https://manganite.github.io/symcrys/families.html#keys | Keys}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#groups-and-symbols | Groups and symbols}.
 *
 * @example
 * ```ts
 * import { PlaneGroup } from 'symcrys';
 *
 * const p4gm = PlaneGroup.of('p4gm');
 * p4gm.number(); // => 12
 * p4gm.crystalSystem(); // => 'Square'
 * ```
 */
export declare class PlaneGroup {
    #private;
    private constructor();
    /**
     * The 17 plane groups, in the order of their numbers.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.ALL.length; // => 17
     * PlaneGroup.ALL.slice(0, 5).map(String); // => ['p1', 'p2', 'pm', 'pg', 'cm']
     * ```
     */
    static readonly ALL: readonly PlaneGroup[];
    /**
     * The plane group of a symbol: its short or full Hermann–Mauguin symbol (`pm`, `p1m1`) or one of
     * the older short symbols `pmm`, `pmg`, `pgg`, `cmm`, `p4m`, `p4g` and `p6m`; white space
     * anywhere, letters in lower case.
     *
     * @throws TypeError where `symbol` is no string; a {@link SymcrysError} of the kind `Parse` for
     * a text that names no plane group.
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('pmg').toString(); // => 'p2mg'
     * PlaneGroup.of('p 1 m 1').toString(); // => 'pm'
     * ```
     */
    static of(symbol: string): PlaneGroup;
    /**
     * Compares two groups in the order of {@link PlaneGroup.ALL}: -1, 0 or 1.
     *
     * @throws TypeError where `a` or `b` is no `PlaneGroup`.
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.compare(PlaneGroup.of('p6mm'), PlaneGroup.of('p1')); // => 1
     * ```
     */
    static compare(a: PlaneGroup, b: PlaneGroup): -1 | 0 | 1;
    /**
     * Reads the JSON form, the symbol, as {@link PlaneGroup.of} reads it.
     *
     * @throws TypeError where `json` is no string; a {@link SymcrysError} of the kind `Parse` for a
     * text that names no plane group.
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.fromJSON(JSON.parse('"c2mm"')) === PlaneGroup.of('c2mm'); // => true
     * ```
     */
    static fromJSON(json: unknown): PlaneGroup;
    /**
     * The JSON form, the symbol, which {@link PlaneGroup.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * JSON.stringify([PlaneGroup.of('p2gg')]); // => '["p2gg"]'
     * ```
     */
    toJSON(): PlaneGroupSymbol;
    /**
     * The symbol, as {@link PlaneGroup.symbol} gives it.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p 3 1 m').toString(); // => 'p31m'
     * ```
     */
    toString(): PlaneGroupSymbol;
    /**
     * The short Hermann–Mauguin symbol, such as `p2mg` or `pm`.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p 2 m g').symbol(); // => 'p2mg'
     * ```
     */
    symbol(): PlaneGroupSymbol;
    /**
     * Whether the two are the same group, as `===` tells.
     *
     * @throws TypeError where `other` is no `PlaneGroup`.
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p3m1').equals(PlaneGroup.of('p31m')); // => false
     * ```
     */
    equals(other: PlaneGroup): boolean;
    /**
     * The position of the group in {@link PlaneGroup.ALL}, counted from 0.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p2mm').ordinal(); // => 5
     * ```
     */
    ordinal(): number;
    /**
     * The settings of the group: one, the standard setting.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p4mm').settings().map(String); // => ['p 4 m m']
     * ```
     */
    settings(): readonly Setting<PlaneGroup>[];
    /**
     * The standard setting, the only one.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('pm').standardSetting().fullSymbol(); // => 'p 1 m 1'
     * ```
     */
    standardSetting(): Setting<PlaneGroup>;
    /**
     * The setting with a given number: 1, the only one.
     *
     * @throws TypeError where `number` is no integer; a {@link SymcrysError} of the kind
     * `UnknownSetting` for a number that no setting of the group has, but a `RangeError` for a
     * negative one or one above 2³² − 1, and the kind `Overflow` for one beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p6').setting(1).isStandard(); // => true
     * ```
     */
    setting(number: number): Setting<PlaneGroup>;
    /**
     * The one setting of the group, for a symbol of the group, short or full, or without one.
     *
     * @throws TypeError where the query is no object of the option `symbol` or the symbol no string;
     * a {@link SymcrysError} of the kind `Parse` for a symbol that is not one of the group.
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p2mg').settingWith({ symbol: 'p 2 m g' }).number(); // => 1
     * ```
     */
    settingWith(query?: {
        readonly symbol?: string | undefined;
    }): Setting<PlaneGroup>;
    /**
     * The number of the group, 1 (`p1`) to 17 (`p6mm`).
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p6mm').number(); // => 17
     * ```
     */
    number(): number;
    /**
     * The crystal system: hexagonal with a threefold or sixfold rotation, square with a fourfold one,
     * rectangular with a reflection or glide reflection, oblique otherwise.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p3m1').crystalSystem(); // => 'Hexagonal'
     * ```
     */
    crystalSystem(): PlaneCrystalSystem;
    /**
     * The Bravais lattice of the group: `oc` for `cm` and `c2mm`, the primitive one of its crystal
     * system for the others.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('c2mm').bravaisLattice(); // => 'Oc'
     * PlaneGroup.of('p2gg').bravaisLattice(); // => 'Op'
     * ```
     */
    bravaisLattice(): PlaneBravaisLattice;
    /**
     * The Patterson symmetry, that of the map of interatomic vectors of a structure with this group:
     * the symmorphic group with the lattice of the group and with its Laue class as point group;
     * `p2mm` for `p2mg`, `c2mm` for `cm`, `p6mm` for `p3m1`.
     *
     * Guide: {@link https://manganite.github.io/symcrys/groups-with-translations.html#the-patterson-symmetry | The Patterson symmetry}.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('p2mg').pattersonSymmetry().toString(); // => 'p2mm'
     * PlaneGroup.of('cm').pattersonSymmetry().toString(); // => 'c2mm'
     * ```
     */
    pattersonSymmetry(): PlaneGroup;
    /**
     * The centring translations of the conventional cell besides (0, 0): (1/2, 1/2) for `cm` and
     * `c2mm`, none for the others.
     *
     * @example
     * ```ts
     * import { PlaneGroup } from 'symcrys';
     *
     * PlaneGroup.of('cm').centringTranslations().map((t) => t.map(String)); // => [['1/2', '1/2']]
     * PlaneGroup.of('p2').centringTranslations(); // => []
     * ```
     */
    centringTranslations(): readonly (readonly Rational[])[];
}
/**
 * One of the 7 frieze groups, the symmetry groups of patterns of the plane that repeat along one
 * direction only.
 *
 * The pattern repeats along a, and along b not at all. After the lattice letter, the symbol gives
 * the rotation, the symmetry normal to a, and that normal to b: `p1m1` has mirror lines normal to
 * a, `p11m` one along a. Operations, Wyckoff positions and the asymmetric unit are asked of its one
 * setting ({@link FriezeGroup.standardSetting}). Made by {@link FriezeGroup.of} from its symbol;
 * there is one object for each group, so that `===` compares.
 *
 * Guide: {@link https://manganite.github.io/symcrys/families.html#keys | Keys}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#the-plane-and-the-line | The plane and the line}.
 *
 * @example
 * ```ts
 * import { FriezeGroup } from 'symcrys';
 *
 * const p2mg = FriezeGroup.of('p2mg');
 * p2mg.number(); // => 7
 * p2mg.crystalSystem(); // => 'Rectangular'
 * ```
 */
export declare class FriezeGroup {
    #private;
    private constructor();
    /**
     * The 7 frieze groups, in the order of their numbers.
     *
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * FriezeGroup.ALL.map(String); // => ['p1', 'p211', 'p1m1', 'p11m', 'p11g', 'p2mm', 'p2mg']
     * ```
     */
    static readonly ALL: readonly FriezeGroup[];
    /**
     * The frieze group of a symbol, white space anywhere, letters in lower case. `p2` is read as
     * `p211`. Each of the seven symbols is also read with the subscript a at its lattice letter,
     * which names the direction of the translations: `pa2mg` is `p2mg`.
     *
     * @throws TypeError where `symbol` is no string; a {@link SymcrysError} of the kind `Parse` for
     * a text that names no frieze group.
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * FriezeGroup.of('p 1 1 g').toString(); // => 'p11g'
     * FriezeGroup.of('p2').toString(); // => 'p211'
     * ```
     */
    static of(symbol: string): FriezeGroup;
    /**
     * Compares two groups in the order of {@link FriezeGroup.ALL}: -1, 0 or 1.
     *
     * @throws TypeError where `a` or `b` is no `FriezeGroup`.
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * FriezeGroup.compare(FriezeGroup.of('p11m'), FriezeGroup.of('p1m1')); // => 1
     * ```
     */
    static compare(a: FriezeGroup, b: FriezeGroup): -1 | 0 | 1;
    /**
     * Reads the JSON form, the symbol, as {@link FriezeGroup.of} reads it.
     *
     * @throws TypeError where `json` is no string; a {@link SymcrysError} of the kind `Parse` for a
     * text that names no frieze group.
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * FriezeGroup.fromJSON('p211') === FriezeGroup.of('p211'); // => true
     * ```
     */
    static fromJSON(json: unknown): FriezeGroup;
    /**
     * The JSON form, the symbol, which {@link FriezeGroup.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * JSON.stringify(FriezeGroup.of('p11g')); // => '"p11g"'
     * ```
     */
    toJSON(): FriezeGroupSymbol;
    /**
     * The symbol, as {@link FriezeGroup.symbol} gives it.
     *
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * `${FriezeGroup.of('p1m1')}`; // => 'p1m1'
     * ```
     */
    toString(): FriezeGroupSymbol;
    /**
     * The Hermann–Mauguin symbol, such as `p11g`.
     *
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * FriezeGroup.of('p 1 1 g').symbol(); // => 'p11g'
     * ```
     */
    symbol(): FriezeGroupSymbol;
    /**
     * Whether the two are the same group, as `===` tells.
     *
     * @throws TypeError where `other` is no `FriezeGroup`.
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * FriezeGroup.of('p1m1').equals(FriezeGroup.of('p11m')); // => false
     * ```
     */
    equals(other: FriezeGroup): boolean;
    /**
     * The position of the group in {@link FriezeGroup.ALL}, counted from 0.
     *
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * FriezeGroup.of('p2mg').ordinal(); // => 6
     * ```
     */
    ordinal(): number;
    /**
     * The settings of the group: one, the standard setting, with the translations along a.
     *
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * FriezeGroup.of('p2mg').settings().length; // => 1
     * ```
     */
    settings(): readonly Setting<FriezeGroup>[];
    /**
     * The standard setting, the only one.
     *
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * FriezeGroup.of('p11m').standardSetting().symbol(); // => 'p11m'
     * ```
     */
    standardSetting(): Setting<FriezeGroup>;
    /**
     * The setting with a given number: 1, the only one.
     *
     * @throws TypeError where `number` is no integer; a {@link SymcrysError} of the kind
     * `UnknownSetting` for a number that no setting of the group has, but a `RangeError` for a
     * negative one or one above 2³² − 1, and the kind `Overflow` for one beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * FriezeGroup.of('p211').setting(1).isStandard(); // => true
     * ```
     */
    setting(number: number): Setting<FriezeGroup>;
    /**
     * The one setting of the group, for a symbol of the group, short or full, or without one.
     *
     * @throws TypeError where the query is no object of the option `symbol` or the symbol no string;
     * a {@link SymcrysError} of the kind `Parse` for a symbol that is not one of the group.
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * FriezeGroup.of('p2mm').settingWith().number(); // => 1
     * ```
     */
    settingWith(query?: {
        readonly symbol?: string | undefined;
    }): Setting<FriezeGroup>;
    /**
     * The number of the group, 1 (`p1`) to 7 (`p2mg`).
     *
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * FriezeGroup.of('p11g').number(); // => 5
     * ```
     */
    number(): number;
    /**
     * The crystal system: rectangular with a reflection or glide reflection, oblique otherwise.
     *
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * FriezeGroup.of('p211').crystalSystem(); // => 'Oblique'
     * ```
     */
    crystalSystem(): PlaneCrystalSystem;
    /**
     * The Patterson symmetry, that of the map of interatomic vectors of a structure with this group:
     * the symmorphic group with the lattice of the group and with its Laue class as point group;
     * `p211` for the oblique groups, `p2mm` for the rectangular ones.
     *
     * Guide: {@link https://manganite.github.io/symcrys/groups-with-translations.html#the-patterson-symmetry | The Patterson symmetry}.
     *
     * @example
     * ```ts
     * import { FriezeGroup } from 'symcrys';
     *
     * FriezeGroup.of('p11g').pattersonSymmetry().toString(); // => 'p2mm'
     * ```
     */
    pattersonSymmetry(): FriezeGroup;
}
/**
 * One of the 2 line groups, the space groups of the line: `p1`, with translations only, and `pm`,
 * with reflections as well.
 *
 * Operations, Wyckoff positions and the asymmetric unit are asked of its one setting
 * ({@link LineGroup.standardSetting}). Made by {@link LineGroup.of} from its symbol; there is one
 * object for each group, so that `===` compares.
 *
 * Guide: {@link https://manganite.github.io/symcrys/families.html#keys | Keys}.
 *
 * Conventions: {@link https://manganite.github.io/symcrys/conventions.html#the-plane-and-the-line | The plane and the line}.
 *
 * @example
 * ```ts
 * import { LineGroup } from 'symcrys';
 *
 * LineGroup.of('pm').number(); // => 2
 * ```
 */
export declare class LineGroup {
    #private;
    private constructor();
    /**
     * The 2 line groups, `p1` and `pm`.
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.ALL.map(String); // => ['p1', 'pm']
     * ```
     */
    static readonly ALL: readonly LineGroup[];
    /**
     * The line group of a symbol, `p1` or `pm`; `p-1` is read as `pm`.
     *
     * @throws TypeError where `symbol` is no string; a {@link SymcrysError} of the kind `Parse` for
     * a text that names no space group of the line.
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.of('pm').toString(); // => 'pm'
     * ```
     */
    static of(symbol: string): LineGroup;
    /**
     * Compares two groups in the order of {@link LineGroup.ALL}: -1, 0 or 1.
     *
     * @throws TypeError where `a` or `b` is no `LineGroup`.
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.compare(LineGroup.of('p1'), LineGroup.of('pm')); // => -1
     * ```
     */
    static compare(a: LineGroup, b: LineGroup): -1 | 0 | 1;
    /**
     * Reads the JSON form, the symbol, as {@link LineGroup.of} reads it.
     *
     * @throws TypeError where `json` is no string; a {@link SymcrysError} of the kind `Parse` for a
     * text that names no space group of the line.
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.fromJSON('p1') === LineGroup.of('p1'); // => true
     * ```
     */
    static fromJSON(json: unknown): LineGroup;
    /**
     * The JSON form, the symbol, which {@link LineGroup.fromJSON} reads.
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * JSON.stringify(LineGroup.of('pm')); // => '"pm"'
     * ```
     */
    toJSON(): LineGroupSymbol;
    /**
     * The symbol, as {@link LineGroup.symbol} gives it.
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * `${LineGroup.of('p1')}`; // => 'p1'
     * ```
     */
    toString(): LineGroupSymbol;
    /**
     * The symbol, `p1` or `pm`.
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.of('pm').symbol(); // => 'pm'
     * ```
     */
    symbol(): LineGroupSymbol;
    /**
     * Whether the two are the same group, as `===` tells.
     *
     * @throws TypeError where `other` is no `LineGroup`.
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.of('pm').equals(LineGroup.of('pm')); // => true
     * ```
     */
    equals(other: LineGroup): boolean;
    /**
     * The position of the group in {@link LineGroup.ALL}, counted from 0.
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.of('pm').ordinal(); // => 1
     * ```
     */
    ordinal(): number;
    /**
     * The settings of the group: one, the standard setting.
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.of('pm').settings().length; // => 1
     * ```
     */
    settings(): readonly Setting<LineGroup>[];
    /**
     * The standard setting, the only one.
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.of('pm').standardSetting().symbol(); // => 'pm'
     * ```
     */
    standardSetting(): Setting<LineGroup>;
    /**
     * The setting with a given number: 1, the only one.
     *
     * @throws TypeError where `number` is no integer; a {@link SymcrysError} of the kind
     * `UnknownSetting` for a number that no setting of the group has, but a `RangeError` for a
     * negative one or one above 2³² − 1, and the kind `Overflow` for one beyond ±(2⁵³ − 1).
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.of('p1').setting(1).symbol(); // => 'p1'
     * ```
     */
    setting(number: number): Setting<LineGroup>;
    /**
     * The one setting of the group, for a symbol of the group, short or full, or without one.
     *
     * @throws TypeError where the query is no object of the option `symbol` or the symbol no string;
     * a {@link SymcrysError} of the kind `Parse` for a symbol that is not one of the group.
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.of('pm').settingWith({ symbol: 'pm' }).isStandard(); // => true
     * ```
     */
    settingWith(query?: {
        readonly symbol?: string | undefined;
    }): Setting<LineGroup>;
    /**
     * The number of the group, 1 (`p1`) or 2 (`pm`).
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.of('p1').number(); // => 1
     * ```
     */
    number(): number;
    /**
     * The Patterson symmetry, that of the map of interatomic vectors of a structure with this group:
     * the symmorphic group with the lattice of the group and with its Laue class as point group; `pm`
     * for both groups.
     *
     * Guide: {@link https://manganite.github.io/symcrys/groups-with-translations.html#the-patterson-symmetry | The Patterson symmetry}.
     *
     * @example
     * ```ts
     * import { LineGroup } from 'symcrys';
     *
     * LineGroup.of('p1').pattersonSymmetry().toString(); // => 'pm'
     * ```
     */
    pattersonSymmetry(): LineGroup;
}
/**
 * The key of any group of the package: of a point group, magnetic or not, or of a group with
 * translations.
 *
 * @example
 * ```ts
 * import { CrystalClass, PlanePointGroup } from 'symcrys';
 * import type { CatalogueKey } from 'symcrys';
 *
 * const keys: CatalogueKey[] = [CrystalClass.of('m'), PlanePointGroup.of('m')];
 * keys.map((k) => k.ordinal()); // => [3, 2]
 * ```
 */
export type CatalogueKey = CrystalClass | MagneticPointGroup | PlanePointGroup | LinePointGroup | PlaneGroup | FriezeGroup | LineGroup | BlackWhitePointGroup;
/**
 * The key of a point group, magnetic or not, of space, of the plane or of the line.
 *
 * @example
 * ```ts
 * import { LinePointGroup } from 'symcrys';
 * import type { PointGroupKey } from 'symcrys';
 *
 * const key: PointGroupKey = LinePointGroup.of('m');
 * key.standardSetting().operations().length; // => 2
 * ```
 */
export type PointGroupKey = CrystalClass | MagneticPointGroup | PlanePointGroup | LinePointGroup;
/**
 * The key of a group with translations: a plane, a frieze or a line group.
 *
 * @example
 * ```ts
 * import { FriezeGroup, LineGroup, PlaneGroup } from 'symcrys';
 * import type { AffineGroupKey } from 'symcrys';
 *
 * const keys: AffineGroupKey[] = [PlaneGroup.of('p2'), FriezeGroup.of('p211'), LineGroup.of('pm')];
 * keys.map((k) => k.standardSetting().operations().length); // => [2, 2, 2]
 * ```
 */
export type AffineGroupKey = PlaneGroup | FriezeGroup | LineGroup;
/**
 * The key of a magnetic group: a {@link MagneticPointGroup}.
 *
 * A setting of such a group gives its family group, time reversal dropped from its operations
 * ({@link Setting.familyGroupMap}), and its subgroup of the operations without time reversal
 * ({@link Setting.unitarySubgroup}).
 *
 * @example
 * ```ts
 * import { MagneticPointGroup } from 'symcrys';
 * import type { MagneticGroupKey } from 'symcrys';
 *
 * const key: MagneticGroupKey = MagneticPointGroup.of("41'");
 * key.standardSetting().familyGroupMap().correspondence(); // => [0, 1, 2, 3, 0, 1, 2, 3]
 * ```
 */
export type MagneticGroupKey = MagneticPointGroup;
/** The crystal class of an ordinal the crate gives. */
export declare function crystalClassOf(position: number): CrystalClass;
/** The magnetic point group of an ordinal the crate gives. */
export declare function magneticPointGroupOf(position: number): MagneticPointGroup;
/** The black-and-white point group of an ordinal the crate gives. */
export declare function blackWhitePointGroupOf(position: number): BlackWhitePointGroup;
/** The plane point group of an ordinal the crate gives. */
export declare function planePointGroupOf(position: number): PlanePointGroup;
/** The point group of the line of an ordinal the crate gives. */
export declare function linePointGroupOf(position: number): LinePointGroup;
/** The plane group of an ordinal the crate gives. */
export declare function planeGroupOf(position: number): PlaneGroup;
/** The frieze group of an ordinal the crate gives. */
export declare function friezeGroupOf(position: number): FriezeGroup;
/** The space group of the line of an ordinal the crate gives. */
export declare function lineGroupOf(position: number): LineGroup;
/**
 * The families of the keys, by the names of their classes as the native module reads them, in its
 * order: the one list of them in the layer, of which every other is made, each with the class of
 * its keys, the dimension of its groups and its kind, `point` for the point groups without time
 * reversal, `magnetic` for the magnetic point groups and `affine` for the groups with
 * translations; and the key of the black-and-white point groups, of the kind `subset`, a subset of
 * the magnetic point groups with a key of its own and no settings.
 */
declare const FAMILIES: Readonly<{
    readonly CrystalClass: {
        readonly type: typeof CrystalClass;
        readonly dimension: 3;
        readonly kind: "point";
    };
    readonly MagneticPointGroup: {
        readonly type: typeof MagneticPointGroup;
        readonly dimension: 3;
        readonly kind: "magnetic";
    };
    readonly PlanePointGroup: {
        readonly type: typeof PlanePointGroup;
        readonly dimension: 2;
        readonly kind: "point";
    };
    readonly LinePointGroup: {
        readonly type: typeof LinePointGroup;
        readonly dimension: 1;
        readonly kind: "point";
    };
    readonly PlaneGroup: {
        readonly type: typeof PlaneGroup;
        readonly dimension: 2;
        readonly kind: "affine";
    };
    readonly FriezeGroup: {
        readonly type: typeof FriezeGroup;
        readonly dimension: 2;
        readonly kind: "affine";
    };
    readonly LineGroup: {
        readonly type: typeof LineGroup;
        readonly dimension: 1;
        readonly kind: "affine";
    };
    readonly BlackWhitePointGroup: {
        readonly type: typeof BlackWhitePointGroup;
        readonly dimension: 3;
        readonly kind: "subset";
    };
}>;
/** The families of the point groups, magnetic or not. */
export declare const POINT_FAMILIES: readonly Family[];
/** The families of the point groups without time reversal. */
export declare const PLAIN_POINT_FAMILIES: readonly Family[];
/** The families of the groups without time reversal. */
export declare const PLAIN_FAMILIES: readonly Family[];
/** The families of the magnetic point groups. */
export declare const MAGNETIC_FAMILIES: readonly Family[];
/** The families of the groups with translations. */
export declare const AFFINE_FAMILIES: readonly Family[];
/** The families whose keys have settings: every kind but `subset`, the black-and-white point
 * groups, whose key has none. It exists for the functions that read a setting in a family a
 * caller names by its class (`Setting.parse`, `Setting.fromJSON`), which refuse the subset in the
 * layer before the native module is called. */
export declare const SETTING_FAMILIES: readonly Family[];
/** The families of the point groups of space, whose settings have tensor forms and axes. */
export declare const SPACE_FAMILIES: readonly Family[];
/** What the groups of each list of families above are, as a refusal of a call for a family of
 * none of them names them. */
export declare const GROUPS_OF: ReadonlyMap<readonly Family[], string>;
/** The dimension of the groups of each family. */
export declare const DIMENSIONS: Readonly<Record<Family, number>>;
/** The key of the family, named as the native module names it, of an ordinal the crate gives: an
 * `Error` for a name of no family, which no input causes, as for an ordinal of no key. */
export declare function keyOf(family: string, position: number): CatalogueKey;
/** The ordinal of a key, by which the native module reads it: a `TypeError` for a value that is
 * no singleton of the package, an instance of a class of keys that a caller forged
 * (`Object.create(CrystalClass.prototype)`), which {@link keyArgument} refuses where a caller
 * passes it. */
export declare function positionOf(key: CatalogueKey): number;
/** The family of a key: a `TypeError` for a value that is no instance of a class of keys of the
 * package, which the layer passes only after it checked the key ({@link keyArgument}). */
export declare function familyOf(key: CatalogueKey): Family;
/** The family of the class of keys that a caller passes to `operation`, one of `families`: a
 * `TypeError` for a value that is no class of keys, or the class of another family, before the
 * native module is called. Every function of the layer that takes a class of keys reads it here, in
 * one text. */
export declare function familyOfType(type: unknown, families: readonly Family[], operation: string): Family;
export {};
