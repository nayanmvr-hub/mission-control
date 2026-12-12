
 // =================================
 // SATELLITE COMMUNICATION SYSTEM
 // =================================

// HTML elements
const commSatelliteDisplay = document.getElementById("commSatellite");
const signalStrengthDisplay = document.getElementById("signalStrength");
const signalBarFill = document.getElementById("signalBarFill");
const connectionStatusDisplay = document.getElementById("connectionStatus");
const commDelayDisplay = document.getElementById("commDelay");
const interruptionsDisplay = document.getElementById("interruptions");

// Existing HTML elements
const commSatelliteSelect = document.getElementById("satelliteSelect");
const commAltitudeDisplay = document.getElementById("satAltitude");
const commSatelliteIdDisplay = document.getElementById("satelliteId");

// Individual communication state for each satellite
const commSatelliteStates = [
    { interruptions: 0, wasConnected: null },
    { interruptions: 0, wasConnected: null },
    { interruptions: 0, wasConnected: null }
];

// =================================
// UPDATE COMMUNICATION SYSTEM
// =================================

function updateCommunication() {

    // Wait until the ground station system is available
    if (!window.groundStationNetwork) return;

    // Get selected satellite information
    const selectedIndex = Number(commSatelliteSelect.value);
    const satelliteState = commSatelliteStates[selectedIndex];

    if (!satelliteState) return;

    const satelliteId = commSatelliteIdDisplay.textContent;
    const altitude = parseFloat(commAltitudeDisplay.textContent) || 400;

    commSatelliteDisplay.textContent = satelliteId;

    // Get current ground station information
    const stations = window.groundStationNetwork.getStations();

    // Find ground stations connected to the selected satellite
    const connectedStations = stations.filter(station =>
        station.active &&
        station.connectedSatellite === satelliteId
    );

    const connected = connectedStations.length > 0;

    // =================================
    // DETECT COMMUNICATION INTERRUPTIONS
    // =================================

    if (
        satelliteState.wasConnected === true &&
        connected === false
    ) {
        satelliteState.interruptions++;
    }

    satelliteState.wasConnected = connected;

    // =================================
    // CALCULATE SIGNAL STRENGTH
    // =================================

    let signal = 0;

    if (connected) {

        // Find the strongest available ground station quality
        signal = Math.max(
            ...connectedStations.map(station => station.quality)
        );

    }

    // =================================
    // CONNECTION STATUS
    // =================================

    let connectionStatus;

    if (!connected) {

        connectionStatus = "OUT OF RANGE";

    } else if (signal < 40) {

        connectionStatus = "WEAK SIGNAL";

    } else if (signal < 70) {

        connectionStatus = "FAIR SIGNAL";

    } else {

        connectionStatus = "CONNECTED";
    }

    // =================================
    // COMMUNICATION DELAY
    // =================================

    const speedOfLight = 299792.458;

    const propagationDelay =
        (2 * altitude / speedOfLight) * 1000;

    const communicationDelay = 25 + propagationDelay;

    // =================================
    // UPDATE DASHBOARD
    // =================================

    signalStrengthDisplay.textContent = signal;

    signalBarFill.style.width = signal + "%";

    connectionStatusDisplay.textContent = connectionStatus;

    commDelayDisplay.textContent =
        communicationDelay.toFixed(1);

    interruptionsDisplay.textContent =
        satelliteState.interruptions;

    // =================================
    // SIGNAL BAR COLORS
    // =================================

    if (!connected || signal < 40) {

        signalBarFill.style.background = "#ef4444";
        connectionStatusDisplay.style.color = "#ef4444";

    } else if (signal < 70) {

        signalBarFill.style.background = "#facc15";
        connectionStatusDisplay.style.color = "#facc15";

    } else {

        signalBarFill.style.background = "#22c55e";
        connectionStatusDisplay.style.color = "#55dca5";
    }
}

// =================================
// EVENT LISTENERS
// =================================

// Update when another satellite is selected
commSatelliteSelect.addEventListener(
    "change",
    updateCommunication
);

// Initial update
updateCommunication();

// Refresh communication information
setInterval(updateCommunication, 500);
