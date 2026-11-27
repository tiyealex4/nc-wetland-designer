// rainfall.js
// Source: NOAA Atlas 14 Point Precipitation Frequency Estimates (Volume 2, North Carolina)
// Values are 24-hour storm depths in inches.

const NC_RAINFALL_STATIONS = [
    {
        name: "Asheville (Mountains)",
        lat: 35.436,
        lon: -82.539,
        storms: {
            "1yr_24hr": 3.25,
            "2yr_24hr": 3.92,
            "10yr_24hr": 5.65,
            "wq_1in": 1.00
        }
    },
    {
        name: "Boone (High Country)",
        lat: 36.217,
        lon: -81.675,
        storms: {
            "1yr_24hr": 3.31,
            "2yr_24hr": 4.01,
            "10yr_24hr": 5.82,
            "wq_1in": 1.00
        }
    },
    {
        name: "Charlotte (Western Piedmont)",
        lat: 35.214,
        lon: -80.943,
        storms: {
            "1yr_24hr": 3.05,
            "2yr_24hr": 3.68,
            "10yr_24hr": 5.31,
            "wq_1in": 1.00
        }
    },
    {
        name: "Greensboro (Central Piedmont)",
        lat: 36.098,
        lon: -79.944,
        storms: {
            "1yr_24hr": 2.98,
            "2yr_24hr": 3.60,
            "10yr_24hr": 5.22,
            "wq_1in": 1.00
        }
    },
    {
        name: "Raleigh-Durham (Eastern Piedmont)",
        lat: 35.878,
        lon: -78.787,
        storms: {
            "1yr_24hr": 2.96,
            "2yr_24hr": 3.59,
            "10yr_24hr": 5.28,
            "wq_1in": 1.00
        }
    },
    {
        name: "Wilmington (Coastal Plain)",
        lat: 34.271,
        lon: -77.903,
        storms: {
            "1yr_24hr": 3.83,
            "2yr_24hr": 4.65,
            "10yr_24hr": 6.95,
            "wq_1in": 1.00
        }
    }
];

// Simple NC bounding box check for the required "out-of-state" error test
function isLocationInNC(lat, lon) {
    return lat >= 33.8 && lat <= 36.6 && lon >= -84.35 && lon <= -75.4;
}

// Finds the closest NOAA station to the user's drawn polygon centroid
function getNearestRainfallStation(lat, lon) {
    let nearest = NC_RAINFALL_STATIONS[0];
    let minDist = Infinity;

    NC_RAINFALL_STATIONS.forEach(station => {
        const dLat = lat - station.lat;
        const dLon = lon - station.lon;
        const dist = Math.sqrt(dLat * dLat + dLon * dLon);
        if (dist < minDist) {
            minDist = dist;
            nearest = station;
        }
    });

    return nearest;
}