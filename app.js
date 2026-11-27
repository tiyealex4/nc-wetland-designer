// app.js
// Interactive Leaflet map, polygon area calculations (Turf.js), error handling, and results rendering.

// 1. INITIALIZE MAP CENTERED ON NORTH CAROLINA
const map = L.map("map").setView([35.5, -79.4], 7);

const streetMap = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19,
    attribution: "Tiles &copy; Esri"
});

const satellite = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19,
    attribution: "Tiles &copy; Esri"
});

const labels = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19,
    attribution: "Tiles &copy; Esri"
});

const satelliteWithLabels = L.layerGroup([satellite, labels]);

// Start on Street Map so cities and NC borders are easy to see
streetMap.addTo(map);

// Add toggle button in top-right corner of the map
L.control.layers({
    "Street Map": streetMap,
    "Satellite + Labels": satelliteWithLabels
}).addTo(map);

// Store drawn polygons and calculated values
let drainageLayer = null;
let wetlandLayer = null;
let activeDrawMode = null;
let activeDrawer = null;

let drainageAreaSqFt = 0;
let availWetlandSqFt = 0;
let siteLat = null;
let siteLon = null;
let nearestStation = null;

// 2. POLYGON DRAWING CONTROLS
function startDrawing(mode) {
    if (activeDrawer) {
        activeDrawer.disable();
    }
    activeDrawMode = mode;

    const color = mode === "drainage" ? "#2980b9" : "#27ae60";
    activeDrawer = new L.Draw.Polygon(map, {
        allowIntersection: false,
        showArea: true,
        shapeOptions: {
            color: color,
            fillColor: color,
            fillOpacity: 0.3
        }
    });
    activeDrawer.enable();
}

document.getElementById("btn-draw-drainage").addEventListener("click", () => startDrawing("drainage"));
document.getElementById("btn-draw-wetland").addEventListener("click", () => startDrawing("wetland"));

document.getElementById("btn-clear-map").addEventListener("click", () => {
    if (drainageLayer) map.removeLayer(drainageLayer);
    if (wetlandLayer) map.removeLayer(wetlandLayer);
    drainageLayer = null;
    wetlandLayer = null;
    drainageAreaSqFt = 0;
    availWetlandSqFt = 0;
    siteLat = null;
    siteLon = null;
    nearestStation = null;

    document.getElementById("readout-drainage").textContent = "Not drawn";
    document.getElementById("readout-wetland").textContent = "Not drawn";
    document.getElementById("readout-station").textContent = "Draw polygon in NC";
    document.getElementById("results-section").classList.add("hidden");
    hideError();
});

// Handle completed polygon
map.on(L.Draw.Event.CREATED, function (e) {
    const layer = e.layer;
    const geojson = layer.toGeoJSON();

    //Turf.js calculates area in square meters; convert to ft² (1 m² = 10.7639104 ft²)
    const areaSqMeters = turf.area(geojson);
    const areaSqFt = areaSqMeters * 10.7639104;
    const areaAcres = areaSqFt / 43560;

    // Get polygon centroid for NC location check & nearest NOAA station
    const centroid = turf.centroid(geojson);
    const lon = centroid.geometry.coordinates[0];
    const lat = centroid.geometry.coordinates [1];

    if (activeDrawMode === "drainage") {
        if (drainageLayer) map.removeLayer(drainageLayer);
        drainageLayer = layer.addTo(map);
        drainageAreaSqFt = areaSqFt;
        document.getElementById("readout-drainage").textContent =
            `${Math.round(areaSqFt).toLocaleString()} ft² (${areaAcres.toFixed(2)} ac)`;
    } else if (activeDrawMode === "wetland") {
        if (wetlandLayer) map.removeLayer(wetlandLayer);
        wetlandLayer = layer.addTo(map);
        availWetlandSqFt = areaSqFt;
        document.getElementById("readout-wetland").textContent =
            `${Math.round(areaSqFt).toLocaleString()} ft² (${areaAcres.toFixed(2)} ac)`;
    }

    siteLat = lat;
    siteLon = lon;

    if (isLocationInNC(lat, lon)) {
        nearestStation = getNearestRainfallStation(lat, lon);
        document.getElementById("readout-station").textContent = nearestStation.name;
        hideError();
    } else {
        nearestStation = null;
        document.getElementById("readout-station").textContent = "Outside North Carolina!";
        showError("Selected site appears to be outside North Carolina. Please draw your polygons within NC.");
    }
});

