
 // =================================
 // GROUND STATION NETWORK
 // =================================

const groundStations = [
    {
        id: "GS-01",
        name: "Hyderabad",
        angle: 0.5,
        status: document.getElementById("gsStatus1"),
        satellite: document.getElementById("gsSatellite1"),
        elevationDisplay: document.getElementById("gsElevation1"),
        qualityDisplay: document.getElementById("gsQuality1"),
        signalFill: document.getElementById("gsSignalFill1"),
        elevation: 0,
        quality: 0,
        visibleSatellites: []
    },
    {
        id: "GS-02",
        name: "London",
        angle: 2.5,
        status: document.getElementById("gsStatus2"),
        satellite: document.getElementById("gsSatellite2"),
        elevationDisplay: document.getElementById("gsElevation2"),
        qualityDisplay: document.getElementById("gsQuality2"),
        signalFill: document.getElementById("gsSignalFill2"),
        elevation: 0,
        quality: 0,
        visibleSatellites: []
    },
    {
        id: "GS-03",
        name: "Singapore",
        angle: 4.5,
        status: document.getElementById("gsStatus3"),
        satellite: document.getElementById("gsSatellite3"),
        elevationDisplay: document.getElementById("gsElevation3"),
        qualityDisplay: document.getElementById("gsQuality3"),
        signalFill: document.getElementById("gsSignalFill3"),
        elevation: 0,
        quality: 0,
        visibleSatellites: []
    }
];

// =================================
// NETWORK OVERVIEW ELEMENTS
// =================================

const activeStationCount =
    document.getElementById("activeStationCount");

const bestStationName =
    document.getElementById("bestStationName");

const bestStationQuality =
    document.getElementById("bestStationQuality");

const satelliteCoverageCount =
    document.getElementById("satelliteCoverageCount");

// =================================
// UPDATE SIGNAL BAR
// =================================

function updateStationSignalBar(station) {

    const fill = station.signalFill;

    fill.style.width = station.quality + "%";

    fill.classList.remove("weak", "fair", "good");

    if (station.quality >= 70) {

        fill.classList.add("good");

    } else if (station.quality >= 40) {

        fill.classList.add("fair");

    } else {

        fill.classList.add("weak");

    }

}

// =================================
// UPDATE NETWORK OVERVIEW
// =================================

function updateNetworkOverview() {

    const activeStations = groundStations.filter(station =>
        station.status.textContent === "ACTIVE"
    );

    activeStationCount.textContent =
        activeStations.length + " / " + groundStations.length;

    // Find the strongest active station
    if (activeStations.length > 0) {

        const bestStation = activeStations.reduce((best, current) =>
            current.quality > best.quality ? current : best
        );

        bestStationName.textContent =
            bestStation.id + " — " + bestStation.name;

        bestStationQuality.textContent =
            bestStation.quality + "% signal quality";

    } else {

        bestStationName.textContent = "--";
        bestStationQuality.textContent = "No active connection";

    }

    // Count unique satellites with ground station connections
    const coveredSatellites = new Set(
        activeStations.map(station =>
            station.satellite.textContent
        )
    );

    satelliteCoverageCount.textContent =
        coveredSatellites.size + " / 3";

}

// =================================
// UPDATE SATELLITE COVERAGE MATRIX
// =================================

function updateCoverageMatrix() {

    groundStations.forEach((station, stationIndex) => {

        station.visibleSatellites.forEach((satelliteId, satelliteIndex) => {

            const satelliteNumber = Number(
                satelliteId.replace("SAT-", "")
            );

            const stationNumber = stationIndex + 1;

            const cellId =
                "coverage" + satelliteNumber + "GS" + stationNumber;

            const cell = document.getElementById(cellId);

            if (!cell) return;

            cell.textContent = "VISIBLE";

            cell.classList.remove("not-visible");
            cell.classList.add("visible");

        });

    });

    // Mark all other combinations as not visible
    for (let satelliteNumber = 1; satelliteNumber <= 3; satelliteNumber++) {

        for (let stationNumber = 1; stationNumber <= 3; stationNumber++) {

            const cellId =
                "coverage" + satelliteNumber + "GS" + stationNumber;

            const cell = document.getElementById(cellId);

            if (!cell) continue;

            const satelliteId = "SAT-0" + satelliteNumber;

            const station = groundStations[stationNumber - 1];

            if (!station.visibleSatellites.includes(satelliteId)) {

                cell.textContent = "—";

                cell.classList.remove("visible");
                cell.classList.add("not-visible");

            }

        }

    }

}

