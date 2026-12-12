
// =================================
// DOM ELEMENTS
// =================================

const canvas = document.getElementById("space");
const ctx = canvas.getContext("2d");

// Controls
const altitudeSlider = document.getElementById("altitude");
const speedSlider = document.getElementById("speed");
const satelliteSelect = document.getElementById("satelliteSelect");
const scenarioSelect = document.getElementById("scenarioSelect");

const altitudeValue = document.getElementById("altitudeValue");
const speedValue = document.getElementById("speedValue");

// Scenario Overview
const overviewScenario = document.getElementById("overviewScenario");
const overviewSatelliteCount = document.getElementById("overviewSatelliteCount");
const overviewAltitudeRange = document.getElementById("overviewAltitudeRange");

const overviewSat1 = document.getElementById("overviewSat1");
const overviewSat2 = document.getElementById("overviewSat2");
const overviewSat3 = document.getElementById("overviewSat3");

// Mission Analytics
const analyticsAverageAltitude = document.getElementById("analyticsAverageAltitude");
const analyticsAverageVelocity = document.getElementById("analyticsAverageVelocity");
const analyticsHighestSatellite = document.getElementById("analyticsHighestSatellite");
const analyticsLowestSatellite = document.getElementById("analyticsLowestSatellite");
const analyticsElapsedTime = document.getElementById("analyticsElapsedTime");

// Report Export
const exportReportButton = document.getElementById("exportReport");
const exportStatus = document.getElementById("exportStatus");

// Live telemetry
const orbitalSpeedDisplay = document.getElementById("orbitalSpeed");
const periodDisplay = document.getElementById("period");
const statusDisplay = document.getElementById("status");
const missionTimeDisplay = document.getElementById("missionTime");

// Satellite intelligence
const satelliteIdDisplay = document.getElementById("satelliteId");
const positionXDisplay = document.getElementById("positionX");
const positionYDisplay = document.getElementById("positionY");
const satAltitudeDisplay = document.getElementById("satAltitude");
const satVelocityDisplay = document.getElementById("satVelocity");
const satPeriodDisplay = document.getElementById("satPeriod");
const satStatusDisplay = document.getElementById("satStatus");

// Buttons
const pauseButton = document.getElementById("pause");
const resetButton = document.getElementById("reset");

// Event log elements
const eventList = document.getElementById("eventList");
const clearLogButton = document.getElementById("clearLog");

// =================================
// PHYSICS CONSTANTS
// =================================

const earthRadius = 60;
const earthRadiusKm = 6371;
const mu = 398600.4418;
const timeScale = 600;
const maxTrailPoints = 100;

// =================================
// SIMULATION STATE
// =================================

let paused = false;
let missionSeconds = 0;
let lastFrameTime = null;
let selectedSatelliteIndex = 0;
let earthRotation = 0;

let canvasWidth = 0;
let canvasHeight = 0;

// Original satellite settings
const initialSatelliteStates = [
    { altitude: 400, angle: 0, speed: 1 },
    { altitude: 2000, angle: 2, speed: 1 },
    { altitude: 5000, angle: 4, speed: 1 }
];

// Mission scenario configurations
const missionPresets = {
    LEO: {
        name: "LEO",
        altitudes: [400, 600, 800]
    },

    MEO: {
        name: "MEO",
        altitudes: [2000, 10000, 20000]
    },

    GEO: {
        name: "GEO",
        altitudes: [35786, 35786, 35786]
    }
};

// Satellite data
const satellites = [
    {
        id: "SAT-01",
        altitude: 400,
        angle: 0,
        speed: 1,
        color: "#ffca55",
        trail: []
    },
    {
        id: "SAT-02",
        altitude: 2000,
        angle: 2,
        speed: 1,
        color: "#55c8ff",
        trail: []
    },
    {
        id: "SAT-03",
        altitude: 5000,
        angle: 4,
        speed: 1,
        color: "#e78bff",
        trail: []
    }
];

// =================================
// UNIFIED EVENT LOG SYSTEM
// =================================

function getMissionTimestamp() {
    const totalSeconds = Math.floor(missionSeconds);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return (
        String(hours).padStart(2, "0") + ":" +
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0")
    );
}

