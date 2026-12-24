/** The members of `AffineOperationKind` by their names, frozen. */
export declare const AffineOperationKind: readonly ["Identity", "Translation", "Rotation", "ScrewRotation", "Inversion", "Rotoinversion", "Reflection", "GlideReflection"];
/** The members of `AffineOperationKind` by their values, in the same order, frozen. */
export declare const AffineOperationKindValues: readonly ["identity", "translation", "rotation", "screw rotation", "inversion", "rotoinversion", "reflection", "glide reflection"];
/** The members of `IntrinsicSymmetry` by their names, frozen. */
export declare const IntrinsicSymmetry: readonly ["General", "SymmetricFirstPair", "SymmetricLastPair", "TotallySymmetric", "Antisymmetric", "SymmetricPairs", "SymmetricPairsExchangeable"];
/** The members of `IntrinsicSymmetry` by their values, in the same order, frozen. */
export declare const IntrinsicSymmetryValues: readonly ["general", "symmetric first pair", "symmetric last pair", "totally symmetric", "antisymmetric", "symmetric pairs", "symmetric pairs exchangeable"];
/** The members of `MagneticTensorProperty` by their names, frozen. */
export declare const MagneticTensorProperty: readonly ["Pyroelectric", "Ferroaxial", "Gyrotropic", "Piezoelectric", "Ferrotoroidic", "Ferromagnetic", "Magnetoelectric", "Piezomagnetic"];
/** The members of `MagneticTensorProperty` by their values, in the same order, frozen. */
export declare const MagneticTensorPropertyValues: readonly ["pyroelectric", "ferroaxial", "gyrotropic", "piezoelectric", "ferrotoroidic", "ferromagnetic", "magnetoelectric", "piezomagnetic"];
/** The members of `OperationKind` by their names, frozen. */
export declare const OperationKind: readonly ["Identity", "Inversion", "Rotation", "Rotoinversion", "Reflection"];
/** The members of `OperationKind` by their values, in the same order, frozen. */
export declare const OperationKindValues: readonly ["identity", "inversion", "rotation", "rotoinversion", "reflection"];
/** The members of `Sense` by their names, frozen. */
export declare const Sense: readonly ["Plus", "Minus"];
/** The members of `Sense` by their values, in the same order, frozen. */
export declare const SenseValues: readonly ["positive", "negative"];
/** The members of `SymmetryElementKind` by their names, frozen. */
export declare const SymmetryElementKind: readonly ["Mirror", "Glide", "Rotation", "Screw", "Rotoinversion", "Centre"];
/** The members of `SymmetryElementKind` by their values, in the same order, frozen. */
export declare const SymmetryElementKindValues: readonly ["mirror", "glide", "rotation", "screw", "rotoinversion", "inversion centre"];
/** The members of `TensorKind` by their names, frozen. */
export declare const TensorKind: readonly ["Polar", "Axial"];
/** The members of `TensorKind` by their values, in the same order, frozen. */
export declare const TensorKindValues: readonly ["polar", "axial"];
/** The members of `TensorProperty` by their names, frozen. */
export declare const TensorProperty: readonly ["Pyroelectric", "Ferroaxial", "Gyrotropic", "Piezoelectric"];
/** The members of `TensorProperty` by their values, in the same order, frozen. */
export declare const TensorPropertyValues: readonly ["pyroelectric", "ferroaxial", "gyrotropic", "piezoelectric"];
/** The members of `TensorRank` by their names, frozen. */
export declare const TensorRank: readonly ["Zero", "One", "Two", "Three", "Four"];
/** The members of `TensorRank` by their values, in the same order, frozen. */
export declare const TensorRankValues: readonly ["Zero", "One", "Two", "Three", "Four"];
/** The members of `TimeParity` by their names, frozen. */
export declare const TimeParity: readonly ["Even", "Odd"];
/** The members of `TimeParity` by their values, in the same order, frozen. */
export declare const TimeParityValues: readonly ["even", "odd"];
/** The members of `VoigtFactor` by their names, frozen. */
export declare const VoigtFactor: readonly ["One", "Two"];
/** The members of `VoigtFactor` by their values, in the same order, frozen. */
export declare const VoigtFactorValues: readonly ["One", "Two"];
/** The members of `CrystalClass` by their names, frozen. */
export declare const CrystalClass: readonly ["_1", "Bar1", "_2", "M", "_2OverM", "_222", "Mm2", "Mmm", "_4", "Bar4", "_4OverM", "_422", "_4Mm", "Bar42M", "_4OverMmm", "_3", "Bar3", "_32", "_3M", "Bar3M", "_6", "Bar6", "_6OverM", "_622", "_6Mm", "Bar6M2", "_6OverMmm", "_23", "MBar3", "_432", "Bar43M", "MBar3M"];
/** The members of `CrystalClass` by their values, in the same order, frozen. */
export declare const CrystalClassValues: readonly ["1", "-1", "2", "m", "2/m", "222", "mm2", "mmm", "4", "-4", "4/m", "422", "4mm", "-42m", "4/mmm", "3", "-3", "32", "3m", "-3m", "6", "-6", "6/m", "622", "6mm", "-6m2", "6/mmm", "23", "m-3", "432", "-43m", "m-3m"];
/** The members of `CrystalFamily` by their names, frozen. */
export declare const CrystalFamily: readonly ["Triclinic", "Monoclinic", "Orthorhombic", "Tetragonal", "Hexagonal", "Cubic"];
/** The members of `CrystalFamily` by their values, in the same order, frozen. */
export declare const CrystalFamilyValues: readonly ["triclinic", "monoclinic", "orthorhombic", "tetragonal", "hexagonal", "cubic"];
/** The members of `CrystalFormType` by their names, frozen. */
export declare const CrystalFormType: readonly ["Pedion", "Pinacoid", "Sphenoid", "RhombicDisphenoid", "RhombicPyramid", "RhombicPrism", "RhombicDipyramid", "TetragonalPyramid", "TetragonalDisphenoid", "TetragonalPrism", "TetragonalTrapezohedron", "DitetragonalPyramid", "TetragonalScalenohedron", "TetragonalDipyramid", "DitetragonalPrism", "DitetragonalDipyramid", "TrigonalPyramid", "TrigonalPrism", "TrigonalTrapezohedron", "DitrigonalPyramid", "Rhombohedron", "DitrigonalPrism", "HexagonalPyramid", "TrigonalDipyramid", "HexagonalPrism", "DitrigonalScalenohedron", "HexagonalTrapezohedron", "DihexagonalPyramid", "DitrigonalDipyramid", "DihexagonalPrism", "HexagonalDipyramid", "DihexagonalDipyramid", "Tetrahedron", "Cube", "Octahedron", "PentagonTritetrahedron", "PentagonDodecahedron", "TetragonTritetrahedron", "TrigonTritetrahedron", "RhombDodecahedron", "Didodecahedron", "TrigonTrioctahedron", "TetragonTrioctahedron", "PentagonTrioctahedron", "Hexatetrahedron", "Tetrahexahedron", "Hexaoctahedron"];
/** The members of `CrystalFormType` by their values, in the same order, frozen. */
export declare const CrystalFormTypeValues: readonly ["pedion", "pinacoid", "sphenoid", "rhombic disphenoid", "rhombic pyramid", "rhombic prism", "rhombic dipyramid", "tetragonal pyramid", "tetragonal disphenoid", "tetragonal prism", "tetragonal trapezohedron", "ditetragonal pyramid", "tetragonal scalenohedron", "tetragonal dipyramid", "ditetragonal prism", "ditetragonal dipyramid", "trigonal pyramid", "trigonal prism", "trigonal trapezohedron", "ditrigonal pyramid", "rhombohedron", "ditrigonal prism", "hexagonal pyramid", "trigonal dipyramid", "hexagonal prism", "ditrigonal scalenohedron", "hexagonal trapezohedron", "dihexagonal pyramid", "ditrigonal dipyramid", "dihexagonal prism", "hexagonal dipyramid", "dihexagonal dipyramid", "tetrahedron", "cube", "octahedron", "pentagon-tritetrahedron", "pentagon-dodecahedron", "tetragon-tritetrahedron", "trigon-tritetrahedron", "rhomb-dodecahedron", "didodecahedron", "trigon-trioctahedron", "tetragon-trioctahedron", "pentagon-trioctahedron", "hexatetrahedron", "tetrahexahedron", "hexaoctahedron"];
/** The members of `CrystalSystem` by their names, frozen. */
export declare const CrystalSystem: readonly ["Triclinic", "Monoclinic", "Orthorhombic", "Tetragonal", "Trigonal", "Hexagonal", "Cubic"];
/** The members of `CrystalSystem` by their values, in the same order, frozen. */
export declare const CrystalSystemValues: readonly ["triclinic", "monoclinic", "orthorhombic", "tetragonal", "trigonal", "hexagonal", "cubic"];
/** The members of `HhlCondition` by their names, frozen. */
export declare const HhlCondition: readonly ["HSmaller", "HLarger"];
/** The members of `HhlCondition` by their values, in the same order, frozen. */
export declare const HhlConditionValues: readonly ["|h|<|l|", "|h|>|l|"];
/** The members of `FriezeGroup` by their names, frozen. */
export declare const FriezeGroup: readonly ["P1", "P211", "P1m1", "P11m", "P11g", "P2mm", "P2mg"];
/** The members of `FriezeGroup` by their values, in the same order, frozen. */
export declare const FriezeGroupValues: readonly ["p1", "p211", "p1m1", "p11m", "p11g", "p2mm", "p2mg"];
/** The members of `AxialSystem` by their names, frozen. */
export declare const AxialSystem: readonly ["Hexagonal", "Rhombohedral"];
/** The members of `AxialSystem` by their values, in the same order, frozen. */
export declare const AxialSystemValues: readonly ["hexagonal axes", "rhombohedral axes"];
/** The members of `BodyCentredTetragonalCell` by their names, frozen. */
export declare const BodyCentredTetragonalCell: readonly ["Conventional", "F1", "F2", "Primitive"];
/** The members of `BodyCentredTetragonalCell` by their values, in the same order, frozen. */
export declare const BodyCentredTetragonalCellValues: readonly ["conventional", "F1", "F2", "primitive"];
/** The members of `BravaisLattice` by their names, frozen. */
export declare const BravaisLattice: readonly ["AP", "MP", "MS", "OP", "OS", "OI", "OF", "TP", "TI", "HP", "HR", "CP", "CI", "CF"];
/** The members of `BravaisLattice` by their values, in the same order, frozen. */
export declare const BravaisLatticeValues: readonly ["aP", "mP", "mS", "oP", "oS", "oI", "oF", "tP", "tI", "hP", "hR", "cP", "cI", "cF"];
/** The members of `CellAngle` by their names, frozen. */
export declare const CellAngle: readonly ["Alpha", "Beta", "Gamma"];
/** The members of `CellAngle` by their values, in the same order, frozen. */
export declare const CellAngleValues: readonly ["α", "β", "γ"];
/** The members of `CellChoice` by their names, frozen. */
export declare const CellChoice: readonly ["One", "Two", "Three"];
/** The members of `CellChoice` by their values, in the same order, frozen. */
export declare const CellChoiceValues: readonly ["1", "2", "3"];
/** The members of `CellParameter` by their names, frozen. */
export declare const CellParameter: readonly ["A", "B", "C", "Alpha", "Beta", "Gamma"];
/** The members of `CellParameter` by their values, in the same order, frozen. */
export declare const CellParameterValues: readonly ["a", "b", "c", "α", "β", "γ"];
/** The members of `CentredCubicCell` by their names, frozen. */
export declare const CentredCubicCell: readonly ["Conventional", "Primitive"];
/** The members of `CentredCubicCell` by their values, in the same order, frozen. */
export declare const CentredCubicCellValues: readonly ["conventional", "primitive"];
/** The members of `HexagonalCell` by their names, frozen. */
export declare const HexagonalCell: readonly ["Conventional", "C1", "C2", "C3", "H1", "H2", "H3", "D1", "D2"];
/** The members of `HexagonalCell` by their values, in the same order, frozen. */
export declare const HexagonalCellValues: readonly ["conventional", "C1", "C2", "C3", "H1", "H2", "H3", "D1", "D2"];
/** The members of `LatticeSystem` by their names, frozen. */
export declare const LatticeSystem: readonly ["Triclinic", "Monoclinic", "Orthorhombic", "Tetragonal", "Hexagonal", "Rhombohedral", "Cubic"];
/** The members of `LatticeSystem` by their values, in the same order, frozen. */
export declare const LatticeSystemValues: readonly ["triclinic", "monoclinic", "orthorhombic", "tetragonal", "hexagonal", "rhombohedral", "cubic"];
/** The members of `OrthorhombicSetting` by their names, frozen. */
export declare const OrthorhombicSetting: readonly ["Abc", "BaMinusC", "Cab", "MinusCba", "Bca", "AMinusCb"];
/** The members of `OrthorhombicSetting` by their values, in the same order, frozen. */
export declare const OrthorhombicSettingValues: readonly ["abc", "ba-c", "cab", "-cba", "bca", "a-cb"];
/** The members of `PlaneBravaisLattice` by their names, frozen. */
export declare const PlaneBravaisLattice: readonly ["Mp", "Op", "Oc", "Tp", "Hp"];
/** The members of `PlaneBravaisLattice` by their values, in the same order, frozen. */
export declare const PlaneBravaisLatticeValues: readonly ["mp", "op", "oc", "tp", "hp"];
/** The members of `PlaneLatticeSystem` by their names, frozen. */
export declare const PlaneLatticeSystem: readonly ["Oblique", "Rectangular", "Square", "Hexagonal"];
/** The members of `PlaneLatticeSystem` by their values, in the same order, frozen. */
export declare const PlaneLatticeSystemValues: readonly ["oblique", "rectangular", "square", "hexagonal"];
/** The members of `PrimitiveTetragonalCell` by their names, frozen. */
export declare const PrimitiveTetragonalCell: readonly ["Conventional", "C1", "C2"];
/** The members of `PrimitiveTetragonalCell` by their values, in the same order, frozen. */
export declare const PrimitiveTetragonalCellValues: readonly ["conventional", "C1", "C2"];
/** The members of `RhombohedralSetting` by their names, frozen. */
export declare const RhombohedralSetting: readonly ["Obverse", "Reverse"];
/** The members of `RhombohedralSetting` by their values, in the same order, frozen. */
export declare const RhombohedralSettingValues: readonly ["obverse", "reverse"];
/** The members of `TripleHexagonalCell` by their names, frozen. */
export declare const TripleHexagonalCell: readonly ["R1", "R2", "R3"];
/** The members of `TripleHexagonalCell` by their values, in the same order, frozen. */
export declare const TripleHexagonalCellValues: readonly ["R1", "R2", "R3"];
/** The members of `UniqueAxis` by their names, frozen. */
export declare const UniqueAxis: readonly ["A", "B", "C"];
/** The members of `UniqueAxis` by their values, in the same order, frozen. */
export declare const UniqueAxisValues: readonly ["a", "b", "c"];
/** The members of `LineGroup` by their names, frozen. */
export declare const LineGroup: readonly ["P1", "Pm"];
/** The members of `LineGroup` by their values, in the same order, frozen. */
export declare const LineGroupValues: readonly ["p1", "pm"];
/** The members of `LineCrystalFormType` by their names, frozen. */
export declare const LineCrystalFormType: readonly ["Pedion", "Pinacoid"];
/** The members of `LineCrystalFormType` by their values, in the same order, frozen. */
export declare const LineCrystalFormTypeValues: readonly ["pedion", "pinacoid"];
/** The members of `LinePointGroup` by their names, frozen. */
export declare const LinePointGroup: readonly ["_1", "M"];
/** The members of `LinePointGroup` by their values, in the same order, frozen. */
export declare const LinePointGroupValues: readonly ["1", "m"];
/** The members of `BlackWhitePointGroup` by their names, frozen. */
export declare const BlackWhitePointGroup: readonly ["Bar1P", "_2P", "MP", "_2POverMP", "_2OverMP", "_2POverM", "_2P2P2", "MPMP2", "_2PMPM", "MmPMP", "MPMPMP", "MmmP", "_4P", "Bar4P", "_4POverM", "_4OverMP", "_4POverMP", "_4P22P", "_42P2P", "_4PMmP", "_4MPMP", "Bar4P2MP", "Bar4PM2P", "Bar42PMP", "_4POverMmmP", "_4OverMmPMP", "_4OverMPMPMP", "_4OverMPMm", "_4POverMPMPM", "Bar3P", "_32P", "_3MP", "Bar3MP", "Bar3PMP", "Bar3PM", "_6P", "Bar6P", "_6POverMP", "_6OverMP", "_6POverM", "_6P22P", "_62P2P", "_6PMmP", "_6MPMP", "Bar6P2MP", "Bar6PM2P", "Bar6MP2P", "_6POverMPMmP", "_6OverMmPMP", "_6OverMPMPMP", "_6OverMPMm", "_6POverMmmP", "MPBar3P", "_4P32P", "Bar4P3MP", "MBar3MP", "MPBar3PMP", "MPBar3PM"];
/** The members of `BlackWhitePointGroup` by their values, in the same order, frozen. */
export declare const BlackWhitePointGroupValues: readonly ["-1'", "2'", "m'", "2'/m'", "2/m'", "2'/m", "2'2'2", "m'm'2", "2'm'm", "mm'm'", "m'm'm'", "mmm'", "4'", "-4'", "4'/m", "4/m'", "4'/m'", "4'22'", "42'2'", "4'mm'", "4m'm'", "-4'2m'", "-4'm2'", "-42'm'", "4'/mmm'", "4/mm'm'", "4/m'm'm'", "4/m'mm", "4'/m'm'm", "-3'", "32'", "3m'", "-3m'", "-3'm'", "-3'm", "6'", "-6'", "6'/m'", "6/m'", "6'/m", "6'22'", "62'2'", "6'mm'", "6m'm'", "-6'2m'", "-6'm2'", "-6m'2'", "6'/m'mm'", "6/mm'm'", "6/m'm'm'", "6/m'mm", "6'/mmm'", "m'-3'", "4'32'", "-4'3m'", "m-3m'", "m'-3'm'", "m'-3'm"];
/** The members of `MagneticPointGroup` by their names, frozen. */
export declare const MagneticPointGroup: readonly ["_1", "Bar1", "_2", "M", "_2OverM", "_222", "Mm2", "Mmm", "_4", "Bar4", "_4OverM", "_422", "_4Mm", "Bar42M", "_4OverMmm", "_3", "Bar3", "_32", "_3M", "Bar3M", "_6", "Bar6", "_6OverM", "_622", "_6Mm", "Bar6M2", "_6OverMmm", "_23", "MBar3", "_432", "Bar43M", "MBar3M", "_11P", "Bar11P", "_21P", "M1P", "_2OverM1P", "_2221P", "Mm21P", "Mmm1P", "_41P", "Bar41P", "_4OverM1P", "_4221P", "_4Mm1P", "Bar42M1P", "_4OverMmm1P", "_31P", "Bar31P", "_321P", "_3M1P", "Bar3M1P", "_61P", "Bar61P", "_6OverM1P", "_6221P", "_6Mm1P", "Bar6M21P", "_6OverMmm1P", "_231P", "MBar31P", "_4321P", "Bar43M1P", "MBar3M1P", "Bar1P", "_2P", "MP", "_2POverMP", "_2OverMP", "_2POverM", "_2P2P2", "MPMP2", "_2PMPM", "MmPMP", "MPMPMP", "MmmP", "_4P", "Bar4P", "_4POverM", "_4OverMP", "_4POverMP", "_4P22P", "_42P2P", "_4PMmP", "_4MPMP", "Bar4P2MP", "Bar4PM2P", "Bar42PMP", "_4POverMmmP", "_4OverMmPMP", "_4OverMPMPMP", "_4OverMPMm", "_4POverMPMPM", "Bar3P", "_32P", "_3MP", "Bar3MP", "Bar3PMP", "Bar3PM", "_6P", "Bar6P", "_6POverMP", "_6OverMP", "_6POverM", "_6P22P", "_62P2P", "_6PMmP", "_6MPMP", "Bar6P2MP", "Bar6PM2P", "Bar6MP2P", "_6POverMPMmP", "_6OverMmPMP", "_6OverMPMPMP", "_6OverMPMm", "_6POverMmmP", "MPBar3P", "_4P32P", "Bar4P3MP", "MBar3MP", "MPBar3PMP", "MPBar3PM"];
/** The members of `MagneticPointGroup` by their values, in the same order, frozen. */
export declare const MagneticPointGroupValues: readonly ["1", "-1", "2", "m", "2/m", "222", "mm2", "mmm", "4", "-4", "4/m", "422", "4mm", "-42m", "4/mmm", "3", "-3", "32", "3m", "-3m", "6", "-6", "6/m", "622", "6mm", "-6m2", "6/mmm", "23", "m-3", "432", "-43m", "m-3m", "11'", "-11'", "21'", "m1'", "2/m1'", "2221'", "mm21'", "mmm1'", "41'", "-41'", "4/m1'", "4221'", "4mm1'", "-42m1'", "4/mmm1'", "31'", "-31'", "321'", "3m1'", "-3m1'", "61'", "-61'", "6/m1'", "6221'", "6mm1'", "-6m21'", "6/mmm1'", "231'", "m-31'", "4321'", "-43m1'", "m-3m1'", "-1'", "2'", "m'", "2'/m'", "2/m'", "2'/m", "2'2'2", "m'm'2", "2'm'm", "mm'm'", "m'm'm'", "mmm'", "4'", "-4'", "4'/m", "4/m'", "4'/m'", "4'22'", "42'2'", "4'mm'", "4m'm'", "-4'2m'", "-4'm2'", "-42'm'", "4'/mmm'", "4/mm'm'", "4/m'm'm'", "4/m'mm", "4'/m'm'm", "-3'", "32'", "3m'", "-3m'", "-3'm'", "-3'm", "6'", "-6'", "6'/m'", "6/m'", "6'/m", "6'22'", "62'2'", "6'mm'", "6m'm'", "-6'2m'", "-6'm2'", "-6m'2'", "6'/m'mm'", "6/mm'm'", "6/m'm'm'", "6/m'mm", "6'/mmm'", "m'-3'", "4'32'", "-4'3m'", "m-3m'", "m'-3'm'", "m'-3'm"];
/** The members of `PlaneGroup` by their names, frozen. */
export declare const PlaneGroup: readonly ["P1", "P2", "Pm", "Pg", "Cm", "P2mm", "P2mg", "P2gg", "C2mm", "P4", "P4mm", "P4gm", "P3", "P3m1", "P31m", "P6", "P6mm"];
/** The members of `PlaneGroup` by their values, in the same order, frozen. */
export declare const PlaneGroupValues: readonly ["p1", "p2", "pm", "pg", "cm", "p2mm", "p2mg", "p2gg", "c2mm", "p4", "p4mm", "p4gm", "p3", "p3m1", "p31m", "p6", "p6mm"];
/** The members of `PlaneCrystalFamily` by their names, frozen. */
export declare const PlaneCrystalFamily: readonly ["Oblique", "Rectangular", "Square", "Hexagonal"];
/** The members of `PlaneCrystalFamily` by their values, in the same order, frozen. */
export declare const PlaneCrystalFamilyValues: readonly ["oblique", "rectangular", "square", "hexagonal"];
/** The members of `PlaneCrystalFormType` by their names, frozen. */
export declare const PlaneCrystalFormType: readonly ["SingleEdge", "PairOfParallelEdges", "PairOfEdges", "Rhomb", "Square", "Ditetragon", "Trigon", "Ditrigon", "Hexagon", "Dihexagon"];
/** The members of `PlaneCrystalFormType` by their values, in the same order, frozen. */
export declare const PlaneCrystalFormTypeValues: readonly ["single edge", "pair of parallel edges", "pair of edges", "rhomb", "square", "ditetragon", "trigon", "ditrigon", "hexagon", "dihexagon"];
/** The members of `PlaneCrystalSystem` by their names, frozen. */
export declare const PlaneCrystalSystem: readonly ["Oblique", "Rectangular", "Square", "Hexagonal"];
/** The members of `PlaneCrystalSystem` by their values, in the same order, frozen. */
export declare const PlaneCrystalSystemValues: readonly ["oblique", "rectangular", "square", "hexagonal"];
/** The members of `PlanePointGroup` by their names, frozen. */
export declare const PlanePointGroup: readonly ["_1", "_2", "M", "_2Mm", "_4", "_4Mm", "_3", "_3M", "_6", "_6Mm"];
/** The members of `PlanePointGroup` by their values, in the same order, frozen. */
export declare const PlanePointGroupValues: readonly ["1", "2", "m", "2mm", "4", "4mm", "3", "3m", "6", "6mm"];