// =================================
// UPDATE GROUND STATIONS
// =================================

function updateGroundStations() {

    const satellites = window.missionControl.getSatellitePositions();
    const earthRotation = window.missionControl.getEarthRotation();
    const earthRadius = window.missionControl.getEarthRadius();
    const center = window.missionControl.getCanvasCenter();

    groundStations.forEach(station => {

        const angle = station.angle + earthRotation;

        const stationX = Math.cos(angle) * earthRadius;
        const stationY = Math.sin(angle) * earthRadius;

        const normalX = Math.cos(angle);
        const normalY = Math.sin(angle);

        let bestSatellite = null;
        let bestElevation = -1;

        // Reset visibility information
        station.visibleSatellites = [];

        satellites.forEach(satellite => {

            const satelliteX = satellite.x - center.x;
            const satelliteY = satellite.y - center.y;

            const dx = satelliteX - stationX;
            const dy = satelliteY - stationY;

            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance === 0) return;

            const dotProduct = dx * normalX + dy * normalY;

            const elevationRadians = Math.asin(
                Math.max(-1, Math.min(1, dotProduct / distance))
            );

            const elevationDegrees =
                elevationRadians * (180 / Math.PI);

            // Record every satellite above the station's horizon
            if (elevationDegrees > 0) {

                station.visibleSatellites.push(satellite.id);

            }

            // Find the station's strongest visible satellite
            if (
                elevationDegrees > 0 &&
                elevationDegrees > bestElevation
            ) {

                bestElevation = elevationDegrees;
                bestSatellite = satellite;

            }

        });

        // -----------------------------
        // STATION IS CONNECTED
        // -----------------------------

        if (bestSatellite) {

            station.elevation = bestElevation;

            station.quality = Math.round(
                Math.min(100, (bestElevation / 90) * 100)
            );

            station.status.textContent = "ACTIVE";
            station.status.style.color = "#55dca5";

            station.satellite.textContent = bestSatellite.id;

            station.elevationDisplay.textContent =
                station.elevation.toFixed(1) + "°";

            station.qualityDisplay.textContent =
                station.quality + "%";

            updateStationSignalBar(station);

        }

        // -----------------------------
        // STATION IS DISCONNECTED
        // -----------------------------

        else {

            station.elevation = 0;
            station.quality = 0;

            station.status.textContent = "OUT OF RANGE";
            station.status.style.color = "#ef4444";

            station.satellite.textContent = "--";
            station.elevationDisplay.textContent = "--";
            station.qualityDisplay.textContent = "--";

            updateStationSignalBar(station);

        }

    });

    // Refresh dashboard information
    updateNetworkOverview();

    // Refresh satellite visibility matrix
    updateCoverageMatrix();

}

// =================================
// SHARE STATION DATA WITH OTHER FILES
// =================================

window.groundStationNetwork = {

    getStations() {

        const center = window.missionControl.getCanvasCenter();
        const earthRadius = window.missionControl.getEarthRadius();
        const earthRotation = window.missionControl.getEarthRotation();

        return groundStations.map(station => {

            const angle = station.angle + earthRotation;

            return {
                id: station.id,
                name: station.name,

                x: center.x + Math.cos(angle) * earthRadius,
                y: center.y + Math.sin(angle) * earthRadius,

                active: station.status.textContent === "ACTIVE",

                connectedSatellite: station.satellite.textContent,

                elevation: station.elevation,
                quality: station.quality,

                visibleSatellites: [...station.visibleSatellites]

            };

        });

    }

};

// =================================
// INITIALIZE AND REFRESH
// =================================

updateGroundStations();

setInterval(updateGroundStations, 500);