function logEvent(message, type = "INFO") {
    if (!eventList) return;

    const listItem = document.createElement("li");

    const time = document.createElement("span");
    time.className = "event-time";
    time.textContent = getMissionTimestamp();

    const description = document.createElement("span");
    description.className = "event-message";
    description.textContent = message;

    const eventColors = {
        INFO: "#55c8ff",
        WARNING: "#facc15",
        CRITICAL: "#ef4444",
        RECOVERED: "#55dca5"
    };

    listItem.style.borderLeft =
        "3px solid " + (eventColors[type] || eventColors.INFO);

    listItem.style.paddingLeft = "10px";
    listItem.dataset.type = type;

    listItem.appendChild(time);
    listItem.appendChild(description);

    eventList.prepend(listItem);

    while (eventList.children.length > 30) {
        eventList.removeChild(eventList.lastElementChild);
    }
}

// Clear the entire event log
clearLogButton.addEventListener("click", () => {
    eventList.innerHTML = "";
});

// =================================
// SCENARIO OVERVIEW
// =================================

function updateScenarioOverview() {

    const altitudes = satellites.map(satellite => satellite.altitude);

    const minimumAltitude = Math.min(...altitudes);
    const maximumAltitude = Math.max(...altitudes);

    const selectedOption =
        scenarioSelect.options[scenarioSelect.selectedIndex];

    overviewScenario.textContent = selectedOption
        ? selectedOption.textContent
        : "Custom Configuration";

    overviewSatelliteCount.textContent = satellites.length;

    overviewAltitudeRange.textContent =
        minimumAltitude.toLocaleString("en-IN") +
        " - " +
        maximumAltitude.toLocaleString("en-IN") +
        " km";

    overviewSat1.textContent =
        satellites[0].altitude.toLocaleString("en-IN");

    overviewSat2.textContent =
        satellites[1].altitude.toLocaleString("en-IN");

    overviewSat3.textContent =
        satellites[2].altitude.toLocaleString("en-IN");
}

// =================================
// MISSION ANALYTICS
// =================================

function updateMissionAnalytics() {

    const totalAltitude = satellites.reduce(
        (sum, satellite) => sum + satellite.altitude,
        0
    );

    const averageAltitude = totalAltitude / satellites.length;

    const totalVelocity = satellites.reduce(
        (sum, satellite) => sum + getOrbitData(satellite).velocity,
        0
    );

    const averageVelocity = totalVelocity / satellites.length;

    const highestSatellite = satellites.reduce(
        (highest, satellite) =>
            satellite.altitude > highest.altitude
                ? satellite
                : highest
    );

    const lowestSatellite = satellites.reduce(
        (lowest, satellite) =>
            satellite.altitude < lowest.altitude
                ? satellite
                : lowest
    );

    analyticsAverageAltitude.textContent =
        averageAltitude.toLocaleString("en-IN", {
            maximumFractionDigits: 0
        }) + " km";

    analyticsAverageVelocity.textContent =
        averageVelocity.toFixed(2) + " km/s";

    analyticsHighestSatellite.textContent =
        highestSatellite.id + " (" +
        highestSatellite.altitude.toLocaleString("en-IN") +
        " km)";

    analyticsLowestSatellite.textContent =
        lowestSatellite.id + " (" +
        lowestSatellite.altitude.toLocaleString("en-IN") +
        " km)";

    analyticsElapsedTime.textContent = getMissionTimestamp();
}

// =================================
// MISSION REPORT GENERATION
// =================================

