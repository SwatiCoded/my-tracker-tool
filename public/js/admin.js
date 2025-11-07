const socket = io();

// Connection status
const statusEl = document.getElementById("connection-status");
function updateStatus(text) {
    if (statusEl) statusEl.textContent = text;
}

socket.on("connect", () => {
    console.log("[Admin] Socket connected:", socket.id);
    updateStatus("✅ Connected");
});

socket.on("disconnect", () => {
    console.log("[Admin] Socket disconnected");
    updateStatus("❌ Disconnected");
});

socket.on("connect_error", (error) => {
    console.error("[Admin] Connection error:", error);
    updateStatus("❌ Connection Error");
});

const map = L.map("map").setView([0, 0], 2);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);

const markersById = {};
const deviceListEl = document.getElementById("device-list");

function updateDeviceList() {
  if (!deviceListEl) return;
  deviceListEl.innerHTML = "";
  Object.entries(markersById).forEach(([id, entry]) => {
    const li = document.createElement("li");
    const { latitude, longitude } = entry;
    li.textContent = `${id.slice(0, 6)}... → ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
    deviceListEl.appendChild(li);
  });
}

function fitToAllMarkers() {
  const latLngs = Object.values(markersById).map((m) => m.marker.getLatLng());
  if (latLngs.length === 0) return;
  const bounds = L.latLngBounds(latLngs);
  map.fitBounds(bounds.pad(0.2), { animate: true });
}

socket.on("receive-location", (data) => {
  const { id, latitude, longitude } = data;
  console.log("[Admin] Location received:", id, latitude, longitude);
  if (markersById[id]) {
    markersById[id].marker.setLatLng([latitude, longitude]);
    markersById[id].latitude = latitude;
    markersById[id].longitude = longitude;
  } else {
    console.log("[Admin] Creating new marker for device:", id);
    const marker = L.marker([latitude, longitude]).addTo(map);
    markersById[id] = { marker, latitude, longitude };
  }
  updateDeviceList();
  fitToAllMarkers();
});

socket.on("user-disconnected", (id) => {
  if (markersById[id]) {
    map.removeLayer(markersById[id].marker);
    delete markersById[id];
    updateDeviceList();
    fitToAllMarkers();
  }
});


