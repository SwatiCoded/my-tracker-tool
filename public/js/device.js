const socket = io();

const statusEl = document.getElementById("status");

function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
    console.log("[Device] " + text);
}

// Connection status
socket.on("connect", () => {
    setStatus("✅ Connected to server. Waiting for location permission...");
    console.log("[Device] Socket connected:", socket.id);
});

socket.on("disconnect", () => {
    setStatus("❌ Disconnected from server");
    console.log("[Device] Socket disconnected");
});

socket.on("connect_error", (error) => {
    setStatus("❌ Connection error: " + error.message);
    console.error("[Device] Connection error:", error);
});

if (navigator.geolocation) {
  setStatus("Requesting location permission...");
  navigator.geolocation.watchPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      console.log("[Device] Location obtained:", latitude, longitude);
      socket.emit("send-location", { latitude, longitude });
      setStatus(`✅ Sharing: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
    },
    (error) => {
      console.error("[Device] Geolocation error:", error);
      setStatus("❌ Error: " + error.message);
    },
    {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
    }
  );
} else {
  setStatus("❌ Geolocation is not supported by this browser.");
}