// 3. ERROR HANDLING HELPERS
function showError(msg) {
    const box = document.getElementById("error-box");
    box.textContent = msg;
    box.classList.remove("hidden");
}

function hideError() {
    const box = document.getElementById("error-box");
    box.textContent = "";
    box.classList.add("hidden");
}

// 4. RUN DESIGN CALCULATION & RENDER RESULTS
document.getElementById("btn-design").addEventListener("click", () => {
    hideError();

    // Validate inputs
    if (drainageAreaSqFt <= 0) {
        showError("Please draw the contributing drainage area polygon first.");
        return;
    }
    if (availWetlandSqFt <= 0) {
        showError("Please draw the available wetland area polygon first.");
        return;
    }
    if (!siteLat || !isLocationInNC(siteLat, siteLon)) {
        showError("Selected site is outside North Carolina. Please redraw polygons inside NC.");
        return;
    }

    const imperviousPct = parseFloat(document.getElementById("impervious-input").value);
    if (isNaN(imperviousPct) || imperviousPct < 0 || imperviousPct > 100) {
        showError("Please enter a valid Percent Impervious Area between 0 and 100.");
        return;
    }

    const stormKey = document.getElementById("storm-select").value;
    const stormLabel = document.getElementById("storm-select").selectedOptions[0].text;
    const method = document.getElementById("method-select").value;
    const hsg = document.getElementById("hsg-select").value;
    const rainfallIn = nearestStation.storms[stormKey];

    // Run engineering calculations from hydrology.js
    const results = designWetland({
        drainageAreaSqFt,
        availWetlandSqFt,
        rainfallIn,
        imperviousPct,
        hsg,
        method
    });

    renderResults(results, stormLabel);
});

