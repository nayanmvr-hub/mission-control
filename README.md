# Mission Control
### Satellite Orbit Simulation & Ground Station Monitoring System

Mission Control is a browser-based satellite simulation that visualizes orbital motion, satellite telemetry, ground-station connectivity, and communication status through an interactive dashboard.

The project is built using HTML, CSS, and vanilla JavaScript, with HTML Canvas for orbital visualization.

## Features

- **Orbital Simulation:** Visualizes three satellites with independently configurable altitudes and orbital speeds.
- **Mission Scenarios:** Switch between LEO, MEO, GEO, and custom configurations.
- **Satellite Telemetry:** Displays orbital velocity, orbital period, position, and mission status.
- **Ground Station Network:** Simulates connectivity with stations in Hyderabad, London, and Singapore.
- **Communication Monitoring:** Displays signal quality, connection status, estimated delay, and interruptions.
- **Mission Alerts:** Generates events when satellite connection states change.
- **Coverage Matrix:** Displays satellite visibility across the simulated ground-station network.
- **Mission Analytics:** Calculates average altitude, average orbital velocity, and identifies the highest and lowest satellites.
- **CSV Export:** Exports a snapshot of mission and network information.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- HTML Canvas
- Browser Blob and URL APIs for CSV export

## Project Structure

```text
mission-control/
├── index.html
├── styles.css
├── script.js
├── battery.js
├── communications.js
├── alerts.js
└── ground-stations.js
```

## Running the Project

1. Clone or download this repository.
2. Open the `mission-control` folder.
3. Open `index.html` in a modern web browser.
4. Use the dashboard controls to configure and monitor the simulation.

No external API keys or backend server are required.

## Simulation Notes

This project is an educational simulation, not a real satellite tracking system.

- Orbital calculations use a simplified two-body model.
- Orbit visualization is stylized and not drawn to real-world scale.
- Ground-station locations are illustrative.
- Visibility and signal quality use simplified calculations rather than real RF link-budget modelling.
- Communication delay is an estimate based on simulated altitude and a fixed base delay.

## Future Improvements

- More detailed orbital mechanics.
- Historical mission data and analytics.
- Additional satellite and ground-station configurations.
- Improved simulation controls and visualization.

## Author

Developed as a personal project to explore JavaScript, interactive visualization, orbital mechanics, and simulation-based dashboard design.