// Escape values so they remain valid CSV fields.
function escapeCSV(value) {
    const safeValue = String(value ?? "");

    return '"' + safeValue.replace(/"/g, '""') + '"';
}

// Build and download the mission report.
function exportMissionReport() {

    const rows = [];

    // CSV column headings
    rows.push([
        "Record Type",
        "ID",
        "Metric",
        "Value",
        "Unit",
        "Status"
    ]);

    // Mission information
    const selectedOption =
        scenarioSelect.options[scenarioSelect.selectedIndex];

    const scenarioName = selectedOption
        ? selectedOption.textContent
        : "Custom Configuration";

    rows.push([
        "MISSION",
        "MISSION-01",
        "Scenario",
        scenarioName,
        "",
        paused ? "PAUSED" : "ACTIVE"
    ]);

    rows.push([
        "MISSION",
        "MISSION-01",
        "Runtime",
        getMissionTimestamp(),
        "HH:MM:SS",
        ""
    ]);

    rows.push([
        "MISSION",
        "MISSION-01",
        "Total Satellites",
        satellites.length,
        "",
        ""
    ]);

    // Satellite information
    satellites.forEach(satellite => {

        const orbitData = getOrbitData(satellite);

        rows.push([
            "SATELLITE",
            satellite.id,
            "Altitude",
            satellite.altitude,
            "km",
            ""
        ]);

        rows.push([
            "SATELLITE",
            satellite.id,
            "Orbital Velocity",
            orbitData.velocity.toFixed(3),
            "km/s",
            ""
        ]);

        rows.push([
            "SATELLITE",
            satellite.id,
            "Orbital Period",
            (orbitData.period / 60).toFixed(2),
            "minutes",
            ""
        ]);

        rows.push([
            "SATELLITE",
            satellite.id,
            "Simulation Speed",
            satellite.speed,
            "x",
            ""
        ]);
    });

    // Average mission analytics
    const averageAltitude =
        satellites.reduce(
            (sum, satellite) => sum + satellite.altitude,
            0
        ) / satellites.length;

    const averageVelocity =
        satellites.reduce(
            (sum, satellite) =>
                sum + getOrbitData(satellite).velocity,
            0
        ) / satellites.length;

    rows.push([
        "ANALYTICS",
        "MISSION-01",
        "Average Altitude",
        averageAltitude.toFixed(2),
        "km",
        ""
    ]);

    rows.push([
        "ANALYTICS",
        "MISSION-01",
        "Average Orbital Velocity",
        averageVelocity.toFixed(3),
        "km/s",
        ""
    ]);

    // Ground station information
    if (window.groundStationNetwork) {

        const stations = window.groundStationNetwork.getStations();

        stations.forEach(station => {

            rows.push([
                "GROUND STATION",
                station.id,
                "Connected Satellite",
                station.connectedSatellite || "None",
                "",
                station.active ? "ACTIVE" : "INACTIVE"
            ]);

            rows.push([
                "GROUND STATION",
                station.id,
                "Signal Quality",
                station.quality ?? "N/A",
                "%",
                ""
            ]);

            rows.push([
                "GROUND STATION",
                station.id,
                "Elevation",
                station.elevationDegrees ?? "N/A",
                "degrees",
                ""
            ]);
        });

    } else {

        rows.push([
            "GROUND STATION",
            "NETWORK",
            "Availability",
            "Not initialized",
            "",
            "UNAVAILABLE"
        ]);
    }

    // Convert rows into CSV text
    const csvContent = rows
        .map(row => row.map(escapeCSV).join(","))
        .join("\r\n");

    // Add UTF-8 BOM for spreadsheet compatibility
    const csvFile = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    // Create a temporary download link
    const downloadURL = URL.createObjectURL(csvFile);

    const downloadLink = document.createElement("a");

    const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, "-");

    downloadLink.href = downloadURL;
    downloadLink.download = "mission-report-" + timestamp + ".csv";

    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);

    URL.revokeObjectURL(downloadURL);

    // Update the dashboard
    exportStatus.textContent = "Mission report exported successfully.";

    logEvent("Mission report exported");

}

// Export button listener
exportReportButton.addEventListener("click", exportMissionReport);

// =================================
// STARS
// =================================

let stars = [];

function createStars() {
    stars = [];

    for (let i = 0; i < 100; i++) {
        stars.push({
            x: Math.random() * canvasWidth,
            y: Math.random() * canvasHeight,
            radius: Math.random() * 1.5,
            opacity: Math.random() * 0.7 + 0.2
        });
    }
}

// =================================
// CANVAS RESIZING
// =================================

function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvasWidth = rect.width;
    canvasHeight = rect.height;

    canvas.width = canvasWidth * dpr;
    canvas.height = canvasHeight * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    satellites.forEach(satellite => {
        satellite.trail = [];
    });

    createStars();

    lastFrameTime = null;
}