function renderResults(r, stormLabel) {
    // Feasibility Banner
    const banner = document.getElementById("feasibility-banner");
    banner.className = "banner";
    if (r.feasibilityStatus === "Adequate") {
        banner.classList.add("banner-adequate");
    } else if (r.feasibilityStatus === "Marginal") {
        banner.classList.add("banner-marginal");
    } else {
        banner.classList.add("banner-toosmall");
    }
    banner.textContent = `Site Feasibility: ${r.feasibilityStatus.toUpperCase()} - ${r.feasibilityNote}`;

    // Site & Hydrology Summary
    document.getElementById("summary-hydrology").innerHTML = `
        <li><strong>Nearest NOAA Station:</strong> ${nearestStation.name}</li>
        <li><strong>Design Storm:</strong> ${stormLabel} (${r.rainfallIn.toFixed(2)} in)</li>
        <li><strong>Drainage Area:</strong> ${Math.round(r.drainageAreaSqFt).toLocaleString()} ft² (${r.drainageAreaAcres.toFixed(2)} ac)</li>
        <li><strong>Available Wetland Area:</strong> ${Math.round(r.availWetlandSqFt).toLocaleString()} ft² (${r.availWetlandAcres.toFixed(2)} ac)</li>
        <li><strong>Runoff Method:</strong> ${r.methodDetails}</li>
        <li><strong>Calculated Runoff Depth:</strong> ${r.runoffIn.toFixed(2)} in</li>
        <li><strong>Design Runoff Volume:</strong> ${Math.round(r.runoffVolumeCuFt).toLocaleString()} ft³</li>
        <li><strong>Minimum Required Wetland Area:</strong> ${Math.round(r.requiredAreaSqFt).toLocaleString()} ft²</li>
    `;

    // Layout & Outlet Concept
    document.getElementById("summary-layout").innerHTML = `
        <li><strong>Design Wetland Footprint:</strong> ${Math.round(r.designAreaSqFt).toLocaleString()} ft²</li>
        <li><strong>Suggested Dimensions (2.5:1 L:W):</strong> ~${Math.round(r.lengthFt)} ft long × ${Math.round(r.widthFt)} ft wide</li>
        <li><strong>Temporary Ponding Depth:</strong> ${r.actualPondingDepthIn.toFixed(1)} in (Max allowed: 15.0 in)</li>
        <li><strong>Target Drawdown Time:</strong> ${r.targetDrawdownDays.toFixed(1)} days (Avg release: ${r.avgReleaseRateCfs.toFixed(3)} cfs)</li>
        <li><strong>Inlet / Outlet Placement:</strong> Place inlet (into forebay) and outlet at opposite ends to maximize flow path and prevent short-circuiting.</li>
        <li><strong>Outlet Control:</strong> Drawdown orifice sized for 2–5 day release, fitted with a trash rack for debris control, plus a stabilized emergency overflow spillway.</li>
    `;

    // Soil & Liner Guidance
    document.getElementById("summary-soil").textContent = r.soilGuidance;

    // Wetland Zones Table
    document.getElementById("table-zones").innerHTML = `
        <tr>
            <td>Forebay</td>
            <td>${r.zones.forebay.pct}%</td>
            <td>${Math.round(r.zones.forebay.areaSqFt).toLocaleString()}</td>
            <td>${r.zones.forebay.depthDesc}</td>
        </tr>
        <tr>
            <td>Non-Forebay Deep Pools</td>
            <td>${r.zones.deepPool.pct}%</td>
            <td>${Math.round(r.zones.deepPool.areaSqFt).toLocaleString()}</td>
            <td>${r.zones.deepPool.depthDesc}</td>
        </tr>
        <tr>
            <td>Shallow-Water Zone</td>
            <td>${r.zones.shallowWater.pct}%</td>
            <td>${Math.round(r.zones.shallowWater.areaSqFt).toLocaleString()}</td>
            <td>${r.zones.shallowWater.depthDesc}</td>
        </tr>
        <tr>
            <td>Temporary-Inundation Zone</td>
            <td>${r.zones.tempInundation.pct}%</td>
            <td>${Math.round(r.zones.tempInundation.areaSqFt).toLocaleString()}</td>
            <td>${r.zones.tempInundation.depthDesc}</td>
        </tr>
    `;

    // Design Criteria Table
    document.getElementById("table-criteria").innerHTML = r.criteriaChecks.map(check => `
        <tr>
            <td>${check.item}</td>
            <td>${check.requirement}</td>
            <td>${check.result}</td>
            <td><span class="${check.pass ? "badge-pass" : "badge-fail"}">${check.pass ? "PASS" : "FAIL"}</span></td>
        </tr>
    `).join("");

    // Planting Quantities & Recommendations
    document.getElementById("planting-totals").innerHTML = `
        <strong>Minimum Required Shallow-Water Plants:</strong> ${r.shallowPlantCount.toLocaleString()} herbaceous plants (based on ≥50 plants per 200 ft²).<br>
        <strong>Recommended Temporary-Inundation Plants:</strong> ${r.tempInundationPlantCount.toLocaleString()} plants.<br>
        <em>Note: Cattails and NC-listed invasive species are automatically excluded by the plant database filter.</em>
    `;

    const zoneList = ["Deep Pool", "Shallow Water", "Temporary Inundation", "Dam / Perimeter Slope"];
    document.getElementById("plant-recommendations").innerHTML = zoneList.map(zoneName => {
        const plants = getRecommendedPlantsByZone(zoneName);
        const rows = plants.map(p => `
            <tr>
                <td><strong>${p.commonName}</strong><br><em>${p.scientificName}</em></td>
                <td>${p.nativeStatus}</td>
                <td>${p.depthRange}</td>
                <td>${p.ecologicalFunction} ${p.notes}</td>
            </tr>
        `).join("");

        return `
            <div class="plant-zone-group">
                <h4>${zoneName} Zone</h4>
                <table>
                    <thead>
                        <tr>
                            <th>Species</th>
                            <th>Status</th>
                            <th>Depth Range</th>
                            <th>Ecological Function &amp; Fit</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    }).join("");

    // Reveal results and scroll down
    const resultsSection = document.getElementById("results-section");
    resultsSection.classList.remove("hidden");
    resultsSection.scrollIntoView({behavior: "smooth" });
}

// 5. PRINT / SAVE AS PDF BUTTON
document.getElementById("btn-print").addEventListener("click", () => {
    window.print();
});