let map;
let markers = [];
let routeLayer;
const API_URL = "http://localhost:4000/bins"; // Port 4000

// Bhopal Center
const BHOPAL_CENTER = [23.2599, 77.4126]; // Lat, Lng for Leaflet

// Truck Start Location (Fixed for MVP)
const TRUCK_START = [23.2500, 77.4000];

function initMap() {
   
    map = L.map('map').setView(BHOPAL_CENTER, 13);

    // Add OpenStreetMap Tile Layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Add Truck Marker
    const truckIcon = L.icon({
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/713/713311.png', // Free truck icon
        iconSize: [32, 32],
        iconAnchor: [16, 16],
    });

    L.marker(TRUCK_START, { icon: truckIcon, title: "Garbage Truck" })
        .addTo(map)
        .bindPopup("<b>Garbage Truck</b><br>Start Point");

    // Event Listeners
    document.getElementById("simulate-btn").addEventListener("click", simulateBins);
    document.getElementById("optimize-btn").addEventListener("click", optimizeRoute);

    // Initial Load
    fetchBins();
}

async function fetchBins() {
    try {
        const response = await fetch(API_URL);
        const bins = await response.json();
        renderMarkers(bins);
        updateDashboard(bins);
    } catch (error) {
        console.error("Error fetching bins:", error);
    }
}

async function simulateBins() {
    try {
        await fetch(`${API_URL}/simulate`, { method: "POST" });
        fetchBins();
    } catch (error) {
        console.error("Error simulating bins:", error);
    }
}

function renderMarkers(bins) {
    // Clear existing markers
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

    bins.forEach(bin => {
        const color = getMarkerColor(bin.fillLevel);
        
        const marker = L.circleMarker([bin.latitude, bin.longitude], {
            radius: 8,
            fillColor: color,
            color: "#fff",
            weight: 1,
            opacity: 1,
            fillOpacity: 0.8
        }).addTo(map);

        marker.bindPopup(`
            <b>Bin Status</b><br>
            Fill: ${bin.fillLevel}%<br>
            Type: ${bin.wasteType}<br>
            <button onclick="collectBin('${bin._id}')" style="margin-top:5px; cursor:pointer;">Collect</button>
        `);

        markers.push(marker);
    });
}

function getMarkerColor(fillLevel) {
    if (fillLevel > 80) return "#e74c3c"; // Red
    if (fillLevel >= 50) return "#f1c40f"; // Yellow
    return "#2ecc71"; // Green
}

// Make collectBin global so it can be called from Popup HTML
window.collectBin = async function(id) {
    if (!confirm("Mark this bin as collected?")) return;

    try {
        await fetch(`${API_URL}/${id}/collect`, { method: "PUT" });
        map.closePopup();
        fetchBins(); // Refresh
    } catch (error) {
        console.error("Error collecting bin:", error);
    }
};

function updateDashboard(bins) {
    const total = bins.length;
    const risk = bins.filter(b => b.fillLevel > 80).length;
    const collected = bins.filter(b => {
        const hours = (new Date() - new Date(b.lastCollectedAt)) / (1000 * 60 * 60);
        return hours < 24 && b.fillLevel === 0; 
    }).length;

    document.getElementById("total-bins").innerText = total;
    document.getElementById("risk-bins").innerText = risk;
    document.getElementById("collected-bins").innerText = collected;
}

async function optimizeRoute() {
    try {
        const response = await fetch(`${API_URL}/high-priority`);
        const highPriorityBins = await response.json();

        if (highPriorityBins.length === 0) {
            alert("No high priority bins to collect!");
            return;
        }

        // Prepare coordinates for OSRM: lng,lat;lng,lat...
        // Start -> Bins -> Start
        let coords = [];
        coords.push(`${TRUCK_START[1]},${TRUCK_START[0]}`); // Start
        
        highPriorityBins.forEach(bin => {
            coords.push(`${bin.longitude},${bin.latitude}`);
        });
        
        coords.push(`${TRUCK_START[1]},${TRUCK_START[0]}`); // End (Round trip)

        const coordinatesString = coords.join(';');
        const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${coordinatesString}?overview=full&geometries=geojson`;

        const osrmResponse = await fetch(osrmUrl);
        const data = await osrmResponse.json();

        if (data.code !== "Ok") {
            alert("Could not calculate route");
            return;
        }

        const route = data.routes[0];
        const geometry = route.geometry;
        const distance = route.distance; // in meters
        const duration = route.duration; // in seconds

        // Draw Route
        if (routeLayer) map.removeLayer(routeLayer);
        
        // GeoJSON coordinates are [lng, lat], Leaflet needs [lat, lng]
        // L.geoJSON handles this automatically
        routeLayer = L.geoJSON(geometry, {
            style: {
                color: '#3498db',
                weight: 5,
                opacity: 0.7
            }
        }).addTo(map);

        // Fit bounds to show route
        map.fitBounds(routeLayer.getBounds(), { padding: [50, 50] });

        // Update UI
        document.getElementById("route-info").classList.remove("hidden");
        document.getElementById("route-distance").innerText = (distance / 1000).toFixed(2) + " km";
        document.getElementById("route-duration").innerText = Math.round(duration / 60) + " min";

        // Calculate Fuel Saved (Mock)
        const fixedRouteDistance = distance * 1.3;
        const fuelSaved = (fixedRouteDistance - distance) / 1000;

        // Save to Backend
        saveRouteStats(distance, duration, fuelSaved);

    } catch (error) {
        console.error("Error optimizing route:", error);
        alert("Error calculating route. OSRM demo server might be busy.");
    }
}

async function saveRouteStats(distance, duration, saved) {
    try {
        await fetch(`${API_URL.replace("/bins", "/routes")}/save`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                totalDistance: distance,
                totalDuration: duration,
                fuelSaved: saved
            })
        });
        console.log("Route stats saved");
    } catch (error) {
        console.error("Error saving route stats:", error);
    }
}

// Initialize Map on load
initMap();