// =================================
// ORBITAL CALCULATIONS
// =================================

function getOrbitData(satellite) {
    const orbitalRadius = earthRadiusKm + satellite.altitude;

    const velocity = Math.sqrt(mu / orbitalRadius);

    const period =
        2 * Math.PI *
        Math.sqrt(Math.pow(orbitalRadius, 3) / mu);

    return {
        velocity,
        period,
        orbitalRadius
    };
}

function getVisualOrbitRadius(satellite) {
    const maxAltitude = 40000;
    const minRadius = earthRadius + 30;

    const maxRadius =
        Math.min(canvasWidth, canvasHeight) / 2 - 20;

    const availableRadius = maxRadius - minRadius;

    return minRadius +
        (satellite.altitude / maxAltitude) * availableRadius;
}

// =================================
// MISSION CONTROL DATA INTERFACE
// =================================

window.missionControl = {

    getSatellitePositions() {
        const centerX = canvasWidth / 2;
        const centerY = canvasHeight / 2;

        return satellites.map(satellite => {
            const radius = getVisualOrbitRadius(satellite);

            return {
                id: satellite.id,
                x: centerX + Math.cos(satellite.angle) * radius,
                y: centerY + Math.sin(satellite.angle) * radius
            };
        });
    },

    getEarthRotation() {
        return earthRotation;
    },

    getEarthRadius() {
        return earthRadius;
    },

    getCanvasCenter() {
        return {
            x: canvasWidth / 2,
            y: canvasHeight / 2
        };
    },

    logEvent(message, type = "INFO") {
        logEvent(message, type);
    }

};

// =================================
// TELEMETRY
// =================================

function calculateOrbit() {
    const satellite = satellites[selectedSatelliteIndex];
    const orbitData = getOrbitData(satellite);

    altitudeValue.textContent = satellite.altitude;
    speedValue.textContent = satellite.speed;

    orbitalSpeedDisplay.textContent =
        orbitData.velocity.toFixed(2);

    periodDisplay.textContent =
        (orbitData.period / 60).toFixed(1);

    statusDisplay.textContent = paused ? "PAUSED" : "ACTIVE";

    satelliteIdDisplay.textContent = satellite.id;

    satAltitudeDisplay.textContent = satellite.altitude;

    satVelocityDisplay.textContent =
        orbitData.velocity.toFixed(2);

    satPeriodDisplay.textContent =
        (orbitData.period / 60).toFixed(1);

    satStatusDisplay.textContent =
        paused ? "PAUSED" : "OPERATIONAL";

    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;

    const radius = getVisualOrbitRadius(satellite);

    const x = centerX + Math.cos(satellite.angle) * radius;
    const y = centerY + Math.sin(satellite.angle) * radius;

    positionXDisplay.textContent = x.toFixed(0);
    positionYDisplay.textContent = y.toFixed(0);
}

// =================================
// SATELLITE SELECTION
// =================================

function selectSatellite(index) {
    if (index < 0 || index >= satellites.length) return;

    const previousIndex = selectedSatelliteIndex;

    selectedSatelliteIndex = index;

    const satellite = satellites[index];

    satelliteSelect.value = index;
    altitudeSlider.value = satellite.altitude;
    speedSlider.value = satellite.speed;

    calculateOrbit();

    if (previousIndex !== index) {
        logEvent(satellite.id + " selected");
    }
}

// =================================
// MISSION SCENARIO PRESETS
// =================================

function applyMissionPreset(presetName) {
    const preset = missionPresets[presetName];

    if (!preset) return;

    satellites.forEach((satellite, index) => {
        satellite.altitude = preset.altitudes[index];
        satellite.speed = 1;
        satellite.angle = initialSatelliteStates[index].angle;
        satellite.trail = [];
    });

    selectSatellite(selectedSatelliteIndex);

    updateScenarioOverview();
    updateMissionAnalytics();

    logEvent(preset.name + " mission scenario loaded");

    calculateOrbit();
}

// =================================
// DRAW STARS
// =================================

