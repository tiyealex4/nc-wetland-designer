// plants.js
// Sources: NC DEQ Stormwater Design Manual (Part C-4), NC State Extension Plant Toolbox,
// and NC Invasive Plant Council (NC-IPC).

const NC_PLANT_DATABASE = [
    // --- DEEP POOL / FOREBAY EDGE (18-40 in below permanent pool) ---
    {
        commonName: "Spatterdock",
        scientificName: "Nuphar advena",
        nativeStatus: "Native",
        zone: "Deep Pool",
        depthRange: "18-36 in below permanent pool",
        growthForm: "Floating-leaved aquatic",
        ecologicalFunction: "Shades water to reduce algae growth; stabilizes deep sediment.",
        notes: "Thrives in standing water and tolerates fluctuating water levels.",
        invasiveAvoid: false
    },
    {
        commonName: "American White Waterlily",
        scientificName: "Nymphaea odorata",
        nativeStatus: "Native",
        zone: "Deep Pool",
        depthRange: "18-36 in below permanent pool",
        growthForm: "Floating-leaved aquatic",
        ecologicalFunction: "Provides aquatic habitat and cools water temperature.",
        notes: "Best placed in non-forebay deep pools where flow velocity is low.",
        invasiveAvoid: false
    },

    // --- SHALLOW WATER ZONE (0-9 in below permanent pool) ---
    {
        commonName: "Pickerelweed",
        scientificName: "Pontederia cordata",
        nativeStatus: "Native",
        zone: "Shallow Water",
        depthRange: "0-9 in below permanent pool",
        growthForm: "Emergent herbaceous perennial",
        ecologicalFunction: "High nutrient uptake (N & P); slows flow to settle suspended solids.",
        notes: "Workhorse NC stormwater wetland species; attracts pollinators.",
        invasiveAvoid: false
    },
    {
        commonName: "Duck Potato (Broadleaf Arrowhead)",
        scientificName: "Sagittaria latifolia",
        nativeStatus: "Native",
        zone: "Shallow Water",
        depthRange: "0-9 in below permanent pool",
        growthForm: "Emergent herbaceous perennial",
        ecologicalFunction: "Traps fine sediment and absorbs excess phosphorus.",
        notes: "Establishes quickly from tubers or plugs.",
        invasiveAvoid: false
    },
    {
        commonName: "Lizard's Tail",
        scientificName: "Saururus cernuus",
        nativeStatus: "Native",
        zone: "Shallow Water",
        depthRange: "0-6 in below permanent pool",
        growthForm: "Emergent herbaceous perennial",
        ecologicalFunction: "Dense root mat stabilizes shallow-water soils and filters runoff.",
        notes: "Tolerates partial shade well.",
        invasiveAvoid: false
    },
    {
        commonName: "Softstem Bulrush",
        scientificName: "Schoenoplectus tabernaemontani",
        nativeStatus: "Native",
        zone: "Shallow Water",
        depthRange: "0-9 in below permanent pool",
        growthForm: "Emergent sedge/rush",
        ecologicalFunction: "Excellent heavy metal and nutrient uptake; oxygenates root zone.",
        notes: "Strong upright stems resist flattening during storm surges.",
        invasiveAvoid: false
    },
    {
        commonName: "Blue Flag Iris",
        scientificName: "Iris versicolor",
        nativeStatus: "Native",
        zone: "Shallow Water",
        depthRange: "0-6 in below permanent pool",
        growthForm: "Emergent herbaceous perennial",
        ecologicalFunction: "Stabilizes shallow benches and supports microbial biofilm.",
        notes: "Adds aesthetic value along visible wetland edges.",
        invasiveAvoid: false
    },
    {
        commonName: "Soft Rush",
        scientificName: "Juncus effusus",
        nativeStatus: "Native",
        zone: "Shallow Water",
        depthRange: "0-6 in below permanent pool",
        growthForm: "Clumping rush",
        ecologicalFunction: "Year-round sediment trapping and erosion control.",
        notes: "Very hardy across all NC ecoregions (Mountains to Coast).",
        invasiveAvoid: false
    },

    // --- TEMPORARY INUNDATION ZONE (0-15 in above permanent pool) ---
    {
        commonName: "Swamp Milkweed",
        scientificName: "Asclepias incarnata",
        nativeStatus: "Native",
        zone: "Temporary Inundation",
        depthRange: "0-12 in above permanent pool",
        growthForm: "Herbaceous perennial",
        ecologicalFunction: "Absorbs storm runoff nutrients; critical host plant for Monarchs.",
        notes: "Tolerates periodic flooding followed by dry spells.",
        invasiveAvoid: false
    },
    {
        commonName: "Cardinal Flower",
        scientificName: "Lobelia cardinalis",
        nativeStatus: "Native",
        zone: "Temporary Inundation",
        depthRange: "0-10 in above permanent pool",
        growthForm: "Herbaceous perennial",
        ecologicalFunction: "Stabilizes moist banks; supports hummingbirds and pollinators.",
        notes: "Prefers consistently moist soils near the permanent pool edge.",
        invasiveAvoid: false
    },
    {
        commonName: "Swamp Rose Mallow",
        scientificName: "Hibiscus moscheutos",
        nativeStatus: "Native",
        zone: "Temporary Inundation",
        depthRange: "0-15 in above permanent pool",
        growthForm: "Tall herbaceous perennial",
        ecologicalFunction: "Deep roots stabilize banks and handle 2-5 day drawdown cycles.",
        notes: "Large showy flowers; dies back in winter.",
        invasiveAvoid: false
    },
    {
        commonName: "Lurid Sedge",
        scientificName: "Carex lurida",
        nativeStatus: "Native",
        zone: "Temporary Inundation",
        depthRange: "0-12 in above permanent pool",
        growthForm: "Tufted sedge",
        ecologicalFunction: "Dense fibrous roots prevent rill erosion during storm drawdown.",
        notes: "Great groundcover filler between taller perennials.",
        invasiveAvoid: false
    },
    {
        commonName: "Switchgrass",
        scientificName: "Panicum virgatum",
        nativeStatus: "Native",
        zone: "Temporary Inundation",
        depthRange: "6-15 in above permanent pool",
        growthForm: "Warm-season bunchgrass",
        ecologicalFunction: "Deep root system promotes infiltration and filters sheet flow.",
        notes: "Best on upper temporary inundation benches.",
        invasiveAvoid: false
    },
    {
        commonName: "Buttonbush",
        scientificName: "Cephalanthus occidentalis",
        nativeStatus: "Native",
        zone: "Temporary Inundation",
        depthRange: "0-15 in above permanent pool",
        growthForm: "Woody shrub",
        ecologicalFunction: "Stabilizes upper wetland edges and provides bird habitat.",
        notes: "Keep OFF dam embankments and perimeter fill slopes.",
        invasiveAvoid: false
    },
    {
        commonName: "Virginia Sweetspire",
        scientificName: "Itea virginica",
        nativeStatus: "Native",
        zone: "Temporary Inundation",
        depthRange: "6-15 in above permanent pool",
        growthForm: "Woody shrub",
        ecologicalFunction: "Bank stabilization and nutrient uptake on upper slopes.",
        notes: "Keep OFF dam embankments and perimeter fill slopes.",
        invasiveAvoid: false
    },

    // --- DAM / PERIMETER FILL SLOPES ---
    {
        commonName: "Tall Fescue (Non-clumping turf blend)",
        scientificName: "Schedonorus arundinaceus",
        nativeStatus: "Non-native (Non-invasive turf)",
        zone: "Dam / Perimeter Slope",
        depthRange: "Above max ponding elevation",
        growthForm: "Non-clumping turf grass",
        ecologicalFunction: "Prevents embankment erosion without deep woody roots that compromise dam integrity.",
        notes: "Required per NC design criteria: use non-clumping turf grass; NO trees or woody shrubs on dam slopes.",
        invasiveAvoid: false
    },

    // --- INVASIVE / AVOID SPECIES (NEVER RECOMMENDED BY APP) ---
    {
        commonName: "Broadleaf Cattail",
        scientificName: "Typha latifolia",
        nativeStatus: "Native (Aggressive)",
        zone: "Shallow Water",
        depthRange: "0-12 in below permanent pool",
        growthForm: "Emergent herbaceous",
        ecologicalFunction: "Excluded: forms dense monocultures that crowd out diverse native plantings.",
        notes: "Explicitly excluded per NC stormwater wetland design criteria.",
        invasiveAvoid: true
    },
    {
        commonName: "Common Reed",
        scientificName: "Phragmites australis",
        nativeStatus: "Invasive (NC-IPC Rank 1)",
        zone: "Shallow Water",
        depthRange: "0-12 in below permanent pool",
        growthForm: "Tall invasive grass",
        ecologicalFunction: "Excluded: severe invasive threat in NC wetlands.",
        notes: "Monitor and remove immediately during routine maintenance.",
        invasiveAvoid: true
    }
];

// Helper function that strictly enforces the no-invasive / no-cattail rule
function getRecommendedPlantsByZone(zoneName) {
    return NC_PLANT_DATABASE.filter(
        plant =>
            plant.zone === zoneName &&
            !plant.invasiveAvoid &&
            !plant.commonName.toLowerCase().includes("cattail")
    );
}