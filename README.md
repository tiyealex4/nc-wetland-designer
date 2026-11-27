# NC Constructed Stormwater Wetland Design Assistant

**BIOE 434: Ecological Engineering — Fall 2026 Semester Project**

A web-based preliminary design tool for constructed stormwater wetlands in North Carolina. Users can select a real site on an interactive map, draw drainage and available wetland polygons, and generate a complete preliminary design—including runoff volume, wetland sizing, zone breakdowns, drawdown time, NC design criteria pass/fail checks, native plant recommendations, and maintenance guidance.

## Live Application
* **Live Website:** [https://tiyealex4.github.io/nc-wetland-designer/](https://tiyealex4.github.io/nc-wetland-designer/)
* **Repository:** [https://github.com/tiyealex4/nc-wetland-designer](https://github.com/tiyealex4/nc-wetland-designer)

---

## How to Use
1. **Locate a Site:** Use the interactive map (Street Map or Satellite + Labels view) to zoom into a site in North Carolina.
2. **Draw Polygons:** Click **Draw Drainage Area** to outline the contributing watershed, then click **Draw Wetland Area** to outline the space available for the wetland. Areas (ft² and acres) and the nearest NOAA rainfall station are calculated automatically.
3. **Enter Site Parameters:** Select the design storm, runoff calculation method (Simple Method or NRCS Curve Number), percent impervious area (0–100%), and Hydrologic Soil Group (A, B, C, D, or Unknown).
4. **Generate & Export:** Click **Design Wetland** to view the full design summary, pass/fail checks, and planting plan. Click **Print / Save as PDF** to export a formatted copy.

---

## Project Architecture
The application is built with vanilla HTML, CSS, and JavaScript for static hosting on GitHub Pages:

| File | Responsibility |
| :--- | :--- |
| `index.html` | Page layout, input controls, map container, and printable results dashboard |
| `style.css` | Responsive styling, feasibility banners, pass/fail badges, and `@media print` rules |
| `rainfall.js` | NOAA Atlas 14 24-hour storm lookup table for 6 NC stations and NC boundary validation |
| `plants.js` | 18-species NC wetland plant database with zone tags and invasive/cattail exclusion filter |
| `hydrology.js` | Simple Method and NRCS CN runoff equations, wetland sizing, zone splits, planting counts, soil/liner logic, and NC criteria checks |
| `app.js` | Leaflet.js map initialization, Esri basemap switcher, Leaflet.draw polygon tools, Turf.js area/centroid calculations, error handling, and DOM rendering |

---

## Engineering Methods & NC Design Criteria
* **Runoff Volume:**
  * *NC DEQ Simple Method:* $R_v = 0.05 + 0.009 \times I$, $V_r = (P/12) \times R_v \times A_{\text{drainage}}$
  * *NRCS Curve Number (CN):* Area-weighted composite CN combining impervious area ($CN = 98$) and pervious area based on HSG ($A=39, B=61, C=74, D=80$, Unknown $=74$).
* **Wetland Sizing & Feasibility:** Minimum surface area is governed by the 15-inch (1.25 ft) maximum temporary ponding depth ($A_{\text{req}} = V_r / 1.25$). Sites are flagged as **Adequate**, **Marginal**, or **Too Small**.
* **Layout & Zones:** Uses a 2.5:1 length-to-width ratio with opposite inlet/outlet placement to prevent short-circuiting. Zone areas sum to 100% within NC criteria:
  * Forebay: 12% (30 in below permanent pool)
  * Non-Forebay Deep Pools: 10% (24 in below permanent pool)
  * Shallow-Water Zone: 40% (0–9 in below permanent pool)
  * Temporary-Inundation Zone: 38% (0–15 in above permanent pool)
* **Drawdown & Outlet:** Targets a 3-day drawdown (within the 2–5 day requirement) with a trash rack and emergency overflow spillway.
* **Planting & Soil Rules:** Calculates shallow-water planting quantities at $\ge 50$ herbaceous plants per 200 ft², requires non-clumping turf grass on dam/perimeter fill slopes (no woody species), issues liner warnings for HSG A, B, and Unknown soils, and automatically excludes cattails (*Typha latifolia*) and NC-listed invasives (*Phragmites australis*).

---

## Testing & Validation
The tool was verified against five test cases prior to deployment:
1. **Typical NC Site:** Greensboro site (1.97 ac drainage, 0.46 ac wetland, 45% impervious, HSG C, 1-yr 24-hr storm) returned **ADEQUATE** with all 11 criteria passing.
2. **Manual Calculation Check:** Hand-verified Simple Method runoff volume (9,680 ft³), minimum wetland area (7,744 ft²), and shallow-water plant count (969 plants) against tool outputs.
3. **Insufficient-Site Test:** Reduced available wetland area to 2,745 ft² and confirmed the **TOO SMALL** warning (short by 4,999 ft²; 42.3 in ponding depth).
4. **Design-Criteria Pass/Fail Test:** Verified that exceeding 15 in ponding depth flips **Temporary Ponding Depth** and **Temporary-Inundation Zone** to **FAIL**.
5. **Error Handling Test:** Confirmed that out-of-state polygons and out-of-range impervious values (e.g., 150%) are blocked with clear error messages.

---

## Data Sources & Libraries
* **Rainfall Data:** NOAA Atlas 14 Point Precipitation Frequency Estimates (Volume 2, North Carolina)
* **Design Standards:** NC DEQ Stormwater Design Manual (Part C-4: Stormwater Wetland)
* **Plant Data:** NC State Extension Plant Toolbox & North Carolina Invasive Plant Council (NC-IPC)
* **Mapping & GIS Libraries:** Leaflet.js, Leaflet.draw, Turf.js, and Esri ArcGIS Basemaps

---

## Team Contributions
* **Hydrology & Engineering Lead:** [Samone Toney]
* **GIS & Site Lead:** [Jaya Alexander]
* **Ecology & Plant Lead:** [Andrianna Grimes]
* **Website & Testing Lead:** [Jaya Alexander]

---

## Disclaimer
This tool generates a preliminary educational design based on public rainfall data and NC DEQ stormwater wetland guidelines. It is **not** a construction-ready engineering design. Actual construction requires a professional site survey, geotechnical and soil investigation, groundwater evaluation, permitting, and sealed engineering plans.
