// The vocabulary of lattices and cells (`crates/MAPPING.md`, the module `lattices`): the
// enumerations of rule E, unions of the names of the variants of the crate, generated from it
// (`scripts/members.mjs`), with their functions; the cells of rule D, unions told apart by `kind`;
// and the restrictions on the parameters of a cell. Every function is the crate's.
import * as native from '../pkg/symcrys_wasm.js';
import { CoordinateChange, readChange } from './change.js';
import { call } from './errors.js';
import { Flat } from './flat.js';
import { crystalClassOf, planePointGroupOf } from './keys.js';
import * as members from './members.js';
import { frozen } from './values.js';
/** The functions of {@link CellParameter}. */
export const CellParameter = Object.freeze({
    ALL: members.CellParameter,
    symbol: (x) => call(() => native.cell_parameter_symbol(x)),
    format: (x) => call(() => native.cell_parameter_format(x)),
    parse: (text) => call(() => native.cell_parameter_parse(text)),
    compare: (a, b) => call(() => native.cell_parameter_compare(a, b)),
});
/** The functions of {@link CellAngle}. */
export const CellAngle = Object.freeze({
    ALL: members.CellAngle,
    symbol: (x) => call(() => native.cell_angle_symbol(x)),
    format: (x) => call(() => native.cell_angle_format(x)),
    parse: (text) => call(() => native.cell_angle_parse(text)),
    compare: (a, b) => call(() => native.cell_angle_compare(a, b)),
});
/** The functions of {@link BravaisLattice}. */
export const BravaisLattice = Object.freeze({
    ALL: members.BravaisLattice,
    symbol: (x) => call(() => native.bravais_lattice_symbol(x)),
    isCentred: (x) => call(() => native.bravais_lattice_is_centred(x)),
    conventionalCell: (x) => frozen(call(() => native.bravais_lattice_conventional_cell(x))),
    format: (x) => call(() => native.bravais_lattice_format(x)),
    parse: (text) => call(() => native.bravais_lattice_parse(text)),
});
/** The functions of {@link PlaneBravaisLattice}. */
export const PlaneBravaisLattice = Object.freeze({
    ALL: members.PlaneBravaisLattice,
    symbol: (x) => call(() => native.plane_bravais_lattice_symbol(x)),
    isCentred: (x) => call(() => native.plane_bravais_lattice_is_centred(x)),
    format: (x) => call(() => native.plane_bravais_lattice_format(x)),
    parse: (text) => call(() => native.plane_bravais_lattice_parse(text)),
});
/** The functions of {@link AxialSystem}. */
export const AxialSystem = Object.freeze({
    ALL: members.AxialSystem,
    format: (x) => call(() => native.axial_system_format(x)),
    parse: (text) => call(() => native.axial_system_parse(text)),
});
/** The functions of {@link LatticeSystem}. */
export const LatticeSystem = Object.freeze({
    ALL: members.LatticeSystem,
    format: (x) => call(() => native.lattice_system_format(x)),
    parse: (text) => call(() => native.lattice_system_parse(text)),
    bravaisLattices: (x) => Object.freeze(call(() => native.lattice_system_bravais_lattices(x))),
    compare: (a, b) => call(() => native.lattice_system_compare(a, b)),
    holohedry: (x) => crystalClassOf(call(() => native.lattice_system_holohedry(x))),
});
/** The functions of {@link PlaneLatticeSystem}. */
export const PlaneLatticeSystem = Object.freeze({
    ALL: members.PlaneLatticeSystem,
    format: (x) => call(() => native.plane_lattice_system_format(x)),
    parse: (text) => call(() => native.plane_lattice_system_parse(text)),
    bravaisLattices: (x) => Object.freeze(call(() => native.plane_lattice_system_bravais_lattices(x))),
    compare: (a, b) => call(() => native.plane_lattice_system_compare(a, b)),
    holohedry: (x) => planePointGroupOf(call(() => native.plane_lattice_system_holohedry(x))),
});
/** The functions of {@link CellChoice}. */
export const CellChoice = Object.freeze({
    ALL: members.CellChoice,
    number: (x) => call(() => native.cell_choice_number(x)),
    from: (n) => call(() => native.cell_choice_from(n)),
    format: (x) => call(() => native.cell_choice_format(x)),
    parse: (text) => call(() => native.cell_choice_parse(text)),
    default: () => call(() => native.cell_choice_default()),
});
/** The functions of {@link UniqueAxis}. */
export const UniqueAxis = Object.freeze({
    ALL: members.UniqueAxis,
    letter: (x) => call(() => native.unique_axis_letter(x)),
    format: (x) => call(() => native.unique_axis_format(x)),
    parse: (text) => call(() => native.unique_axis_parse(text)),
    default: () => call(() => native.unique_axis_default()),
});
/** The functions of {@link OrthorhombicSetting}. */
export const OrthorhombicSetting = Object.freeze({
    ALL: members.OrthorhombicSetting,
    basis: (x) => Flat.read(call(() => native.orthorhombic_setting_basis(x)), (r) => r.rows()),
    symbol: (x) => call(() => native.orthorhombic_setting_symbol(x)),
    format: (x) => call(() => native.orthorhombic_setting_format(x)),
    parse: (text) => call(() => native.orthorhombic_setting_parse(text)),
    default: () => call(() => native.orthorhombic_setting_default()),
});
/** The functions of {@link RhombohedralSetting}. */
export const RhombohedralSetting = Object.freeze({
    ALL: members.RhombohedralSetting,
    format: (x) => call(() => native.rhombohedral_setting_format(x)),
    parse: (text) => call(() => native.rhombohedral_setting_parse(text)),
    default: () => call(() => native.rhombohedral_setting_default()),
});
/** The functions of {@link TripleHexagonalCell}. */
export const TripleHexagonalCell = Object.freeze({
    ALL: members.TripleHexagonalCell,
    format: (x) => call(() => native.triple_hexagonal_cell_format(x)),
    parse: (text) => call(() => native.triple_hexagonal_cell_parse(text)),
    default: () => call(() => native.triple_hexagonal_cell_default()),
});
/** The functions of {@link PrimitiveTetragonalCell}. */
export const PrimitiveTetragonalCell = Object.freeze({
    ALL: members.PrimitiveTetragonalCell,
    format: (x) => call(() => native.primitive_tetragonal_cell_format(x)),
    parse: (text) => call(() => native.primitive_tetragonal_cell_parse(text)),
    default: () => call(() => native.primitive_tetragonal_cell_default()),
});
/** The functions of {@link BodyCentredTetragonalCell}. */
export const BodyCentredTetragonalCell = Object.freeze({
    ALL: members.BodyCentredTetragonalCell,
    format: (x) => call(() => native.body_centred_tetragonal_cell_format(x)),
    parse: (text) => call(() => native.body_centred_tetragonal_cell_parse(text)),
    default: () => call(() => native.body_centred_tetragonal_cell_default()),
});
/** The functions of {@link HexagonalCell}. */
export const HexagonalCell = Object.freeze({
    ALL: members.HexagonalCell,
    format: (x) => call(() => native.hexagonal_cell_format(x)),
    parse: (text) => call(() => native.hexagonal_cell_parse(text)),
    default: () => call(() => native.hexagonal_cell_default()),
});
/** The functions of {@link CentredCubicCell}. */
export const CentredCubicCell = Object.freeze({
    ALL: members.CentredCubicCell,
    format: (x) => call(() => native.centred_cubic_cell_format(x)),
    parse: (text) => call(() => native.centred_cubic_cell_parse(text)),
    default: () => call(() => native.centred_cubic_cell_default()),
});
/** The functions of {@link MonoclinicCell}. */
export const MonoclinicCell = Object.freeze({
    default: () => frozen(call(() => native.monoclinic_cell_default())),
});
/** The functions of {@link CentredOrthorhombicCell}. */
export const CentredOrthorhombicCell = Object.freeze({
    default: () => frozen(call(() => native.centred_orthorhombic_cell_default())),
});
/** The functions of {@link RhombohedralCell}. */
export const RhombohedralCell = Object.freeze({
    default: () => frozen(call(() => native.rhombohedral_cell_default())),
});
/** The functions of {@link LatticeCell}. */
export const LatticeCell = Object.freeze({
    lattice: (x) => call(() => native.lattice_cell_lattice(x)),
    basis: (x) => Flat.read(call(() => native.lattice_cell_basis(x)), (r) => r.rationalRows()),
    changeTo: (x, to) => Flat.read(call(() => native.lattice_cell_change_to(x, to)), readChange),
});
