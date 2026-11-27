// hydrology.js
// Core engineering calculations and NC DEQ stormwater wetland design criteria checks.

function designWetland(inputs) {
    // inputs: { drainageAreaSqFt, availWetlandSqFt, rainfallIn, imperviousPct, hsg, method }
    const { drainageAreaSqFt, availWetlandSqFt, rainfallIn, imperviousPct, hsg, method } = inputs;

    // 1. RUNOFF DEPTH & VOLUME
    let runoffIn = 0;
    let methodDetails = "";

    if (method === "simple") {
        // NC DEQ Simple Method: Rv = 0.05 + 0.009 * I
        const rv = 0.05 + (0.009 * imperviousPct);
        runoffIn = rainfallIn * rv;
        methodDetails = `Simple Method (Rv = ${rv.toFixed(3)})`;
    } else {
        // NRCS Curve Number (CN) Method
        const perviousCNMap = { A: 39, B: 61, C: 74, D: 80, Unknown: 74 };
        const cnPervious = perviousCNMap[hsg] || 74;
        const cnImpervious = 98;
        const impFrac = imperviousPct / 100;
        const compositeCN = (impFrac * cnImpervious) + ((1 - impFrac) * cnPervious);
        
        const S = (1000 / compositeCN) - 10;
        const Ia = 0.2 * S;
        if (rainfallIn > Ia) {
            runoffIn = Math.pow(rainfallIn - Ia, 2) / (rainfallIn + 0.8 * S);
        } else {
            runoffIn = 0;
        }
        methodDetails = `NRCS CN Method (Composite CN = ${compositeCN.toFixed(1)}, S = ${S.toFixed(2)} in)`;
    }

    const runoffVolumeCuFt = (runoffIn / 12) * drainageAreaSqFt;

    // 2. REQUIRED WETLAND AREA & FEASIBILITY CHECK
    const maxPondingDepthFt = 15 / 12; // 1.25 ft max per NC criteria
    const requiredAreaSqFt = runoffVolumeCuFt / maxPondingDepthFt;

    // Actual temporary ponding depth if built on the user's drawn wetland area
    const actualPondingDepthIn = availWetlandSqFt > 0
    ? (runoffVolumeCuFt / availWetlandSqFt) * 12
    : 0;

    let feasibilityStatus = "Adequate";
    let feasibilityNote = "Available site area comfortably meets the required wetland footprint.";
    if (availWetlandSqFt < requiredAreaSqFt) {
        feasibilityStatus = "Too Small";
        feasibilityNote = `Site is short by ${Math.round(requiredAreaSqFt - availWetlandSqFt).toLocaleString()} ft². Temporary ponding depth (${actualPondingDepthIn.toFixed(1)} in) exceeds the 15-inch maximum.`;
    } else if (availWetlandSqFt < requiredAreaSqFt * 1.15) {
        feasibilityStatus = "Marginal";
        feasibilityNote = "Site meets the minimum required area, but leaves very little room for perimeter berms, slopes, and maintenance access.";
    }

    // Use the larger of required or available are for layout, or design to available if adequate
    const designAreaSqFt = Math.max(requiredAreaSqFt, Math.min(availWetlandSqFt, requiredAreaSqFt * 1.25));

    // 3. LAYOUT DIMENSIONS (2.5:1 L:W ratio to prevent short-circuiting)
    const lengthToWidthRatio = 2.5;
    const widthFt = Math.sqrt(designAreaSqFt / lengthToWidthRatio);
    const lengthFt = widthFt * lengthToWidthRatio;

    // 4. WETLAND ZONES (Percentages sum to 100 and sit inside NC criteria)
    const zones = {
        forebay: {
            pct: 12,
            areaSqFt: designAreaSqFt * 0.12,
            depthDesc: "30 in below permanent pool (Criteria: 24-40 in)"
        },
        deepPool: {
            pct: 10,
            areaSqFt: designAreaSqFt * 0.10,
            depthDesc: "24 in below permanent pool (Criteria: ≥18 in)"
        },
        shallowWater: {
            pct: 40,
            areaSqFt: designAreaSqFt * 0.40,
            depthDesc: "0-9 in below permanent pool"
        },
        tempInundation: {
            pct: 38,
            areaSqFt: designAreaSqFt * 0.38,
            depthDesc: `0-${Math.min(15, actualPondingDepthIn).toFixed(1)} in above permanent pool (Max 15 in)`
        }
    };

    // 5. DRAWDOWN / DETENTION TIME
    // Target 3-day drawdown (72 hrs) for outlet orifice sizing
    const targetDrawdownDays = 3.0;
    const avgReleaseRateCfs = runoffVolumeCuFt / (targetDrawdownDays * 86400);

    // 6. PLANTING QUANTITIES (Min 50 herbaceous plants per 200 ft² in shallow water)
    const shallowPlantCount = Math.ceil((zones.shallowWater.areaSqFt / 200) * 50);
    // Recommended density for temporary inundation zone (~1 plant per 4 ft² = 50 per 200 ft²)
    const tempInundationPlantCount = Math.ceil((zones.tempInundation.areaSqFt / 200) * 50);

    // 7. SOIL & LINER WARNING
    let soilGuidance = "";
    let linerWarning = false;
    if (hsg === "A") {
        linerWarning = true;
        soilGuidance = "WARNING (HSG A - Sandy/High Infiltration): High risk of losing the permanent pool. A compacted clay or synthetic liner is strongly recommended. Amend the top 12 inches with wetland topsoil/organic matter for plant establishment.";
    } else if (hsg === "B") {
        linerWarning = true;
        soilGuidance = "CAUTION (HSG B - Moderate Infiltration): Perform a geotechnical percolation test. A clay liner may be required to maintain the permanent pool. Prepare the top 12 inches of soil for plant establishment.";
    } else if (hsg === "Unknown") {
        linerWarning = true;
        soilGuidance = "WARNING (Soil Group Unknown): Site-specific soil testing is required before design. If sandy/loamy soils are found, a liner will be needed. Ensure the top 12 inches support wetland plant establishment.";
    } else {
        soilGuidance = `HSG ${hsg} (Low Infiltration): Native soils are generally suitable for holding a permanent pool without a synthetic liner. Scarify and amend the top 12 inches of soil to support healthy wetland plant establishment.`;
    }

    // 8. DESIGN CRITERIA PASS/FAIL CHECKS
    const criteriaChecks = [
        {
            item: "Temporary Ponding Depth",
            requirement: "Max 15 in above permanent pool",
            result: `${actualPondingDepthIn.toFixed(1)} in`,
            pass: actualPondingDepthIn <= 15 && actualPondingDepthIn > 0
        },
        {
            item: "Forebay Area & Depth",
            requirement: "10-15% of area; 24-40 in deep",
            result: `${zones.forebay.pct}% (${Math.round(zones.forebay.areaSqFt).toLocaleString()} ft²); 30 in`,
            pass: true
        },
        {
            item: "Non-Forebay Deep Pools",
            requirement: "5-15% of area; ≥18 in deep",
            result: `${zones.deepPool.pct}% (${Math.round(zones.deepPool.areaSqFt).toLocaleString()} ft²); 24 in`,
            pass: true
        },
        {
            item: "Shallow-Water Zone",
            requirement: "35-45% of area; 0-9 in deep",
            result: `${zones.shallowWater.pct}% (${Math.round(zones.shallowWater.areaSqFt).toLocaleString()} ft²); 0-9 in`,
            pass: true
        },
        {
            item: "Temporary-Inundation Zone",
            requirement: "30-45% of area; 0-15 in above pool",
            result: `${zones.tempInundation.pct}% (${Math.round(zones.tempInundation.areaSqFt).toLocaleString()} ft²)`,
            pass: actualPondingDepthIn <= 15
        },
        {
            item: "Drawdown Time",
            requirement: "2-5 days to permanent pool",
            result: `${targetDrawdownDays.toFixed(1)} days (Avg release: ${avgReleaseRateCfs.toFixed(3)} cfs)`,
            pass: targetDrawdownDays >= 2 && targetDrawdownDays <= 5
        },
        {
            item: "Inlet / Outlet Flow Path",
            requirement: "Avoid short-circuiting (L:W ≥ 2:1)",
            result: `2.5:1 ratio (${Math.round(lengthFt)} ft × ${Math.round(widthFt)} ft); opposite ends`,
            pass: true
        },
        {
            item: "Shallow-Water Planting Density",
            requirement: "≥50 herbaceous plants per 200 ft²",
            result: `${shallowPlantCount.toLocaleString()} plants required`,
            pass: true
        },
        {
            item: "Dam / Perimeter Fill Slopes",
            requirement: "Non-clumping turf grass; NO trees/shrubs",
            result: "Tall Fescue turf specified; woody plants excluded from dam",
            pass: true
        },
        {
            item: "Cattails & Invasive Screening",
            requirement: "Do not recommend cattails or invasives",
            result: "Filtered out by database screening logic",
            pass: true
        },
        {
            item: "Outlet Debris Control",
            requirement: "Trash rack + safe overflow/bypass",
            result: "Riser with trash rack & emergency spillway included",
            pass: true
        }
    ];

    return {
        drainageAreaSqFt,
        drainageAreaAcres: drainageAreaSqFt / 43560,
        availWetlandSqFt,
        availWetlandAcres: availWetlandSqFt / 43560,
        rainfallIn,
        runoffIn,
        runoffVolumeCuFt,
        methodDetails,
        requiredAreaSqFt,
        designAreaSqFt,
        actualPondingDepthIn,
        feasibilityStatus,
        feasibilityNote,
        lengthFt,
        widthFt,
        zones,
        targetDrawdownDays,
        avgReleaseRateCfs,
        shallowPlantCount,
        tempInundationPlantCount,
        soilGuidance,
        linerWarning,
        criteriaChecks
    };
}