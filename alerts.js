
 // =================================
 // MISSION ALERT SYSTEM
 // =================================

// Track the previous connection state of each satellite
const satelliteAlertStates = {
    "SAT-01": "UNKNOWN",
    "SAT-02": "UNKNOWN",
    "SAT-03": "UNKNOWN"
};

// =================================
// DETERMINE CONNECTION QUALITY
// =================================

function getSatelliteConnectionState(satelliteId, stations) {

    const connectedStations = stations.filter(station =>
        station.active &&
        station.connectedSatellite === satelliteId
    );

    // No available ground station
    if (connectedStations.length === 0) {
        return "DISCONNECTED";
    }

    // Find the strongest available station quality
    const bestQuality = Math.max(
        ...connectedStations.map(station => station.quality)
    );

    // Use the same thresholds as communications.js
    if (bestQuality < 40) {
        return "WEAK";
    }

    if (bestQuality < 70) {
        return "FAIR";
    }

    return "CONNECTED";
}

// =================================
// GENERATE MISSION ALERT
// =================================

function generateSatelliteAlert(satelliteId, currentState) {

    if (currentState === "DISCONNECTED") {

        window.missionControl.logEvent(
            satelliteId +
            " has lost all ground station connectivity.",
            "CRITICAL"
        );

    } else if (currentState === "WEAK") {

        window.missionControl.logEvent(
            satelliteId +
            " connection quality is now weak.",
            "WARNING"
        );

    } else if (currentState === "FAIR") {

        window.missionControl.logEvent(
            satelliteId +
            " connection quality is now fair.",
            "INFO"
        );

    } else if (currentState === "CONNECTED") {

        window.missionControl.logEvent(
            satelliteId +
            " has established a strong ground station connection.",
            "RECOVERED"
        );

    }

}

// =================================
// CHECK SATELLITE CONNECTIONS
// =================================

function checkSatelliteAlerts() {

    if (
        !window.groundStationNetwork ||
        !window.missionControl
    ) {
        return;
    }

    const stations = window.groundStationNetwork.getStations();

    Object.keys(satelliteAlertStates).forEach(satelliteId => {

        const currentState = getSatelliteConnectionState(
            satelliteId,
            stations
        );

        const previousState = satelliteAlertStates[satelliteId];

        // Establish initial state without generating an alert
        if (previousState === "UNKNOWN") {

            satelliteAlertStates[satelliteId] = currentState;
            return;

        }

        // Avoid duplicate alerts
        if (previousState === currentState) {
            return;
        }

        // Generate alert when connection state changes
        generateSatelliteAlert(satelliteId, currentState);

        // Save the latest state
        satelliteAlertStates[satelliteId] = currentState;

    });

}

// =================================
// START ALERT MONITORING
// =================================

checkSatelliteAlerts();

setInterval(checkSatelliteAlerts, 500);