function drawStars() {
    stars.forEach(star => {
        ctx.beginPath();

        ctx.arc(
            star.x,
            star.y,
            star.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.fill();
    });
}

// =================================
// DRAW EARTH
// =================================

function drawEarth() {
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;

    ctx.save();

    ctx.beginPath();
    ctx.arc(centerX, centerY, earthRadius, 0, Math.PI * 2);
    ctx.clip();

    // Ocean gradient
    const oceanGradient = ctx.createRadialGradient(
        centerX - 20,
        centerY - 25,
        5,
        centerX,
        centerY,
        earthRadius
    );

    oceanGradient.addColorStop(0, "#4c9bd8");
    oceanGradient.addColorStop(0.6, "#17649e");
    oceanGradient.addColorStop(1, "#092d59");

    ctx.fillStyle = oceanGradient;

    ctx.fillRect(
        centerX - earthRadius,
        centerY - earthRadius,
        earthRadius * 2,
        earthRadius * 2
    );

    // Rotating landmasses
    ctx.save();

    ctx.translate(centerX, centerY);
    ctx.rotate(earthRotation);

    ctx.fillStyle = "#4d9b67";
    ctx.strokeStyle = "#276b4c";
    ctx.lineWidth = 1;

    // Continent 1
    ctx.beginPath();
    ctx.moveTo(-35, -35);
    ctx.lineTo(-10, -48);
    ctx.lineTo(5, -35);
    ctx.lineTo(0, -15);
    ctx.lineTo(-15, -5);
    ctx.lineTo(-30, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Continent 2
    ctx.beginPath();
    ctx.moveTo(5, -35);
    ctx.lineTo(35, -30);
    ctx.lineTo(45, -10);
    ctx.lineTo(25, 0);
    ctx.lineTo(10, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Continent 3
    ctx.beginPath();
    ctx.moveTo(-20, 5);
    ctx.lineTo(0, 0);
    ctx.lineTo(15, 15);
    ctx.lineTo(5, 40);
    ctx.lineTo(-10, 48);
    ctx.lineTo(-25, 25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Continent 4
    ctx.beginPath();
    ctx.moveTo(25, 10);
    ctx.lineTo(45, 20);
    ctx.lineTo(35, 38);
    ctx.lineTo(15, 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // Night-side shading
    const nightGradient = ctx.createLinearGradient(
        centerX - earthRadius,
        centerY,
        centerX + earthRadius,
        centerY
    );

    nightGradient.addColorStop(0, "rgba(0, 0, 0, 0)");
    nightGradient.addColorStop(0.5, "rgba(0, 0, 20, 0.1)");
    nightGradient.addColorStop(1, "rgba(0, 0, 20, 0.65)");

    ctx.fillStyle = nightGradient;

    ctx.fillRect(
        centerX - earthRadius,
        centerY - earthRadius,
        earthRadius * 2,
        earthRadius * 2
    );

    ctx.restore();

    // Atmospheric glow
    ctx.beginPath();
    ctx.arc(centerX, centerY, earthRadius + 3, 0, Math.PI * 2);

    ctx.strokeStyle = "rgba(65, 170, 255, 0.55)";
    ctx.lineWidth = 5;
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#238bff";
    ctx.stroke();

    ctx.shadowBlur = 0;
}

// =================================
// ORBIT PATHS
// =================================

function drawOrbitPaths() {
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;

    satellites.forEach(satellite => {
        const radius = getVisualOrbitRadius(satellite);

        ctx.beginPath();

        ctx.arc(
            centerX,
            centerY,
            radius,
            0,
            Math.PI * 2
        );

        ctx.strokeStyle = satellite.color + "55";
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
    });
}

// =================================
// DRAW GROUND STATION CONNECTIONS
// =================================

function drawGroundStationConnections() {
    if (!window.groundStationNetwork) return;

    const stations = window.groundStationNetwork.getStations();
    const satellitePositions = window.missionControl.getSatellitePositions();

    stations.forEach(station => {
        if (!station.active) return;

        const satellite = satellitePositions.find(
            sat => sat.id === station.connectedSatellite
        );

        if (!satellite) return;

        ctx.beginPath();

        ctx.moveTo(station.x, station.y);
        ctx.lineTo(satellite.x, satellite.y);

        ctx.strokeStyle = "#55dca5";
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.8;

        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.globalAlpha = 1;
    });
}

// =================================
// DRAW GROUND STATION MARKERS
// =================================

function drawGroundStationMarkers() {
    if (!window.groundStationNetwork) return;

    const stations = window.groundStationNetwork.getStations();

    stations.forEach(station => {
        ctx.beginPath();

        ctx.arc(
            station.x,
            station.y,
            6,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = station.active ? "#55dca5" : "#ef4444";
        ctx.fill();

        ctx.beginPath();

        ctx.arc(
            station.x,
            station.y,
            2,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#ffffff";
        ctx.fill();

        ctx.font = "10px Arial";
        ctx.fillStyle = "#ffffff";

        ctx.fillText(
            station.id,
            station.x + 9,
            station.y - 8
        );
    });
}

// =================================
// SATELLITE TRAILS
// =================================

function recordSatelliteTrails() {
    if (paused) return;

    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;

    satellites.forEach(satellite => {
        const radius = getVisualOrbitRadius(satellite);

        const x = centerX + Math.cos(satellite.angle) * radius;
        const y = centerY + Math.sin(satellite.angle) * radius;

        satellite.trail.push({ x, y });

        if (satellite.trail.length > maxTrailPoints) {
            satellite.trail.shift();
        }
    });
}

function drawSatelliteTrails() {
    satellites.forEach(satellite => {
        const trail = satellite.trail;

        if (trail.length < 2) return;

        for (let i = 1; i < trail.length; i++) {
            const opacity = i / trail.length;

            ctx.beginPath();

            ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
            ctx.lineTo(trail[i].x, trail[i].y);

            ctx.strokeStyle = satellite.color;
            ctx.globalAlpha = opacity * 0.65;
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        ctx.globalAlpha = 1;
    });
}

// =================================
// DRAW SATELLITES
// =================================

function drawSatellites() {
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;

    satellites.forEach((satellite, index) => {
        const radius = getVisualOrbitRadius(satellite);

        const x = centerX + Math.cos(satellite.angle) * radius;
        const y = centerY + Math.sin(satellite.angle) * radius;

        // Highlight selected satellite
        if (index === selectedSatelliteIndex) {
            ctx.beginPath();
            ctx.arc(x, y, 12, 0, Math.PI * 2);

            ctx.strokeStyle = satellite.color;
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.7;
            ctx.stroke();
            ctx.globalAlpha = 1;
        }

        // Satellite body
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);

        ctx.fillStyle = satellite.color;
        ctx.shadowBlur = 12;
        ctx.shadowColor = satellite.color;
        ctx.fill();

        ctx.shadowBlur = 0;

        // Satellite label
        ctx.font = "11px Arial";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(satellite.id, x + 10, y - 10);
    });
}

// =================================
// MISSION CLOCK
// =================================

function updateMissionClock() {
    missionTimeDisplay.textContent = getMissionTimestamp();
}

// =================================
// SIMULATION UPDATE
// =================================

function updateSimulation(delta) {
    if (paused) return;

    const simulatedDelta = delta * timeScale;

    missionSeconds += simulatedDelta;

    // Rotate Earth
    earthRotation += delta * 0.08;

    // Move each satellite independently
    satellites.forEach(satellite => {
        const orbitData = getOrbitData(satellite);

        const angularVelocity =
            orbitData.velocity / orbitData.orbitalRadius;

        satellite.angle +=
            angularVelocity * simulatedDelta * satellite.speed;
    });
}

// =================================
// RENDER SIMULATION
// =================================

function renderSimulation() {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    drawStars();
    drawOrbitPaths();
    drawEarth();

    drawGroundStationConnections();

    recordSatelliteTrails();
    drawSatelliteTrails();

    drawGroundStationMarkers();

    drawSatellites();

    updateMissionClock();
    calculateOrbit();
    updateMissionAnalytics();
}

// =================================
// MAIN ANIMATION LOOP
// =================================

function draw(timestamp) {
    if (lastFrameTime === null) {
        lastFrameTime = timestamp;
    }

    const rawDelta = (timestamp - lastFrameTime) / 1000;

    const delta = Math.min(Math.max(rawDelta, 0), 0.05);

    lastFrameTime = timestamp;

    updateSimulation(delta);
    renderSimulation();

    requestAnimationFrame(draw);
}

// =================================
// ALTITUDE CONTROL
// =================================

altitudeSlider.addEventListener("input", () => {
    const satellite = satellites[selectedSatelliteIndex];

    satellite.altitude = Number(altitudeSlider.value);
    satellite.trail = [];

    scenarioSelect.value = "CUSTOM";

    calculateOrbit();
    updateScenarioOverview();
    updateMissionAnalytics();
});

altitudeSlider.addEventListener("change", () => {
    const satellite = satellites[selectedSatelliteIndex];

    logEvent(
        satellite.id + " altitude changed to " +
        satellite.altitude + " km"
    );
});

// =================================
// SPEED CONTROL
// =================================

speedSlider.addEventListener("input", () => {
    const satellite = satellites[selectedSatelliteIndex];

    satellite.speed = Number(speedSlider.value);

    scenarioSelect.value = "CUSTOM";

    calculateOrbit();
    updateScenarioOverview();
    updateMissionAnalytics();
});

speedSlider.addEventListener("change", () => {
    const satellite = satellites[selectedSatelliteIndex];

    logEvent(
        satellite.id + " speed changed to " +
        satellite.speed + "x"
    );
});

// =================================
// SCENARIO SELECTOR
// =================================

scenarioSelect.addEventListener("change", () => {
    const selectedScenario = scenarioSelect.value;

    if (selectedScenario === "CUSTOM") {
        logEvent("Custom mission configuration selected");

        updateScenarioOverview();
        updateMissionAnalytics();
        return;
    }

    applyMissionPreset(selectedScenario);
});

// =================================
// SATELLITE SELECTION
// =================================

satelliteSelect.addEventListener("change", () => {
    selectSatellite(Number(satelliteSelect.value));
});

// Click satellite on canvas to select it
canvas.addEventListener("click", event => {
    const rect = canvas.getBoundingClientRect();

    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;

    let closestSatellite = -1;
    let closestDistance = 22;

    satellites.forEach((satellite, index) => {
        const radius = getVisualOrbitRadius(satellite);

        const x = centerX + Math.cos(satellite.angle) * radius;
        const y = centerY + Math.sin(satellite.angle) * radius;

        const distance = Math.hypot(
            clickX - x,
            clickY - y
        );

        if (distance < closestDistance) {
            closestDistance = distance;
            closestSatellite = index;
        }
    });

    if (closestSatellite !== -1) {
        selectSatellite(closestSatellite);
    }
});

// =================================
// PAUSE AND RESUME
// =================================

pauseButton.addEventListener("click", () => {
    paused = !paused;

    pauseButton.textContent = paused ? "Resume" : "Pause";

    lastFrameTime = null;

    logEvent(
        paused ? "Simulation paused" : "Simulation resumed"
    );

    calculateOrbit();
});

// =================================
// RESET SIMULATION
// =================================

resetButton.addEventListener("click", () => {
    satellites.forEach((satellite, index) => {
        const initialState = initialSatelliteStates[index];

        satellite.altitude = initialState.altitude;
        satellite.angle = initialState.angle;
        satellite.speed = initialState.speed;
        satellite.trail = [];
    });

    missionSeconds = 0;
    earthRotation = 0;
    selectedSatelliteIndex = 0;

    paused = false;
    lastFrameTime = null;

    pauseButton.textContent = "Pause";

    scenarioSelect.value = "CUSTOM";

    selectSatellite(0);

    updateScenarioOverview();
    updateMissionAnalytics();

    logEvent("Mission simulation reset");
});

// =================================
// WINDOW RESIZING
// =================================

window.addEventListener("resize", resizeCanvas);

// =================================
// START SIMULATION
// =================================

resizeCanvas();
selectSatellite(0);

updateScenarioOverview();
updateMissionAnalytics();

logEvent("Mission simulation initialized");

requestAnimationFrame(draw);
