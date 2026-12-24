// The vocabulary of the point groups (`crates/MAPPING.md`, the modules `crystal_classes`,
// `plane_point_groups` and `line_point_groups`, and `TensorProperty`): the crystal systems and
// crystal families of space and of the plane, the types of crystal forms, the condition on (hhl)
// and the tensor properties, enumerations of rule E, unions of the names of the variants of the
// crate, generated from it (`scripts/members.mjs`), with their functions; the eigensymmetry of
// rule D, a union told apart by `kind`. Every function is the crate's. The vocabulary of the
// lattices (`crates/MAPPING.md`, the module `lattices`) is that of `cells.ts`.
import * as native from '../pkg/symcrys_wasm.js';
import { call } from './errors.js';
import { CrystalClass as CrystalClassType, crystalClassOf, keyArgument, linePointGroupOf, planePointGroupOf } from './keys.js';
import * as members from './members.js';
import { specOf } from './tensors.js';
import { jsonObject } from './values.js';
/** The functions of {@link CrystalSystem}. */
export const CrystalSystem = Object.freeze({
    ALL: members.CrystalSystem,
    format: (x) => call(() => native.crystal_system_format(x)),
    parse: (text) => call(() => native.crystal_system_parse(text)),
    crystalFamily: (x) => call(() => native.crystal_system_crystal_family(x)),
    latticeSystems: (x) => Object.freeze(call(() => native.crystal_system_lattice_systems(x))),
    compare: (a, b) => call(() => native.crystal_system_compare(a, b)),
});
/** The functions of {@link CrystalFamily}. */
export const CrystalFamily = Object.freeze({
    ALL: members.CrystalFamily,
    format: (x) => call(() => native.crystal_family_format(x)),
    parse: (text) => call(() => native.crystal_family_parse(text)),
    symbol: (x) => call(() => native.crystal_family_symbol(x)),
    compare: (a, b) => call(() => native.crystal_family_compare(a, b)),
});
/** The functions of {@link PlaneCrystalSystem}. */
export const PlaneCrystalSystem = Object.freeze({
    ALL: members.PlaneCrystalSystem,
    format: (x) => call(() => native.plane_crystal_system_format(x)),
    parse: (text) => call(() => native.plane_crystal_system_parse(text)),
    compare: (a, b) => call(() => native.plane_crystal_system_compare(a, b)),
    crystalFamily: (x) => call(() => native.plane_crystal_system_crystal_family(x)),
    latticeSystems: (x) => Object.freeze(call(() => native.plane_crystal_system_lattice_systems(x))),
});
/** The functions of {@link PlaneCrystalFamily}. */
export const PlaneCrystalFamily = Object.freeze({
    ALL: members.PlaneCrystalFamily,
    format: (x) => call(() => native.plane_crystal_family_format(x)),
    parse: (text) => call(() => native.plane_crystal_family_parse(text)),
    symbol: (x) => call(() => native.plane_crystal_family_symbol(x)),
    compare: (a, b) => call(() => native.plane_crystal_family_compare(a, b)),
});
/** The functions of {@link HhlCondition}. */
export const HhlCondition = Object.freeze({
    ALL: members.HhlCondition,
    format: (x) => call(() => native.hhl_condition_format(x)),
    parse: (text) => call(() => native.hhl_condition_parse(text)),
});
/** The eigensymmetry of the parts the crate gave, frozen. */
function eigensymmetryOf(parts) {
    return Object.freeze(parts.kind === 'Class'
        ? { kind: 'Class', crystalClass: crystalClassOf(parts.crystalClass) }
        : { kind: parts.kind });
}
/** The parts of an eigensymmetry that a caller passes to `operation`, the class by its symbol: a
 * `TypeError` for a class that is missing or no `CrystalClass`; any other value as it is, for the
 * native module to refuse. */
function eigensymmetryParts(x, operation) {
    if (typeof x === 'object' && x !== null) {
        const { kind, crystalClass } = x;
        if (kind !== 'Class' && !('crystalClass' in x))
            return x;
        return { ...x, crystalClass: String(keyArgument(crystalClass, CrystalClassType, 'crystalClass of x', operation)) };
    }
    return x;
}
/** The functions of {@link Eigensymmetry}. */
export const Eigensymmetry = Object.freeze({
    format: (x) => call(() => native.eigensymmetry_format(eigensymmetryParts(x, 'Eigensymmetry.format'))),
    parse: (text) => eigensymmetryOf(call(() => native.eigensymmetry_parse(text))),
    fromJSON: (json) => {
        const fields = jsonObject(json, 'Eigensymmetry', 'of a variant named by kind', 'Eigensymmetry.fromJSON');
        return eigensymmetryOf(call(() => native.eigensymmetry_from_json(fields)));
    },
});
/** The functions of {@link CrystalFormType}. */
export const CrystalFormType = Object.freeze({
    ALL: members.CrystalFormType,
    names: (x) => Object.freeze(call(() => native.crystal_form_type_names(x))),
    faces: (x) => call(() => native.crystal_form_type_faces(x)),
    eigensymmetry: (x) => eigensymmetryOf(call(() => native.crystal_form_type_eigensymmetry(x))),
    hhlCondition: (x) => call(() => native.crystal_form_type_hhl_condition(x)),
    format: (x) => call(() => native.crystal_form_type_format(x)),
    parse: (text) => call(() => native.crystal_form_type_parse(text)),
    compare: (a, b) => call(() => native.crystal_form_type_compare(a, b)),
});
/** The functions of {@link PlaneCrystalFormType}. */
export const PlaneCrystalFormType = Object.freeze({
    ALL: members.PlaneCrystalFormType,
    names: (x) => Object.freeze(call(() => native.plane_crystal_form_type_names(x))),
    edges: (x) => call(() => native.plane_crystal_form_type_edges(x)),
    eigensymmetry: (x) => planePointGroupOf(call(() => native.plane_crystal_form_type_eigensymmetry(x))),
    format: (x) => call(() => native.plane_crystal_form_type_format(x)),
    parse: (text) => call(() => native.plane_crystal_form_type_parse(text)),
    compare: (a, b) => call(() => native.plane_crystal_form_type_compare(a, b)),
});
/** The functions of {@link LineCrystalFormType}. */
export const LineCrystalFormType = Object.freeze({
    ALL: members.LineCrystalFormType,
    names: (x) => Object.freeze(call(() => native.line_crystal_form_type_names(x))),
    faces: (x) => call(() => native.line_crystal_form_type_faces(x)),
    eigensymmetry: (x) => linePointGroupOf(call(() => native.line_crystal_form_type_eigensymmetry(x))),
    format: (x) => call(() => native.line_crystal_form_type_format(x)),
    parse: (text) => call(() => native.line_crystal_form_type_parse(text)),
    compare: (a, b) => call(() => native.line_crystal_form_type_compare(a, b)),
});
/** The functions of {@link TensorProperty}. */
export const TensorProperty = Object.freeze({
    ALL: members.TensorProperty,
    spec: (x) => specOf(call(() => native.tensor_property_spec(x))),
    format: (x) => call(() => native.tensor_property_format(x)),
    parse: (text) => call(() => native.tensor_property_parse(text)),
});
